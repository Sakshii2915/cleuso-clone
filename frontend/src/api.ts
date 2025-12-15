const API_URL = import.meta.env.VITE_API_URL || "http://localhost:4000/api";

export interface ApiUser {
  id: string;
  email: string;
  workspaceName: string;
}

export interface Project {
  id: string;
  name: string;
  description?: string;
  createdAt: string;
}

export interface FeedbackItem {
  id: string;
  projectId: string;
  title: string;
  body: string;
  source: "extension" | "manual";
  createdAt: string;
}

export interface Insights {
  projectId: string;
  totalFeedback: number;
  themes: { label: string; count: number }[];
  highlights: {
    id: string;
    title: string;
    excerpt: string;
    createdAt: string;
  }[];
  summary: string;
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

export interface GuideStep {
  order: number;
  heading: string;
  body: string;
}

export interface Guide {
  id: string;
  projectId: string;
  recordingId: string;
  title: string;
  steps: GuideStep[];
  createdAt: string;
}

export interface AuthResponse {
  token: string;
  user: ApiUser;
}

async function request<T>(path: string, options: RequestInit = {}, token?: string): Promise<T> {
  const headers: HeadersInit = {
    "Content-Type": "application/json",
    ...(options.headers || {}),
  };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const res = await fetch(`${API_URL}${path}`, {
    ...options,
    headers,
  });
  if (!res.ok) {
    const message = await res.text();
    throw new Error(message || `Request failed with status ${res.status}`);
  }
  return res.json() as Promise<T>;
}

export const api = {
  signup(email: string, password: string, workspaceName: string) {
    return request<AuthResponse>("/auth/signup", {
      method: "POST",
      body: JSON.stringify({ email, password, workspaceName }),
    });
  },
  login(email: string, password: string) {
    return request<AuthResponse>("/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    });
  },
  me(token: string) {
    return request<ApiUser>("/auth/me", {}, token);
  },
  listProjects(token: string) {
    return request<Project[]>("/projects", {}, token);
  },
  createProject(token: string, data: { name: string; description?: string }) {
    return request<Project>(
      "/projects",
      { method: "POST", body: JSON.stringify(data) },
      token
    );
  },
  listFeedback(token: string, projectId: string) {
    return request<FeedbackItem[]>(
      `/projects/${projectId}/feedback`,
      {},
      token
    );
  },
  createFeedback(
    token: string,
    projectId: string,
    data: { title: string; body: string; source?: "extension" | "manual" }
  ) {
    return request<FeedbackItem>(
      `/projects/${projectId}/feedback`,
      { method: "POST", body: JSON.stringify(data) },
      token
    );
  },
  getInsights(token: string, projectId: string) {
    return request<Insights>(`/projects/${projectId}/insights`, {}, token);
  },
  listRecordings(token: string, projectId: string) {
    return request<Recording[]>(`/projects/${projectId}/recordings`, {}, token);
  },
  createRecording(
    token: string,
    projectId: string,
    data: { title: string; videoUrl?: string }
  ) {
    return request<Recording>(
      `/projects/${projectId}/recordings`,
      { method: "POST", body: JSON.stringify(data) },
      token
    );
  },
  generateScript(token: string, recordingId: string, hints?: string) {
    return request<{ recordingId: string; script: string }>(
      `/recordings/${recordingId}/script`,
      { method: "POST", body: JSON.stringify({ hints }) },
      token
    );
  },
  generateGuide(token: string, recordingId: string) {
    return request<Guide>(
      `/recordings/${recordingId}/guide`,
      { method: "POST" },
      token
    );
  },
  getGuide(token: string, guideId: string) {
    return request<Guide>(`/guides/${guideId}`, {}, token);
  },
};


