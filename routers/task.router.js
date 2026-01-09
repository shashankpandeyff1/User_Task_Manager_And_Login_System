import express from "express";
import { verifyToken, taskPages } from "../middlewares/user.auth.middleware.js";
//import taskPages from "../middlewares/userAuthMiddleware.js"
import {
  newTask,
  topUsers,
  userLog,
  paginationForUsers,
  paginationForTasks,
  taskStatusChecker,
  getAllTasks,
  getOnTask,
  updateTData,
  deleteMyTask,
  toggleTask
} from "../controllers/task.controllers.js";
import {
  validateTaskData,
  validateUpdateData,
  requireRole,
} from "../middlewares/user.auth.js";
//import connectDB from "../controllers/db.js";
const router = express.Router();
router.post("/", verifyToken, validateTaskData, newTask);
router.route("/user/active").get(topUsers);
router.route("/user/recent").get(userLog);
router.route("/user").get(paginationForUsers);
router.get("/task/pages", paginationForTasks);
router.get("/task-status", taskStatusChecker);
router.get("/",verifyToken,getAllTasks)
router.get("/:id",verifyToken,getOnTask);
router.put("/:id",verifyToken,validateUpdateData,updateTData);
router.delete("/delete/:id",verifyToken,deleteMyTask);
router.put("/toggle/:id",verifyToken,toggleTask);


export default router;
