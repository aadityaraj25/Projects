import express from "express";
import pg from "pg"

const app = express();
const port = 3000;

app.use(express.urlencoded({ extended: true }));
app.use(express.static("public"));

// connectiing to database
const db = new pg.Client({
  user : "postgres",
  host : "localhost",
  database : "Permalist",
  password: "959845",
  port : 5432
});
db.connect();


app.get("/",async (req, res) => {
  try{
    const data = await db.query("SELECT * FROM todoapp ORDER BY id ASC");
    // console.log(data.rows);
    let items = data.rows;
    res.render("index.ejs", {
      listTitle: "Today",
      listItems: items,
    });
  }
  catch(err){
    res.send(404).json({message : "Error Occured while Loading", Error : err.message})
  }
});


app.post("/add",async (req, res) => {
  try{
    const item = req.body.newItem;
    await db.query(`INSERT INTO todoapp(title)
              VALUES ($1)`,[item]);
    res.redirect("/");
  }
  catch(err){
    res.send(404).json({message : "Error Occured while Loading", Error : err.message})
  }
});

app.post("/edit",async (req, res) => {
   try{
    const id = req.body.updatedItemId;
    const title = req.body.updatedItemTitle;
    // console.log(req.body)
    await db.query(`UPDATE todoapp 
                    SET title=$1
                    WHERE id=$2`,[title,id]);
    res.redirect("/");
  }
  catch(err){
    res.send(404).json({message : "Error Occured while Loading", Error : err.message})
  }
});

app.post("/delete",async (req, res) => {
   try{
     const id = req.body.deleteItemId;
    // console.log(req.body);
    await db.query(`DELETE FROM todoapp 
                    WHERE id=$1`,[id])
    res.redirect("/");
  }
  catch(err){
    res.send(404).json({message : "Error Occured while Loading", Error : err.message})
  }
});

app.listen(port, () => {
  console.log(`Server running on port ${port}`);
});
