import { Router } from "express";
import {
  createActivity,
  deleteActivity,
  getActivity,
  listActivities,
  updateActivity,
} from "../controllers/activity.controller.js";
import { joinActivity, listActivityRegistrations } from "../controllers/registration.controller.js";
import { requireAdmin, requireAuth } from "../middlewares/auth.js";

export const activityRouter = Router();

// Public
activityRouter.get("/", listActivities);
activityRouter.get("/:id", getActivity);

// Logged-in users
activityRouter.post("/:id/registrations", requireAuth, joinActivity);

// Admin only
activityRouter.post("/", requireAuth, requireAdmin, createActivity);
activityRouter.patch("/:id", requireAuth, requireAdmin, updateActivity);
activityRouter.delete("/:id", requireAuth, requireAdmin, deleteActivity);
activityRouter.get("/:id/registrations", requireAuth, requireAdmin, listActivityRegistrations);
