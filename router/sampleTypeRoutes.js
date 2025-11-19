import express from "express";
import {
  getAllSampleTypes,
  getSampleTypeById,
  createSampleType,
  updateSampleType,
  deleteSampleType,
} from "../controllers/sampleTypeController.js";

const sampleTypeRoutes = express.Router();

sampleTypeRoutes.get("/sample-types", getAllSampleTypes);
sampleTypeRoutes.get("/sample-types/:id", getSampleTypeById);
sampleTypeRoutes.post("/sample-types", createSampleType);
sampleTypeRoutes.put("/sample-types/:id", updateSampleType);
sampleTypeRoutes.delete("/sample-types/:id", deleteSampleType);

export default sampleTypeRoutes;
