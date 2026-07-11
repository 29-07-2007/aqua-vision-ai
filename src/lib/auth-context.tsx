import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import {
  onAuthStateChanged,
  onIdTokenChanged,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signInWithPopup,
  signOut,
  sendPasswordResetEmail,
  type User,
} from "firebase/auth";
import { getFirebaseAuth, googleProvider, firebaseConfigured } from "./firebase";

interface AuthContextValue {
  user: User | null;
  loading: boolean;
  isAdmin: boolean;
  configured: boolean;
  getIdToken: () => Promise<string | null>;
  signInEmail: (email: string, password: string) => Promise<void>;
  signUpEmail: (email: string, password: string) => Promise<void>;
  signInGoogle: () => Promise<void>;
  resetPassword: (email: string) => Promise<void>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [isAdmin, setIsAdmin] = useState(false);

  useEffect(() => {
    const auth = getFirebaseAuth();
    if (!auth) {
      setLoading(false);
      return;
    }
    const unsubAuth = onAuthStateChanged(auth, (u) => {
      setUser(u);
      setLoading(false);
    });
    const unsubToken = onIdTokenChanged(auth, async (u) => {
      if (!u) { setIsAdmin(false); return; }
      try {
        const res = await u.getIdTokenResult();
        setIsAdmin(Boolean(res.claims.admin) || res.claims.role === "admin");
      } catch { setIsAdmin(false); }
    });
    return () => { unsubAuth(); unsubToken(); };
  }, []);

  const value = useMemo<AuthContextValue>(() => ({
    user,
    loading,
    isAdmin,
    configured: firebaseConfigured,
    getIdToken: async () => {
      const auth = getFirebaseAuth();
      if (!auth?.currentUser) return null;
      return auth.currentUser.getIdToken();
    },
    signInEmail: async (email, password) => {
      const auth = getFirebaseAuth();
      if (!auth) throw new Error("Firebase is not configured.");
      await signInWithEmailAndPassword(auth, email, password);
    },
    signUpEmail: async (email, password) => {
      const auth = getFirebaseAuth();
      if (!auth) throw new Error("Firebase is not configured.");
      await createUserWithEmailAndPassword(auth, email, password);
    },
    signInGoogle: async () => {
      const auth = getFirebaseAuth();
      if (!auth) throw new Error("Firebase is not configured.");
      await signInWithPopup(auth, googleProvider);
    },
    resetPassword: async (email) => {
      const auth = getFirebaseAuth();
      if (!auth) throw new Error("Firebase is not configured.");
      await sendPasswordResetEmail(auth, email);
    },
    signOut: async () => {
      const auth = getFirebaseAuth();
      if (!auth) return;
      await signOut(auth);
    },
  }), [user, loading, isAdmin]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside <AuthProvider>");
  return ctx;
}