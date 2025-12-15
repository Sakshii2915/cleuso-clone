import express from "express";
import cors from "cors";
import helmet from "helmet";
import dotenv from "dotenv";
import { router } from "./routes";

dotenv.config();

const app = express();
const port = process.env.PORT || 4000;

app.use(helmet());
app.use(
  cors({
    origin: "http://localhost:5173",
    credentials: true,
  })
);
app.use(express.json());

app.get("/health", (_req, res) => {
  res.json({ status: "ok", service: "clueso-clone-backend" });
});

app.use("/api", router);

app.listen(port, () => {
  console.log(`API listening on http://localhost:${port}`);
});


