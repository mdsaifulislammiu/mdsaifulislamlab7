const express = require("express");
const app = express();
const port = 8000;

const Database = require("better-sqlite3");
const db = new Database("students.db");

// Create table if it doesn't exist
db.prepare(
  "CREATE TABLE IF NOT EXISTS students (id INTEGER PRIMARY KEY, name TEXT, department TEXT, cgpa REAL, dob TEXT)"
).run();

app.set("view engine", "ejs");
app.set("views", "./pages");
app.use(express.urlencoded({ extended: true })); // for form data
app.use("/static", express.static("static")); // Serve static files from the "static" directory

// Home page
app.get("/", (req, res) => {
  res.sendFile("pages/home.html", { root: __dirname });
});

// Show add student form
app.get("/add-student", (req, res) => {
  res.sendFile("pages/add-student.html", { root: __dirname });
});

// Add student to database
app.post("/add-student", (req, res) => {
  const name = req.body.name;
  const department = req.body.department;
  const cgpa = req.body.cgpa;
  const dob = req.body.dob;

  db.prepare(
    "INSERT INTO students (name, department, cgpa, dob) VALUES (?, ?, ?, ?)"
  ).run(name, department, cgpa, dob);

  res.redirect("/add-student");
});

// Show student list (Filterable)
app.get("/student-list", (req, res) => {
  const department = req.query.department;
  if (department) {
    studentList = db
      .prepare("SELECT * FROM students WHERE department = ?")
      .all(department);
  } else {
    studentList = db.prepare("SELECT * FROM students").all();
  }
  res.render("student-list.ejs", { studentList });
});

// Show single student details
app.get("/student/:id", (req, res) => {
  const id = req.params.id;
  const student = db.prepare("SELECT * FROM students WHERE id = ?").get(id);
  res.render("student-details.ejs", { student });
});

// Delete student
app.post("/delete-student/:id", (req, res) => {
  const id = req.params.id;
  db.prepare("DELETE FROM students WHERE id = ?").run(id);
  res.redirect("/student-list");
});

app.listen(port, () => {
  console.log(`Server running on http://localhost:${8000}`);
});
