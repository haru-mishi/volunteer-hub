import { Router } from "express";
import { listCategories, listOrganizations } from "../controllers/meta.controller.js";

export const metaRouter = Router();

metaRouter.get("/categories", listCategories);
metaRouter.get("/organizations", listOrganizations);
