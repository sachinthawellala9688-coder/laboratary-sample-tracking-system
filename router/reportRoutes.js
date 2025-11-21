import express from "express";
import { createReport, deleteReport, getAllReports, getReportById, getSamplesByDate, getSamplesByDateAndUser, updateReport } from "../controllers/reportcontroller.js";


const reportRoutes = express.Router();

reportRoutes.get("/reports", getAllReports);
reportRoutes.get("/reports/:id", getReportById);
reportRoutes.post("/reports", createReport);
reportRoutes.put("/reports/:id", updateReport);
reportRoutes.delete("/reports/:id", deleteReport);
reportRoutes.get("/reportsdate", getSamplesByDateAndUser);
reportRoutes.get("/reportsadmin", getSamplesByDate);

export default reportRoutes;
