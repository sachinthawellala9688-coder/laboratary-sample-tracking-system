import express from "express";
import jwt from "jsonwebtoken";
import cors from "cors";
import userRouter from "./router/useRouter.js";
import sampleTypeRoutes from "./router/sampleTypeRoutes.js";
import sampleRoutes from "./router/sampleRoutes.js";
import reportRoutes from "./router/reportRoutes.js";
import productionLineRoutes from "./router/productionLineRoutes.js";






const app = express();
app.use(express.json());
app.use(cors());



app.use(express.urlencoded({ extended: true }));

app.use((req, res, next) => {
  const authHeader = req.header("Authorization");

  if (!authHeader) {
    req.user = null;
    return next();
  }

  // Accept both Bearer and bearer
  const token = authHeader.replace(/Bearer\s+/i, "");

  jwt.verify(token, "secretKey123", (error, decoded) => {
    if (error) {
      req.user = null;  // important
      return res.status(401).json({ message: "Invalid token" });
    }

    req.user = decoded;  // <<<< SET USER PROPERLY
    next();
  });
});

app.use("/user",userRouter);
app.use("/sampletype",sampleTypeRoutes);
app.use("/sample",sampleRoutes);
app.use("/report",reportRoutes);
app.use("/production",productionLineRoutes);


app.listen(3000, () => {
  console.log("Server running");
});
