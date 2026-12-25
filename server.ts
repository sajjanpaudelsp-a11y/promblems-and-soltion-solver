import "dotenv/config";
import express from "express";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import {
  answerFollowUp,
  generateQuizQuestions,
  getApiErrorPayload,
  solveStudentProblem,
} from "./server/gemini.ts";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  const PORT = Number(process.env.PORT) || 3000;
  const isProd = process.env.NODE_ENV === "production";

  app.use(express.json({ limit: "8mb" }));

  // Health check
  app.get("/api/health", (_req, res) => {
    res.json({ ok: true });
  });

  // Step-by-step AI Tutor solver (supports optional base64 image)
  app.post("/api/tutor/solve", async (req, res) => {
    try {
      const { subject, question, imageBase64, imageMimeType } = req.body ?? {};
      const cleanQuestion = typeof question === "string" ? question.trim() : "";
      const hasImage = typeof imageBase64 === "string" && imageBase64.length > 0;

      if (!cleanQuestion && !hasImage) {
        res.status(400).json({
          error: "Please type a problem or attach a photo of a question to solve.",
        });
        return;
      }

      if (cleanQuestion.length > 2000) {
        res.status(400).json({
          error: "Please keep your question under 2,000 characters.",
        });
        return;
      }

      const solution = await solveStudentProblem({
        subject: typeof subject === "string" ? subject : "Maths",
        question: cleanQuestion,
        imageBase64: hasImage ? imageBase64 : undefined,
        imageMimeType:
          hasImage && typeof imageMimeType === "string" ? imageMimeType : "image/jpeg",
      });

      res.json({ solution });
    } catch (err: unknown) {
      const { status, message } = getApiErrorPayload(err);
      res.status(status).json({ error: message });
    }
  });

  // Follow-up tutor Q&A
  app.post("/api/tutor/followup", async (req, res) => {
    try {
      const { subject, question, previousAnswer, followUp, history } = req.body ?? {};
      if (typeof followUp !== "string" || !followUp.trim()) {
        res.status(400).json({ error: "Please enter a follow-up question." });
        return;
      }

      const reply = await answerFollowUp({
        subject: typeof subject === "string" ? subject : "Maths",
        question: typeof question === "string" ? question : "",
        previousAnswer: typeof previousAnswer === "string" ? previousAnswer : "",
        followUp: followUp.trim(),
        history: Array.isArray(history) ? history : [],
      });

      res.json({ reply });
    } catch (err: unknown) {
      const { status, message } = getApiErrorPayload(err);
      res.status(status).json({ error: message });
    }
  });

  // Adaptive quiz generator
  app.post("/api/quiz/generate", async (req, res) => {
    try {
      const { subject, topic, difficulty, count } = req.body ?? {};
      const questions = await generateQuizQuestions({
        subject: typeof subject === "string" ? subject : "Maths",
        topic: typeof topic === "string" ? topic : "Mixed Essentials",
        difficulty: typeof difficulty === "string" ? difficulty : "Intermediate",
        count: typeof count === "number" ? count : 5,
      });

      res.json({ questions });
    } catch (err: unknown) {
      const { status, message } = getApiErrorPayload(err);
      res.status(status).json({ error: message });
    }
  });

  // Serve Vite dev middleware in development, static dist in production
  const distPath = path.resolve(__dirname, "dist");
  if (!isProd && !fs.existsSync(path.join(distPath, "index.html"))) {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(distPath));
    app.get("*", (_req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`ScholarLab server running on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error("Failed to start server:", err);
  process.exit(1);
});
