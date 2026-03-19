const express = require("express");
const sqlite3 = require("sqlite3").verbose();

const app = express();
const db = new sqlite3.Database("data.db", (err) => {
  if (err) console.log(err.message);
  else console.log("Connected to DB");
});
const port = 3000;

app.set("view engine", "ejs");
app.use(express.static("public"));
app.use(express.urlencoded({ extended: true }));


// ===== HOME =====
app.get("/", (req, res) => {
  res.render("main");
});
app.get("/login", (req, res) => {
  res.render("login");
});



// ===== CREATE =====
app.post("/add", (req, res) => {
  const { username, password, email, firstname, lastname, age, address, phone } = req.body;

  const sql = `
    INSERT INTO Users 
    (username,password,email,firstname,lastname,age,address,phone)
    VALUES (?,?,?,?,?,?,?,?)
  `;

  db.run(sql,
    [username, password, email, firstname, lastname, age, address, phone],
    (err) => {
      if (err) {
        console.log(err.message);
        return res.send("Error: " + err.message);
      }
      res.redirect("/users");
    }
  );
});


// ===== READ ALL =====
app.get("/users", (req, res) => {
  db.all("SELECT * FROM Users", (err, rows) => {
    if (err) {
      console.log(err.message);
      return res.send("Error: " + err.message);
    }
    res.render("users", { data: rows });
  });
});


// ===== READ ONE =====
app.get("/user/:id", (req, res) => {
  db.get("SELECT * FROM Users WHERE id = ?", [req.params.id], (err, row) => {
    if (err) {
      console.log(err.message);
      return res.send("Error: " + err.message);
    }
    if (!row) return res.send("User not found");
    res.render("user-detail", { user: row });
  });
});


// ===== UPDATE =====
app.post("/update", (req, res) => {
  const { id, username, email, firstname, lastname, age, address, phone } = req.body;

  const sql = `
    UPDATE Users SET
      username=?, email=?, firstname=?, lastname=?, age=?, address=?, phone=?
    WHERE id=?
  `;

  db.run(sql,
    [username, email, firstname, lastname, age, address, phone, id],
    (err) => {
      if (err) {
        console.log(err.message);
        return res.send("Error: " + err.message);
      }
      res.redirect("/users");
    }
  );
});


// ===== DELETE =====
app.get("/delete/:id", (req, res) => {
  db.run("DELETE FROM Users WHERE id = ?", [req.params.id], (err) => {
    if (err) {
      console.log(err.message);
      return res.send("Error: " + err.message);
    }
    res.redirect("/users");
  });
});


// ===== LOGIN =====
app.post("/login", (req, res) => {
  const { username, password } = req.body;

  db.get(
    "SELECT * FROM Users WHERE username=? OR email=?",
    [username, username],
    (err, row) => {
      if (err) {
        console.log(err.message);
        return res.send("Error: " + err.message);
      }

      if (!row) return res.send("User not found");
      if (row.password !== password) return res.send("Wrong password");

      res.render("detail", { data: row });
    }
  );
});


app.listen(port, () => {
  console.log("Server running http://localhost:" + port);
});