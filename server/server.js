import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import { connectDB } from "./config/db.js";
import linkRoutes from "./routes/linkRoutes.js";
import Link from "./models/Link.js";

dotenv.config();
const app = express();

/* MIDDLEWARE */
app.use(cors());
app.use(express.json());

/* API ROUTES */
app.use("/api", linkRoutes);

/* HEALTH CHECK */
app.get("/healthz", (req, res) => {
  res.json({ ok: true, running: true });
});

/* REDIRECT LINK */
app.get("/:code", async (req, res) => {
  try {
    const link = await Link.findOne({ code: req.params.code });

    if (!link) return res.status(404).send("Not Found");

    link.clickCount += 1;
    link.lastClicked = new Date();
    await link.save();

    return res.redirect(302, link.targetUrl);
  } catch (err) {
    return res.status(500).send("Server Error");
  }
});

/* REQUIRED EXPORT FOR VERCEL */
connectDB();
export default app;
