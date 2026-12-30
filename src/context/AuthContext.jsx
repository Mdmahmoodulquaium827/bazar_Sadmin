import { createContext, useCallback, useContext, useEffect, useState } from "react";
import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updateProfile,
} from "firebase/auth";
import { auth, googleProvider } from "../config/firebase";
import { adminApi } from "../api/adminApi";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [firebaseUser, setFirebaseUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [hasAdmin, setHasAdmin] = useState(true);
  const [loading, setLoading] = useState(true);
  const [authError, setAuthError] = useState("");
  const [autoRefresh, setAutoRefresh] = useState(true);

  const loadBackendProfile = useCallback(async (user) => {
    if (!user) {
      setProfile(null);
      setLoading(false);
      return;
    }

    try {
      setAuthError("");
      const [meRes, bootstrapRes] = await Promise.all([
        adminApi.getMe(),
        adminApi.getBootstrapStatus(),
      ]);
      setProfile(meRes.data || null);
      setHasAdmin(Boolean(bootstrapRes.data?.hasAdmin));
    } catch (err) {
      setAuthError(err.message || "Could not connect to Bazar backend API.");
      setProfile(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setFirebaseUser(user);
      setLoading(true);
      await loadBackendProfile(user);
    });
    return () => unsubscribe();
  }, [loadBackendProfile]);

  const loginWithEmail = async (email, password) => {
    setAuthError("");
    const cred = await signInWithEmailAndPassword(auth, email, password);
    return cred.user;
  };

  const registerWithEmail = async (name, email, password) => {
    setAuthError("");
    const cred = await createUserWithEmailAndPassword(auth, email, password);
    if (name?.trim()) {
      await updateProfile(cred.user, { displayName: name.trim() });
    }
    return cred.user;
  };

  const loginWithGoogle = async () => {
    setAuthError("");
    const cred = await signInWithPopup(auth, googleProvider);
    return cred.user;
  };

  const bootstrapAsAdmin = async () => {
    setAuthError("");
    const res = await adminApi.bootstrapAdmin();
    setProfile(res.data || null);
    setHasAdmin(true);
    return res.data;
  };

  const refreshProfile = async () => {
    if (auth.currentUser) {
      await loadBackendProfile(auth.currentUser);
    }
  };

  const logout = async () => {
    setProfile(null);
    await signOut(auth);
  };

  const isAdmin = profile?.role === "admin" || profile?.role === "superadmin";

  return (
    <AuthContext.Provider
      value={{
        firebaseUser,
        profile,
        isAdmin,
        hasAdmin,
        loading,
        authError,
        setAuthError,
        autoRefresh,
        setAutoRefresh,
        loginWithEmail,
        registerWithEmail,
        loginWithGoogle,
        bootstrapAsAdmin,
        refreshProfile,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
}
