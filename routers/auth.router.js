import dotenv from "dotenv";
import { register, userlogin } from "../controllers/user.controllers.js";
import express from "express";
import {authUser,authLoginUser} from "../middlewares/user.auth.js"
dotenv.config();
let router=express.Router();
router.use(express.json());
router.use(express.urlencoded({ extended: true }));

router.post("/signup", authUser,register);
router.post("/login",authLoginUser,userlogin);

export default router;
