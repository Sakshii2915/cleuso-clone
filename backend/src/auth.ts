import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";
import { store } from "./store";
import { User } from "./types";
import { randomUUID } from "crypto";

const JWT_SECRET = process.env.JWT_SECRET || "dev-secret";

interface JwtPayload {
  userId: string;
}

export function generateToken(user: User) {
  const payload: JwtPayload = { userId: user.id };
  return jwt.sign(payload, JWT_SECRET, { expiresIn: "7d" });
}

export function authMiddleware(
  req: Request & { user?: User },
  res: Response,
  next: NextFunction
) {
  const authHeader = req.headers.authorization;
  if (!authHeader?.startsWith("Bearer ")) {
    return res.status(401).json({ error: "Missing auth token" });
  }
  const token = authHeader.slice("Bearer ".length);
  try {
    const decoded = jwt.verify(token, JWT_SECRET) as JwtPayload;
    const user = store.users.find((u) => u.id === decoded.userId);
    if (!user) {
      return res.status(401).json({ error: "User not found" });
    }
    req.user = user;
    next();
  } catch (err) {
    return res.status(401).json({ error: "Invalid auth token" });
  }
}

export async function handleSignup(req: Request, res: Response) {
  const { email, password, workspaceName } = req.body as {
    email?: string;
    password?: string;
    workspaceName?: string;
  };

  if (!email || !password || !workspaceName) {
    return res.status(400).json({ error: "Missing required fields" });
  }
  const existing = store.users.find((u) => u.email === email);
  if (existing) {
    return res.status(409).json({ error: "Email already registered" });
  }
  const passwordHash = await bcrypt.hash(password, 10);
  const user: User = {
    id: randomUUID(),
    email,
    passwordHash,
    workspaceName,
  };
  store.users.push(user);
  const token = generateToken(user);
  return res.status(201).json({
    token,
    user: {
      id: user.id,
      email: user.email,
      workspaceName: user.workspaceName,
    },
  });
}

export async function handleLogin(req: Request, res: Response) {
  const { email, password } = req.body as { email?: string; password?: string };
  if (!email || !password) {
    return res.status(400).json({ error: "Missing credentials" });
  }
  const user = store.users.find((u) => u.email === email);
  if (!user) {
    return res.status(401).json({ error: "Invalid email or password" });
  }
  const ok = await bcrypt.compare(password, user.passwordHash);
  if (!ok) {
    return res.status(401).json({ error: "Invalid email or password" });
  }
  const token = generateToken(user);
  return res.json({
    token,
    user: {
      id: user.id,
      email: user.email,
      workspaceName: user.workspaceName,
    },
  });
}

export function handleMe(req: Request & { user?: User }, res: Response) {
  if (!req.user) {
    return res.status(401).json({ error: "Not authenticated" });
  }
  const { id, email, workspaceName } = req.user;
  return res.json({ id, email, workspaceName });
}


