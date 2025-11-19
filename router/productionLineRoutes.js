import express from "express";
import {
  getAllProductionLines,
  getProductionLineById,
  createProductionLine,
  updateProductionLine,
  deleteProductionLine,
} from "../controllers/productionLineController.js";

const productionLineRoutes = express.Router();

productionLineRoutes.get("/production-lines", getAllProductionLines);
productionLineRoutes.get("/production-lines/:id", getProductionLineById);
productionLineRoutes.post("/production-lines", createProductionLine);
productionLineRoutes.put("/production-lines/:id", updateProductionLine);
productionLineRoutes.delete("/production-lines/:id", deleteProductionLine);

export default productionLineRoutes;
