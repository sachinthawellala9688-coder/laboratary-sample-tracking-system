import express from "express";
import { createReport, deleteReport, getAllReports, getReportById, updateReport } from "../controllers/reportcontroller.js";


const reportRoutes = express.Router();

reportRoutes.get("/reports", getAllReports);
reportRoutes.get("/reports/:id", getReportById);
reportRoutes.post("/reports", createReport);
reportRoutes.put("/reports/:id", updateReport);
reportRoutes.delete("/reports/:id", deleteReport);

export default reportRoutes;
