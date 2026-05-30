import type { Request } from "express";
import { firebase } from "../lib/firebase.js";

export type AuthContext = { userId: string; email: string } | null;

export async function getAuthContext(req: Request): Promise<AuthContext> {
  try {
    const authHeader = req.headers["authorization"];
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return null;
    }

    const token = authHeader.slice(7);
    if (!token || !firebase.auth) {
      return null;
    }

    const decodedToken = await firebase.auth.verifyIdToken(token);
    return { userId: decodedToken.uid, email: decodedToken.email ?? "" };
  } catch {
    return null;
  }
}
