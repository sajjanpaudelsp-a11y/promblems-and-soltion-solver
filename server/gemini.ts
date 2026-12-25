import { GoogleGenAI } from "@google/genai";

export const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: { headers: { "User-Agent": "aistudio-build" } },
});

const MODEL = "gemini-helium";

export interface SolveRequestBody {
  subject: string;
  question: string;
  imageBase64?: string;
  imageMimeType?: string;
}

export interface TutorStep {
  label: string;
  math: string;
  explanation: string;
}

export interface TutorSolution {
  title: string;
  subject: string;
  concept: string;
  formulaUsed: string;
  steps: TutorStep[];
  finalAnswer: string;
  tip: string;
  followUpSuggestions: string[];
}

export interface FollowUpRequestBody {
  subject: string;
  question: string;
  previousAnswer: string;
  followUp: string;
  history?: Array<{ role: "user" | "assistant"; text: string }>;
}

export interface QuizQuestion {
  id: string;
  subject: string;
  topic: string;
  difficulty: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  formula: string;
}

async function withRetry<T>(fn: () => Promise<T>, maxAttempts = 2): Promise<T> {
  let lastError: unknown;
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      return await fn();
    } catch (err: unknown) {
      lastError = err;
      const msg = err instanceof Error ? err.message : String(err);
      const isTransient =
        msg.includes("503") ||
        msg.includes("500") ||
        msg.includes("ECONNRESET") ||
        msg.includes("fetch failed");
      if (!isTransient || attempt === maxAttempts) {
        throw err;
      }
      await new Promise((r) => setTimeout(r, 400 * attempt));
    }
  }
  throw lastError;
}

function getApiErrorPayload(err: unknown): { status: number; message: string } {
  const rawMessage = err instanceof Error ? err.message : String(err);
  if (!process.env.GEMINI_API_KEY) {
    return {
      status: 503,
      message:
        "No Gemini API key is configured. Please add GEMINI_API_KEY in Settings > Secrets to use the AI Tutor and AI quiz generator.",
    };
  }
  if (rawMessage.includes("API_KEY_INVALID") || rawMessage.includes("PERMISSION_DENIED") || rawMessage.includes("403")) {
    return {
      status: 403,
      message:
        "Your Gemini API key could not be verified. Please check it in the Settings > Secrets panel.",
    };
  }
  if (rawMessage.includes("RESOURCE_EXHAUSTED") || rawMessage.includes("429")) {
    return {
      status: 429,
      message:
        "The API quota has been temporarily reached. Please wait a moment and try again.",
    };
  }
  return {
    status: 500,
    message: rawMessage || "Something went wrong while contacting the tutor service.",
  };
}

export async function solveStudentProblem(body: SolveRequestBody): Promise<TutorSolution> {
  const subject = body.subject?.trim() || "Maths";
  const question = body.question?.trim() || "";

  const systemInstruction = `You are ScholarLab's patient, crystal-clear STEM tutor helping secondary and high school students (Grades 8–12) in Maths, Science, E-Science (Environmental & Earth Science), and Optional Math.
Break every solution down into clear, logical, easy-to-follow steps.
Format math expressions using clean readable Unicode symbols (e.g. x², √, ±, π, θ, Δ, Ω, →, ≤, ≥, ×, ÷, ², ₃, CO₂, H₂O) — avoid raw LaTeX backslashes like \\frac or \\sqrt so students read clean text directly.
Keep explanations concise, encouraging, and mathematically rigorous. Double-check every arithmetic calculation before outputting.
For E-Science questions, connect scientific mechanisms to real environmental examples.
For Optional Math, show exact radical/trigonometric forms when applicable.`;

  const inputBlocks: Array<
    | { type: "text"; text: string }
    | { type: "image"; mime_type: string; data: string }
  > = [];

  if (body.imageBase64 && body.imageMimeType) {
    inputBlocks.push({
      type: "image",
      mime_type: body.imageMimeType,
      data: body.imageBase64,
    });
  }

  const promptText = question
    ? `Subject: ${subject}\nStudent question: ${question}\nSolve step by step and return the structured JSON response.`
    : `Subject: ${subject}\nRead the attached image carefully, identify the problem, solve it step by step, and return the structured JSON response.`;

  inputBlocks.push({ type: "text", text: promptText });

  const interaction = await withRetry(() =>
    ai.interactions.create({
      model: MODEL,
      input: inputBlocks.length === 1 ? promptText : inputBlocks,
      system_instruction: systemInstruction,
      store: false,
      response_format: {
        type: "text",
        mime_type: "application/json",
        schema: {
          type: "object",
          properties: {
            title: { type: "string", description: "Short clear title of the problem." },
            subject: { type: "string", description: "Subject name." },
            concept: { type: "string", description: "Primary concept or theorem applied." },
            formulaUsed: {
              type: "string",
              description: "Key formula(s) in clean Unicode math notation.",
            },
            steps: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  label: { type: "string", description: "Short step heading, e.g. Substitute values." },
                  math: { type: "string", description: "Clean math equation or scientific relation for this step." },
                  explanation: { type: "string", description: "Brief 1-2 sentence student-friendly explanation." },
                },
                required: ["label", "math", "explanation"],
              },
            },
            finalAnswer: { type: "string", description: "Exact final answer with units when applicable." },
            tip: { type: "string", description: "One common mistake students make and how to avoid it." },
            followUpSuggestions: {
              type: "array",
              items: { type: "string" },
              description: "3 short follow-up questions a student might ask next.",
            },
          },
          required: [
            "title",
            "subject",
            "concept",
            "formulaUsed",
            "steps",
            "finalAnswer",
            "tip",
            "followUpSuggestions",
          ],
        },
      },
    })
  );

  const jsonStr = interaction.output_text?.trim();
  if (!jsonStr) {
    throw new Error("The tutor returned an empty response. Please try rephrasing your question.");
  }

  return JSON.parse(jsonStr) as TutorSolution;
}

export async function answerFollowUp(body: FollowUpRequestBody): Promise<string> {
  const historyLines = (body.history || [])
    .slice(-8)
    .map((m) => `${m.role === "user" ? "Student" : "Tutor"}: ${m.text}`)
    .join("\n");

  const prompt = `Subject: ${body.subject}
Original question: ${body.question}
Original final answer: ${body.previousAnswer}
${historyLines ? `Recent conversation:\n${historyLines}\n` : ""}
Student follow-up question: ${body.followUp}

Reply directly to the student in 3–5 clear sentences using clean Unicode math (no raw LaTeX backslashes). If they ask for a similar practice problem, include one problem with its final answer at the end.`;

  const interaction = await withRetry(() =>
    ai.interactions.create({
      model: MODEL,
      input: prompt,
      system_instruction:
        "You are ScholarLab's friendly, concise STEM tutor. Give accurate, clear answers without fluff or raw LaTeX syntax.",
      store: false,
      generation_config: { thinking_level: "low" },
    })
  );

  const text = interaction.output_text?.trim();
  if (!text) {
    throw new Error("The tutor returned an empty follow-up reply.");
  }
  return text;
}

export async function generateQuizQuestions(params: {
  subject: string;
  topic: string;
  difficulty: string;
  count: number;
}): Promise<QuizQuestion[]> {
  const safeCount = Math.min(Math.max(Number(params.count) || 5, 3), 8);
  const subject = params.subject?.trim() || "Maths";
  const topic = params.topic?.trim() || "Mixed Essentials";
  const difficulty = params.difficulty?.trim() || "Intermediate";

  const prompt = `Generate exactly ${safeCount} multiple-choice quiz questions for secondary school students.
Subject: ${subject}
Topic focus: ${topic}
Difficulty: ${difficulty}

Rules:
- Each question must have exactly 4 distinct, plausible options.
- Verify the math/science rigorously so correctIndex (0, 1, 2, or 3) points to the unambiguously right option.
- Use clean Unicode symbols (x², √, π, θ, Ω, CO₂, Δ, ±, ×, ÷) — no raw LaTeX backslashes.
- Keep explanations concise (1–2 sentences) showing how to reach the answer.
- Include the relevant formula or key law string (empty string if purely conceptual).`;

  const interaction = await withRetry(() =>
    ai.interactions.create({
      model: MODEL,
      input: prompt,
      system_instruction:
        "You are a careful STEM exam writer. Output only accurate, verified multiple-choice questions matching the JSON schema.",
      store: false,
      response_format: {
        type: "text",
        mime_type: "application/json",
        schema: {
          type: "array",
          items: {
            type: "object",
            properties: {
              id: { type: "string" },
              subject: { type: "string" },
              topic: { type: "string" },
              difficulty: { type: "string" },
              question: { type: "string" },
              options: {
                type: "array",
                items: { type: "string" },
              },
              correctIndex: { type: "integer" },
              explanation: { type: "string" },
              formula: { type: "string" },
            },
            required: [
              "id",
              "subject",
              "topic",
              "difficulty",
              "question",
              "options",
              "correctIndex",
              "explanation",
              "formula",
            ],
          },
        },
      },
    })
  );

  const jsonStr = interaction.output_text?.trim();
  if (!jsonStr) {
    throw new Error("Quiz generation returned an empty response.");
  }

  const parsed = JSON.parse(jsonStr) as QuizQuestion[];
  if (!Array.isArray(parsed) || parsed.length === 0) {
    throw new Error("Quiz generation returned an invalid question list.");
  }

  return parsed.map((q, idx) => ({
    ...q,
    id: q.id || `ai-${Date.now()}-${idx}`,
    subject: subject,
    topic: q.topic || topic,
    difficulty,
    options: Array.isArray(q.options) ? q.options.slice(0, 4) : [],
    correctIndex:
      typeof q.correctIndex === "number" && q.correctIndex >= 0 && q.correctIndex <= 3
        ? q.correctIndex
        : 0,
  }));
}

export { getApiErrorPayload };
