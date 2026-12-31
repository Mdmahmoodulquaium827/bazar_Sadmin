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

const PERMANENT_SUPER_ADMIN_EMAILS = new Set(["quaium827@gmail.com"]);

const FALLBACK_PERMISSIONS = {
  role: "customer",
  level: 0,
  label: "Customer",
  isSuperAdmin: false,
  sadminAccessStatus: "none",
  canAccessPanel: false,
  canManageRoles: false,
  canManageProducts: false,
  canViewAnalytics: false,
  canViewAuditLogs: false,
  viewableRoles: [],
  assignableRoles: [],
};

function derivePermissionsFromProfile(profile) {
  if (!profile) return FALLBACK_PERMISSIONS;

  const email = String(profile.email || "").trim().toLowerCase();
  if (PERMANENT_SUPER_ADMIN_EMAILS.has(email)) {
    return {
      role: "super_admin",
      level: 5,
      label: "Super Admin",
      isSuperAdmin: true,
      sadminAccessStatus: "approved",
      canAccessPanel: true,
      canManageRoles: true,
      canManageProducts: true,
      canViewAnalytics: true,
      canViewAuditLogs: true,
      viewableRoles: [
        "customer",
        "employee",
        "staff",
        "manager",
        "sub_admin",
        "super_admin",
      ],
      assignableRoles: [
        "sub_admin",
        "manager",
        "staff",
        "employee",
        "customer",
      ],
    };
  }

  if (profile.permissions) {
    return profile.permissions;
  }

  const rawRole = String(profile.role || "customer").toLowerCase();
  const status = profile.sadminAccessStatus || "none";
  const blockedByStatus = status === "pending" || status === "rejected";

  if (rawRole === "super_admin" || rawRole === "superadmin") {
    return {
      role: "super_admin",
      level: 5,
      label: "Super Admin",
      isSuperAdmin: true,
      sadminAccessStatus: "approved",
      canAccessPanel: true,
      canManageRoles: true,
      canManageProducts: true,
      canViewAnalytics: true,
      canViewAuditLogs: true,
      viewableRoles: [
        "customer",
        "employee",
        "staff",
        "manager",
        "sub_admin",
        "super_admin",
      ],
      assignableRoles: [
        "sub_admin",
        "manager",
        "staff",
        "employee",
        "customer",
      ],
    };
  }

  if (rawRole === "sub_admin" || rawRole === "admin") {
    return {
      role: "sub_admin",
      level: 4,
      label: "Sub Admin",
      isSuperAdmin: false,
      sadminAccessStatus: status,
      canAccessPanel: !blockedByStatus,
      canManageRoles: !blockedByStatus,
      canManageProducts: !blockedByStatus,
      canViewAnalytics: !blockedByStatus,
      canViewAuditLogs: !blockedByStatus,
      viewableRoles: ["customer", "employee", "staff", "manager"],
      assignableRoles: ["manager", "staff", "employee", "customer"],
    };
  }

  if (rawRole === "manager") {
    return {
      ...FALLBACK_PERMISSIONS,
      role: "manager",
      level: 3,
      label: "Manager",
      sadminAccessStatus: status,
      canAccessPanel: !blockedByStatus,
      viewableRoles: ["customer", "employee", "staff"],
    };
  }

  if (rawRole === "staff") {
    return {
      ...FALLBACK_PERMISSIONS,
      role: "staff",
      level: 2,
      label: "Staff",
      sadminAccessStatus: status,
      canAccessPanel: !blockedByStatus,
      viewableRoles: ["customer", "employee"],
    };
  }

  if (rawRole === "employee") {
    return {
      ...FALLBACK_PERMISSIONS,
      role: "employee",
      level: 1,
      label: "Employee",
      sadminAccessStatus: status,
      canAccessPanel: !blockedByStatus,
      viewableRoles: ["customer"],
    };
  }

  return {
    ...FALLBACK_PERMISSIONS,
    sadminAccessStatus: status,
  };
}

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

      let nextProfile = meRes.data || null;
      const adminExists = Boolean(bootstrapRes.data?.hasAdmin);
      setHasAdmin(adminExists);

      // Automatically place brand-new non-approved users into the Pending Approval queue
      if (nextProfile && adminExists) {
        const derived = derivePermissionsFromProfile(nextProfile);
        const status =
          nextProfile.sadminAccessStatus || derived.sadminAccessStatus || "none";
        if (!derived.canAccessPanel && status === "none") {
          try {
            const reqRes = await adminApi.requestAccess();
            if (reqRes?.data) {
              nextProfile = reqRes.data;
            }
          } catch {
            // Keep loaded profile if access-request endpoint isn't live yet
          }
        }
      }

      setProfile(nextProfile);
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

  const requestAccess = async () => {
    setAuthError("");
    const res = await adminApi.requestAccess();
    setProfile(res.data || null);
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

  const permissions = derivePermissionsFromProfile(profile);
  const role = permissions.role || profile?.role || "customer";
  const canAccessPanel = Boolean(permissions.canAccessPanel);
  const sadminAccessStatus =
    profile?.sadminAccessStatus || permissions.sadminAccessStatus || "none";

  return (
    <AuthContext.Provider
      value={{
        firebaseUser,
        profile,
        role,
        permissions,
        sadminAccessStatus,
        isSuperAdmin: Boolean(permissions.isSuperAdmin),
        canAccessPanel,
        isAdmin: canAccessPanel,
        canManageRoles: Boolean(permissions.canManageRoles),
        canManageProducts: Boolean(permissions.canManageProducts),
        canViewAnalytics: Boolean(permissions.canViewAnalytics),
        canViewAuditLogs: Boolean(permissions.canViewAuditLogs),
        viewableRoles: permissions.viewableRoles || [],
        assignableRoles: permissions.assignableRoles || [],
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
        requestAccess,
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
