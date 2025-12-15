import { User, Project, FeedbackItem, Recording, Guide } from "./types";

// Simple in-memory store for the assignment. Replace with a real DB in production.

const users: User[] = [];
const projects: Project[] = [];
const feedbackItems: FeedbackItem[] = [];
const recordings: Recording[] = [];
const guides: Guide[] = [];

export const store = {
  users,
  projects,
  feedbackItems,
  recordings,
  guides,
};


