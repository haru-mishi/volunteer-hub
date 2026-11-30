import express from "express";
import cors from "cors";
import { activityRouter } from "./routes/activity.routes.js";
import { metaRouter } from "./routes/meta.routes.js";
import { authRouter } from "./routes/auth.routes.js";
import { registrationRouter } from "./routes/registration.routes.js";
import { errorHandler, notFound } from "./middlewares/error.js";

/** The Express app without .listen(), so tests can start it on a random port. */
export const app = express();

app.use(cors({ origin: process.env.CLIENT_ORIGIN ?? "http://localhost:5173" }));
app.use(express.json());

app.get("/api/health", (_req, res) => {
  res.json({ status: "ok" });
});
app.use("/api/activities", activityRouter);
app.use("/api/auth", authRouter);
app.use("/api/registrations", registrationRouter);
app.use("/api", metaRouter);

app.use(notFound);
app.use(errorHandler);
