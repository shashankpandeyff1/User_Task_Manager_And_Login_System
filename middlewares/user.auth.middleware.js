import jwt from "jsonwebtoken";
import connectDB from "../databaseConnection/database.connection.js";

/*export const verifyToken = (req, res, next) => {
  const authHeader = req.headers.authorization;
  console.log("AUTH HEADER:", req.headers.authorization);
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({ server_response: "Invalid token format" });
  }

  const token = authHeader.split(" ")[1];

  try {
    const decoded = jwt.verify(token, "task-manager");
    req.user = decoded;
    next();
  } catch (err) {
    console.log(err.message);
    return res.status(401).json({ server_response: "Invalid or expired token" });
  }
};*/
export const verifyToken = (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({ server_response: "Invalid token format" });
  }

  const token = authHeader.split(" ")[1];
  try {
    const decoded = jwt.verify(token, "task_manager");
    req.user = decoded;
    next();
  } catch (err) {
    return res
      .status(401)
      .json({ server_response: "Invalid or expired token" });
  }
};

export const taskPages = async (req, res) => {
  try {
    /*  let db=await connectDB();
    //  let query=`select title,description,status from task where id>=? limit ?`
    //let query = `SELECT title, description, status FROM task ORDER BY id ASC LIMIT ? OFFSET ?`;
    let query = `SELECT title, description, status FROM task ORDER BY id ASC LIMIT ? OFFSET ?`;
      let [result]=await db.execute(query,req.query.start,req.query.end);
      let qw=req.query;
      res.status(200).json({server_response:'tasks data fetched successfully!',data:result,qw})*/
    res.send(req.query);
  } catch (e) {
    console.log(`te:${e}`);
    res.status(500).json({ server_response: "failed to fetch task data*" });
  }
};
//export  {verifyToken,taskPages};
