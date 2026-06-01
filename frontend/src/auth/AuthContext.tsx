import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";

type AuthContextValue = {
  logado: boolean;
  // Em um futuro com back-end, isso pode virar user completo.
  loginSimples: () => void;
  logout: () => void;
};

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

const AUTH_KEY = "bicando_bicos_auth";

function readStoredAuth(): boolean {
  try {
    return localStorage.getItem(AUTH_KEY) === "1";
  } catch {
    return false;
  }
}

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [logado, setLogado] = useState<boolean>(() => readStoredAuth());

  useEffect(() => {
    // Mantém consistência se o localStorage mudar em outra aba.
    const onStorage = (e: StorageEvent) => {
      if (e.key === AUTH_KEY) setLogado(e.newValue === "1");
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  const loginSimples = useCallback(() => {
    setLogado(true);
    try {
      localStorage.setItem(AUTH_KEY, "1");
    } catch {
      // ignora
    }
  }, []);

  const logout = useCallback(() => {
    setLogado(false);
    try {
      localStorage.setItem(AUTH_KEY, "0");
    } catch {
      // ignora
    }
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({ logado, loginSimples, logout }),
    [logado, loginSimples, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth deve ser usado dentro de AuthProvider");
  return ctx;
}

