import { Router } from "express";
import { login, me, register, updateMe } from "../controllers/auth.controller.js";
import { listMyRegistrations } from "../controllers/registration.controller.js";
import { requireAuth } from "../middlewares/auth.js";

export const authRouter = Router();

authRouter.post("/register", register);
authRouter.post("/login", login);
authRouter.get("/me", requireAuth, me);
authRouter.patch("/me", requireAuth, updateMe);
authRouter.get("/me/registrations", requireAuth, listMyRegistrations);
