import dotenv from "dotenv";
dotenv.config();

import express from "express";
import mysql from "mysql2/promise";

import allRoutes from "./routers/auth.router.js";
import taskRoutes from "./routers/task.router.js";
import printStatus from "./middlewares/user.status.js";

const app = express();
const port = process.env.PORT || 8000;
app.use(express.json());
app.use(express.urlencoded({ extended: true }));


let db;
const attachDB = async (req, res, next) => {
  try {
    if (!db) {
      db = await mysql.createConnection({
        host: process.env.host,
        user: process.env.user,
        password: process.env.pass,
        database: "tasks",
      });
      console.log("DB connected");
    }
    req.db = db;
    next();
  } catch (err) {
    console.log("DB connection error:", err);
    res.status(500).send("DB connection failed");
  }
};

app.use(attachDB);


app.use(printStatus);


app.use("/auth", allRoutes);   
app.use("/task", taskRoutes);      


app.listen(port, () => console.log(`Server running on port: ${port}`));
