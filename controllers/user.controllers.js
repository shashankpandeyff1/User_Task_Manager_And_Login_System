import dotenv from "dotenv";
dotenv.config();
import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";
import connectDB from "../databaseConnection/database.connection.js";
import { SignUpSchema, LoginSchema } from "../utils/schemas/user.schema.js";
export const register = async (req, res) => {
  try {
    const { username, email, password } = req.body;
    let { error } = SignUpSchema.validate(req.body, { abortEarly: false });
    if (error) {
      let msgs = error.details.map((data) => {
        return data.message;
      });
      return res
        .status(400)
        .json({
          server_response: "please specify your credentials accordingly",
          errors: msgs,
        });
    }
    if (!username || !email || !password)
      return res
        .status(400)
        .json({ server_response: "All fields are required" });

    const db = await connectDB();
    const hashedPassword = await bcrypt.hash(password, 10);
    const now = new Date();
    let [findUser] = await db.execute(`select * from users where username=?`, [
      username,
    ]);
    let [findEmail] = await db.execute(`select * from users where email=?`, [
      email,
    ]);
    if (findUser.length > 0) {
      res
        .status(400)
        .json({ server_response: "user already exists.try other username" });
    } else if (findEmail.length > 0) {
      res
        .status(400)
        .json({ server_response: "email in use.use other email to register" });
    } else {
      await db.execute(
        "INSERT INTO users (username, email, password,createdAt,updatedAt,role) VALUES (?, ?, ?,?,?,?)",
        [username, email, hashedPassword, now, now, "user"]
      );

      const token = jwt.sign({ username, role: "user" }, "task_manager", {
        expiresIn: "1h",
      });

      res.status(201).json({ server_response: "User registered", token });
    }
  } catch (e) {
    console.log("Register Error:", e);
    res.status(500).json({ server_response: "Failed to register" });
  }
};

// ----------- LOGIN ------------
export const userlogin = async (req, res) => {
  try {
    const { username, password } = req.body;
    let { error } = LoginSchema.validate(req.body, { abortEarly: false });
    if (error) {
      let msgs = error.details.map((data) => {
        return data.message;
      });
      return res
        .status(400)
        .json({
          server_response: "please specify your credentials accordingly",
          errors: msgs,
        });
    }
    if (!username || !password)
      return res
        .status(400)
        .json({ server_response: "All fields are required" });

    const db = await connectDB();
    const [rows] = await db.execute("SELECT * FROM users WHERE username = ?", [
      username,
    ]);

    if (rows.length === 0)
      return res.status(401).json({ server_response: "Invalid credentials" });

    const user = rows[0];
    const isMatch = await bcrypt.compare(password, user.password);

    if (!isMatch)
      return res.status(401).json({ server_response: "Invalid credentials" });

    const token = jwt.sign({ username, role: user.role }, "task_manager", {
      expiresIn: "1h",
    });

    res.status(200).json({ server_response: "User logged in", token });
  } catch (e) {
    console.log("Login Error:", e);
    res.status(500).json({ server_response: "Login failed" });
  }
};
