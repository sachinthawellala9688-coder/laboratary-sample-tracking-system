import express from "express";
import {
  getAllSamples,
  getSampleById,
  createSample,
  updateSample,
  deleteSample,
} from "../controllers/sampleController.js";

const sampleRoutes = express.Router();

sampleRoutes.get("/samples", getAllSamples);
sampleRoutes.get("/samples/:id", getSampleById);
sampleRoutes.post("/samples", createSample);
sampleRoutes.put("/samples/:id", updateSample);
sampleRoutes.delete("/samples/:id", deleteSample);

export default sampleRoutes;
