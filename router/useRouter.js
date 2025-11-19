import express from "express"
import { createUser, getAllUsers, getUser, loginUser, updateUser } from "../controllers/usercontroller.js";



const userRouter = express.Router();

userRouter.post("/",createUser);
userRouter.post("/loginuser",loginUser);
userRouter.get("/:user_id",getUser);
userRouter.put("/updateuser/:user_id",updateUser);
userRouter.get("/",getAllUsers);



export default userRouter;