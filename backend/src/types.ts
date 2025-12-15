export interface User {
  id: string;
  email: string;
  passwordHash: string;
  workspaceName: string;
}

export interface Project {
  id: string;
  ownerId: string;
  name: string;
  description?: string;
  createdAt: string;
}

export interface FeedbackItem {
  id: string;
  projectId: string;
  source: "extension" | "manual";
  title: string;
  body: string;
  createdAt: string;
}

export interface Recording {
  id: string;
  projectId: string;
  title: string;
  videoUrl?: string;
  createdAt: string;
  script?: string;
  guideId?: string;
}

export interface Guide {
  id: string;
  projectId: string;
  recordingId: string;
  title: string;
  steps: { order: number; heading: string; body: string }[];
  createdAt: string;
}



