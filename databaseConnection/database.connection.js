import dotenv from "dotenv";
dotenv.config();
import mysql from "mysql2/promise";
let db;
let connectDB=async()=> {
  if (db) return db; 
  db = await mysql.createConnection({
    host: process.env.host,
    user: process.env.user,
    password: process.env.pass,
    database: "tasks",
  });
  console.log("DB connected inside connectDB");
  return db;
}

export default connectDB;
