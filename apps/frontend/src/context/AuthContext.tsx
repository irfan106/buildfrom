import {
  createContext, useContext, useEffect, useRef, useState, type ReactNode
} from "react";
import {
  type User,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signInWithPopup,
  getAdditionalUserInfo,
  GoogleAuthProvider,
  onAuthStateChanged,
  updateProfile,
  sendPasswordResetEmail,
  signOut as firebaseSignOut,
} from "firebase/auth";
import { auth } from "../lib/firebaseClient";
import { apolloClient } from "../lib/apolloClient";

async function ensureUserInDb(displayName: string): Promise<void> {
  try {
    const token = await auth.currentUser?.getIdToken();
    if (!token) return;
    const url = import.meta.env.VITE_GRAPHQL_URL ?? "http://localhost:4000/graphql";
    await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
      body: JSON.stringify({
        query: "mutation SyncUser($dn: String) { updateUserProfile(displayName: $dn) { id } }",
        variables: { dn: displayName },
      }),
    });
  } catch {
    // non-blocking — user can still use the app
  }
}

type AuthContextValue = {
  currentUser: User | null;
  loading: boolean;
  signUp(email: string, password: string, displayName: string): Promise<void>;
  signIn(email: string, password: string): Promise<void>;
  signOut(): Promise<void>;
  signInWithGoogle(): Promise<{ isNewUser: boolean }>;
  resetPassword(email: string): Promise<void>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  const lastUid = useRef<string | null | undefined>(undefined);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      const uid = user?.uid ?? null;
      // Cached results hold per-person fields (votes, saves), so drop them when the person changes.
      if (lastUid.current !== undefined && lastUid.current !== uid) {
        apolloClient.resetStore().catch(() => {});
      }
      lastUid.current = uid;
      setCurrentUser(user);
      setLoading(false);
    });
    return unsubscribe;
  }, []);

  async function signUp(email: string, password: string, displayName: string) {
    const { user } = await createUserWithEmailAndPassword(auth, email, password);
    await updateProfile(user, { displayName });
    setCurrentUser(user); // eagerly sync — onAuthStateChanged fires async and would lag
    await ensureUserInDb(displayName);
  }

  async function signIn(email: string, password: string) {
    const { user } = await signInWithEmailAndPassword(auth, email, password);
    setCurrentUser(user); // eagerly sync for the same reason
  }

  async function signOut() {
    await firebaseSignOut(auth);
  }

  async function resetPassword(email: string) {
    await sendPasswordResetEmail(auth, email);
  }

  async function signInWithGoogle(): Promise<{ isNewUser: boolean }> {
    const provider = new GoogleAuthProvider();
    const result = await signInWithPopup(auth, provider);
    const info = getAdditionalUserInfo(result);
    setCurrentUser(result.user); // eagerly sync
    await ensureUserInDb(result.user.displayName ?? result.user.email ?? "User");
    return { isNewUser: info?.isNewUser ?? false };
  }

  return (
    <AuthContext.Provider value={{ currentUser, loading, signUp, signIn, signOut, signInWithGoogle, resetPassword }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
