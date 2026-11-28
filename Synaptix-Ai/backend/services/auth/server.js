import express, { Router } from "express";
import dotenv from "dotenv";
import connectDb from "./src/config/db.js"
import router from "./src/routes/auth.route.js"

dotenv.config();
connectDb();
const app=express();
app.use(express.json())

const PORT = process.env.PORT;

app.use("/",router)

app.get("/",(req,res)=>{
    res.json({
        message:"Auth service is running"
    });
})
app.listen(PORT),()=>{
    console.log(`Auth is running on port ${PORT}`);
}