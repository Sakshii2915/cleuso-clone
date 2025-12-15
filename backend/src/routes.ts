import { Router } from "express";
import { authMiddleware, handleLogin, handleMe, handleSignup } from "./auth";
import { store } from "./store";
import { Project, FeedbackItem, Recording, Guide } from "./types";
import { randomUUID } from "crypto";

export const router = Router();

// Auth
router.post("/auth/signup", handleSignup);
router.post("/auth/login", handleLogin);
router.get("/auth/me", authMiddleware, handleMe);

// Projects
router.get("/projects", authMiddleware, (req, res) => {
  const userId = req.user!.id;
  const projects = store.projects.filter((p) => p.ownerId === userId);
  res.json(projects);
});

router.post("/projects", authMiddleware, (req, res) => {
  const { name, description } = req.body as { name?: string; description?: string };
  if (!name) {
    return res.status(400).json({ error: "Name is required" });
  }
  const project: Project = {
    id: randomUUID(),
    ownerId: req.user!.id,
    name,
    description,
    createdAt: new Date().toISOString(),
  };
  store.projects.push(project);
  res.status(201).json(project);
});

// Feedback – can be sent from frontend or browser extension
router.get("/projects/:projectId/feedback", authMiddleware, (req, res) => {
  const { projectId } = req.params;
  const items = store.feedbackItems.filter((f) => f.projectId === projectId);
  res.json(items);
});

router.post("/projects/:projectId/feedback", authMiddleware, (req, res) => {
  const { projectId } = req.params;
  const { title, body, source } = req.body as {
    title?: string;
    body?: string;
    source?: "extension" | "manual";
  };
  if (!title || !body) {
    return res.status(400).json({ error: "Title and body are required" });
  }
  const feedback: FeedbackItem = {
    id: randomUUID(),
    projectId,
    title,
    body,
    source: source || "manual",
    createdAt: new Date().toISOString(),
  };
  store.feedbackItems.push(feedback);
  res.status(201).json(feedback);
});

// AI insights – mocked implementation using existing feedback
router.get("/projects/:projectId/insights", authMiddleware, (req, res) => {
  const { projectId } = req.params;
  const feedback = store.feedbackItems.filter((f) => f.projectId === projectId);
  const total = feedback.length;
  const latest = feedback.slice(-3);

  const themes = deriveThemes(feedback);

  res.json({
    projectId,
    totalFeedback: total,
    themes,
    highlights: latest.map((f) => ({
      id: f.id,
      title: f.title,
      excerpt: f.body.slice(0, 140),
      createdAt: f.createdAt,
    })),
    summary:
      total === 0
        ? "No feedback yet. Once feedback flows in, AI will summarize key themes and opportunities."
        : `Across ${total} feedback items, users most often mention ${themes
            .map((t) => t.label)
            .join(", ")}.`,
  });
});

function deriveThemes(items: FeedbackItem[]) {
  const counts: Record<string, number> = {};
  const keywords = [
    "bug",
    "error",
    "slow",
    "performance",
    "confusing",
    "documentation",
    "onboarding",
    "pricing",
    "integration",
    "recording",
  ];

  for (const item of items) {
    const lower = (item.title + " " + item.body).toLowerCase();
    for (const kw of keywords) {
      if (lower.includes(kw)) {
        counts[kw] = (counts[kw] || 0) + 1;
      }
    }
  }

  return Object.entries(counts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(([label, count]) => ({ label, count }));
}

// Recordings – advanced mocked Clueso-style flow

router.get("/projects/:projectId/recordings", authMiddleware, (req, res) => {
  const { projectId } = req.params;
  const list = store.recordings.filter((r) => r.projectId === projectId);
  res.json(list);
});

router.post("/projects/:projectId/recordings", authMiddleware, (req, res) => {
  const { projectId } = req.params;
  const { title, videoUrl } = req.body as { title?: string; videoUrl?: string };
  if (!title) {
    return res.status(400).json({ error: "Title is required" });
  }
  const recording: Recording = {
    id: randomUUID(),
    projectId,
    title,
    videoUrl,
    createdAt: new Date().toISOString(),
  };
  store.recordings.push(recording);
  res.status(201).json(recording);
});

router.post("/recordings/:recordingId/script", authMiddleware, (req, res) => {
  const { recordingId } = req.params;
  const recording = store.recordings.find((r) => r.id === recordingId);
  if (!recording) {
    return res.status(404).json({ error: "Recording not found" });
  }
  // Mock AI script: take title + optional hints to build a narrative
  const { hints } = req.body as { hints?: string };
  const lines: string[] = [];
  lines.push(`Intro: This recording walks through "${recording.title}".`);
  if (hints) {
    lines.push(`Context: ${hints}`);
  }
  lines.push("Step 1: Open the product and navigate to the relevant area.");
  lines.push("Step 2: Perform the key actions shown in the recording.");
  lines.push("Step 3: Highlight the outcome and any important edge cases.");
  lines.push("Outro: Wrap up with next steps or where to go for help.");

  recording.script = lines.join("\n\n");
  res.json({ recordingId: recording.id, script: recording.script });
});

router.post("/recordings/:recordingId/guide", authMiddleware, (req, res) => {
  const { recordingId } = req.params;
  const recording = store.recordings.find((r) => r.id === recordingId);
  if (!recording) {
    return res.status(404).json({ error: "Recording not found" });
  }

  const steps: Guide["steps"] = [
    {
      order: 1,
      heading: "Open the product area",
      body: "Start from the main dashboard and navigate to the screen shown in the recording.",
    },
    {
      order: 2,
      heading: "Follow the key actions",
      body: "Replicate the clicks, field fills, and flows demonstrated in the recording.",
    },
    {
      order: 3,
      heading: "Validate the result",
      body: "Confirm that the outcome matches what is shown (UI change, API result, etc.).",
    },
    {
      order: 4,
      heading: "Share or reuse",
      body: "Use this guide as onboarding material, SOP, or help center article.",
    },
  ];

  const guide: Guide = {
    id: randomUUID(),
    projectId: recording.projectId,
    recordingId: recording.id,
    title: recording.title,
    steps,
    createdAt: new Date().toISOString(),
  };
  store.guides.push(guide);
  recording.guideId = guide.id;
  res.status(201).json(guide);
});

router.get("/guides/:guideId", authMiddleware, (req, res) => {
  const { guideId } = req.params;
  const guide = store.guides.find((g) => g.id === guideId);
  if (!guide) {
    return res.status(404).json({ error: "Guide not found" });
  }
  res.json(guide);
});



