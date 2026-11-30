import { Router } from "express";
import { cancelRegistration, updateRegistration } from "../controllers/registration.controller.js";
import { requireAuth } from "../middlewares/auth.js";

export const registrationRouter = Router();

// Ownership (own registration or ADMIN) is checked inside the controller.
registrationRouter.patch("/:id", requireAuth, updateRegistration);
registrationRouter.delete("/:id", requireAuth, cancelRegistration);
