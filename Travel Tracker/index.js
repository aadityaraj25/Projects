import express from "express";
import bodyParser from "body-parser";
import pg from "pg"

const app = express();
const port = 3000;
app.use(bodyParser.urlencoded({ extended: true }));
app.use(express.static("public"));

const db = new pg.Client({
  user : "postgres",
  host : "localhost",
  database : "DemoDB",
  password : "959845",
  port : 5432
})
db.connect();


app.get("/", async (req, res) => {
  const result = await db.query("SELECT country_code FROM visited_countries")
  let countries = []
  result.rows.forEach((country) => {
    countries.push(country.country_code)
  });
  console.log(result)
  console.log(countries)
  res.render("index.ejs",{countries:countries, total: countries.length });
});

app.post("/add",async (req,res)=>{
    try{
      const input= req.body["country"]
      const result = await db.query(`SELECT country_code FROM countries
                                           WHERE country_name ILIKE '%'||$1||'%'`,[input]);
      if(result.rows.length!=0){
        const data = result.rows[0];
        const code = data.country_code
        const dataUser= await db.query("SELECT country_code FROM visited_countries WHERE country_code=$1",[code])
        if(dataUser.rows.length>0){
          return res.json({message : "Country Already Exist", exists : true, country:result.rows})
        }
        else{
        await db.query("INSERT INTO visited_countries (country_code) VALUES ($1) ",[code])
        }
      }
      res.redirect("/")
    }
    catch(err){
      res.json({message : "Error Occured : ",Error : err.message})
    }
})

app.listen(port, () => {
  console.log(`Server running on http://localhost:${port}`);
});


// import express from "express";
// import bodyParser from "body-parser";
// import pg from "pg";

// const app = express();
// const port = 3000;

// const db = new pg.Client({
//   user: "postgres",
//   host: "localhost",
//   database: "DemoDB",
//   password: "959845",
//   port: 5432,
// });
// db.connect();

// app.use(bodyParser.urlencoded({ extended: true }));
// app.use(express.static("public"));

// async function getVisitedCountries() {
//   const result = await db.query("SELECT country_code FROM visited_countries");
//   return result.rows.map((country) => country.country_code);
// }

// app.get("/", async (req, res) => {
//   try {
//     const countries = await getVisitedCountries();
//     res.render("index.ejs", {
//       countries: countries,
//       total: countries.length,
//     });
//   } catch (err) {
//     console.error("Failed to retrieve visited countries:", err);
//     res.status(500).send("Error loading the page.");
//   }
// });

// app.post("/add", async (req, res) => {
//   const input = req.body["country"];

//   try {
//     const result = await db.query(
//       "SELECT country_code FROM countries WHERE country_name ILIKE $1",
//       [input]
//     );

//     if (result.rows.length === 0) {
//       const countries = await getVisitedCountries();
//       res.render("index.ejs", {
//         countries: countries,
//         total: countries.length,
//         error: "Country not found. Please try again.",
//       });
//     } else {
//       const code = result.rows[0].country_code;
//       try {
//         await db.query(
//           "INSERT INTO visited_countries (country_code) VALUES ($1)",
//           [code]
//         );
//         res.redirect("/");
//       } catch (err) {
//         console.error(err);
//         const countries = await getVisitedCountries();
//         res.render("index.ejs", {
//           countries: countries,
//           total: countries.length,
//           error: "Country has already been added.",
//         });
//       }
//     }
//   } catch (err) {
//     console.error(err);
//     const countries = await getVisitedCountries();
//     res.render("index.ejs", {
//       countries: countries,
//       total: countries.length,
//       error: "An error occurred while searching for the country.",
//     });
//   }
// });

// app.listen(port, () => {
//   console.log(`Server running on http://localhost:${port}`);
// });

