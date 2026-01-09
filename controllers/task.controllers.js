import connectDB from "../databaseConnection/database.connection.js";
import dotenv from "dotenv";
dotenv.config();
import {
  TaskAddSchema,
  TaskUpdateSchema,
} from "../utils/schemas/task.schema.js";
export const newTask = async (req, res) => {
  try {
    let { error } = TaskAddSchema.validate(req.body, { abortEarly: false });
    if (error) {
      let msgs = error.details.map((data) => {
        return data.message;
      });
      return res
        .status(400)
        .json({
          server_response: "please specify task details accordingly",
          errors: msgs,
        });
    }
    const db = await connectDB();
    console.log("Hello");

    const { title, description, status } = req.body;
    console.log(req.user);

    const username = req.user.username; // from JWT

    if (!title || !description || !status)
      return res
        .status(400)
        .json({ server_response: "All fields are required" });

    if (!["active", "inactive"].includes(status))
      return res
        .status(400)
        .json({ server_response: "Status must be 'active' or 'inactive'" });

    const [userRows] = await db.execute(
      "SELECT uid FROM users WHERE username = ?",
      [username]
    );

    if (userRows.length === 0)
      return res.status(400).json({ server_response: "Invalid user" });

    const uid = userRows[0].uid;
    const now = new Date();

    const [result] = await db.execute(
      "INSERT INTO task (uid, title, description, status, createdAt, updatedAt) VALUES (?, ?, ?, ?, ?, ?)",
      [uid, title, description, status, now, now]
    );
    let lineTitle = title;
    let splitTitle = lineTitle.split(" ");
    let taskTitle = splitTitle[0].toUpperCase();
    res.status(201).json({
      server_response: "Task added successfully",
      id: result.insertId,
      taskTitle,
      description,
      status,
    });
  } catch (e) {
    console.log("Add Task Error:", e);
    res.status(500).json({ server_response: "Failed to add task" });
  }
};
export const topUsers = async (req, res) => {
  try {
    const db = await connectDB();
    // let query=`select users.username,users.uid from users inner join task on users.uid=task.uid`;
    const query =
      "SELECT users.username, COUNT(task.id) AS task_count FROM users INNER JOIN task ON users.uid = task.uid GROUP BY users.uid ORDER BY task_count DESC LIMIT 5 ";
    let [result] = await db.execute(query);
    res
      .status(200)
      .json({
        server_response: "Top 5 users data fetched successfully!",
        data: result,
      });
  } catch (e) {
    res.status(500).json({ server_response: "failed to load top 5 user data" });
    console.log(`retrieving error:${e}`);
  }
};
export const userLog = async (req, res) => {
  try {
    const db = await connectDB();
    let query = `SELECT username,email FROM users WHERE createdAt >= DATE_SUB(NOW(), INTERVAL 30 DAY);`;
    let [result] = await db.execute(query);
    res
      .status(200)
      .json({
        server_response: "Past 30 days user data fetched successfully!",
        data: result,
      });
  } catch (e) {
    console.log(`userlog error:${e}`);
    res
      .status(500)
      .json({ server_response: "failed to past 30 days user data" });
  }
};
export const paginationForUsers = async (req, res) => {
  try {
    const db = await connectDB();

    // Parse query params safely
    let page = parseInt(req.query.page) || 1; // default page 1
    let limit = parseInt(req.query.limit) || 10; // default 10 users per page
    let offset = (page - 1) * limit;

    const query = `SELECT uid, username, email 
                   FROM users 
                   ORDER BY uid ASC 
                   LIMIT ${limit} OFFSET ${offset}`;

    const [result] = await db.execute(query);

    res.status(200).json({
      server_response: "User data fetched successfully!",
      data: result,
      page,
      limit,
    });
  } catch (e) {
    console.log(`pe: ${e}`);
    res.status(500).json({ server_response: "Failed to fetch user data" });
  }
};

export const paginationForTasks = async (req, res) => {
  try {
    const db = await connectDB();
    let page = Number(req.query.page) || 1;
    let limit = Number(req.query.limit) || 10;

    if (page < 1) page = 1;
    if (limit < 1) limit = 10;

    const offset = (page - 1) * limit;

    const query = `
      SELECT id, title, description, status
      FROM task
      ORDER BY id ASC
      LIMIT ${limit} OFFSET ${offset}
    `;

    const [result] = await db.execute(query);

    res.status(200).json({
      server_response: "Tasks data fetched successfully!",
      data: result,
    });
  } catch (e) {
    console.log(`pft: ${e}`);
    res.status(500).json({ server_response: "Failed to fetch task data" });
  }
};
export const taskStatusChecker = async (req, res) => {
  try {
    let { status } = req.query;
    let db = await connectDB();
    let query = `select count(id) as taskCount from task where status=?`;
    // let query=`select`
    let [result] = await db.execute(query, [status]);
    res
      .status(200)
      .json({ server_response: `${status} count fetched`, data: result });
  } catch (e) {
    console.log(`tce:${e}`);
    res
      .status(500)
      .json({ server_response: "failed to fetch task status count" });
  }
};
export const getAllTasks = async (req, res) => {
  try {
    const db = req.db;
    const { role, username } = req.user;

    let page = parseInt(req.query.page, 10);
    let limit = parseInt(req.query.limit, 10);

    if (!page || page < 1) page = 1;
    if (!limit || limit < 1) limit = 10;

    const offset = (page - 1) * limit;

    /* ========== ADMIN ========== */
    if (role === "admin") {
      const sql = `
        SELECT id,title,description,status,createdAt,updatedAt
        FROM task
        ORDER BY id ASC
        LIMIT ${limit} OFFSET ${offset}
      `;

      const [rows] = await db.execute(sql);
      return res.status(200).json({ data: rows });
    }

    /* ========== USER ========== */
    if (role === "user") {
      const sql = `
        SELECT t.id,t.title,t.description,t.status,t.createdAt,t.updatedAt
        FROM task t
        INNER JOIN users u ON t.uid = u.uid
        WHERE u.username = ?
        ORDER BY t.id ASC
        LIMIT ${limit} OFFSET ${offset}
      `;

      const [rows] = await db.execute(sql, [username]);
      return res.status(200).json({ data: rows });
    }

    return res.status(403).json({ server_response: "Unauthorized role" });
  } catch (err) {
    console.log("Error fetching tasks:", err);
    res.status(500).json({ server_response: "Failed to fetch tasks" });
  }
};
export const getOnTask = async (req, res) => {
  try {
    const db = await connectDB();
    const { id } = req.params;
    const [rows] = await db.execute("SELECT * FROM task WHERE id=?", [id]);
    const uid = rows[0].uid;
    const [userData] = await db.execute(
      `select username,email,role  from users where uid=?`,
      [uid]
    );
    const objUser = {
      //user_info:"check out your credentails."
      user_info: userData,
    };
    const userTaskDetails = {
      ...rows[0],
      user_info: userData[0],
    };
    res.status(200).json({
      server_response: "Task data fetched successfully",
      data: userTaskDetails,
    });
  } catch (err) {
    console.log(err);
    res.status(500).json({ server_response: "Failed to fetch task" });
  }
};
export const updateTData = async (req, res) => {
  try {
    const db = await connectDB();
    const now = new Date();
    const { id } = req.params;
    const { title, description, status } = req.body;
    let { error } = TaskUpdateSchema.validate(req.body, { abortEarly: false });
    if (error) {
      let msgs = error.details.map((data) => {
        return data.message;
      });
      return res
        .status(400)
        .json({
          server_response: "please specify task details accordingly",
          errors: msgs,
        });
    }
    if (!title || !description || !status)
      return res
        .status(400)
        .json({ server_response: "All fields are required" });

    if (!["active", "inactive"].includes(status))
      return res
        .status(400)
        .json({ server_response: "Status must be 'active' or 'inactive'" });

    const [taskRows] = await db.execute("SELECT * FROM task WHERE id=?", [id]);
    if (taskRows.length === 0)
      return res.status(404).json({ server_response: "Task not found" });

    const task = taskRows[0];

    const [userRows] = await db.execute(
      "SELECT uid FROM users WHERE username=?",
      [req.user.username]
    );
    if (userRows.length === 0)
      return res.status(400).json({ server_response: "User not found" });

    const loggedInUid = userRows[0].uid;

    if (req.user.role !== "admin" && task.uid !== loggedInUid) {
      return res.status(403).json({
        server_response: "Access denied: can only edit your own tasks",
      });
    }
    const q = `UPDATE task SET title=?, description=?, status=?, updatedAt=? WHERE id=?`;
    await db.execute(q, [title, description, status, now, id]);

    const [updatedTaskRows] = await db.execute(
      "SELECT * FROM task WHERE id=? LIMIT 1",
      [id]
    );
    const updatedTask = updatedTaskRows[0];

    res
      .status(200)
      .json({ server_response: "Task updated successfully", ...updatedTask });
  } catch (err) {
    console.log(err);
    res.status(500).json({ server_response: "Failed to update task" });
  }
};
export const deleteMyTask = async (req, res) => {
  try {
    const db = await connectDB();
    const { id } = req.params;

    const [taskRows] = await db.execute("SELECT * FROM task WHERE id=?", [id]);
    if (taskRows.length === 0)
      return res.status(404).json({ server_response: "Task not found" });

    await db.execute("DELETE FROM task WHERE id=?", [id]);
    res
      .status(200)
      .json({ server_response: "Task deleted successfully", ...taskRows[0] });
  } catch (err) {
    console.log(err);
    res.status(500).json({ server_response: "Unable to delete task" });
  }
};
export const toggleTask = async (req, res) => {
  try {
    const db = await connectDB();
    const { id } = req.params;

    const q = `UPDATE task SET status = CASE WHEN status='active' THEN 'inactive' ELSE 'active' END WHERE id=?`;
    const [updateResult] = await db.execute(q, [id]);

    if (updateResult.affectedRows === 0)
      return res.status(404).json({ server_response: "Task not found" });

    const [updatedTaskRows] = await db.execute(
      "SELECT * FROM task WHERE id=? LIMIT 1",
      [id]
    );
    const updatedTask = updatedTaskRows[0];

    res.status(200).json({
      server_response: "Task status toggled successfully",
      ...updatedTask,
    });
  } catch (err) {
    console.log(err);
    res.status(500).json({ server_response: "Operation failed" });
  }
};
