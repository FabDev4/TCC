                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";

export type JobTag = {
  _id: string;
  tag: string;
  price: number;
};

export type User = {
  id: string;
  name: string;
  email: string;
  avatar?: string;
  tipo?: "trabalhador" | "empresa";
  perfilPublico?: boolean;
  bio?: string;
  contato?: string;
  jobTags?: JobTag[];
  area?: string;
  localidade?: string;
  disponibilidade?: "disponivel" | "ocupado";
};

type AuthContextValue = {
  logado: boolean;
  user: User | null;
  token: string | null;
  login: (token: string, user: User) => void;
  logout: () => void;
  updateUser: (user: User) => void;
};

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

const AUTH_KEY = "bicando_bicos_auth";
const TOKEN_KEY = "bicando_bicos_token";
const USER_KEY = "bicando_bicos_user";

function readStoredAuth(): boolean {
  try {
    return localStorage.getItem(AUTH_KEY) === "1";
  } catch {
    return false;
  }
}

function readStoredToken(): string | null {
  try {
    return localStorage.getItem(TOKEN_KEY);
  } catch {
    return null;
  }
}

function readStoredUser(): User | null {
  try {
    const raw = localStorage.getItem(USER_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [logado, setLogado] = useState<boolean>(() => readStoredAuth());
  const [token, setToken] = useState<string | null>(() => readStoredToken());
  const [user, setUser] = useState<User | null>(() => readStoredUser());

  useEffect(() => {
    // Mantém consistência se o localStorage mudar em outra aba.
    const onStorage = (e: StorageEvent) => {
      if (e.key === AUTH_KEY) setLogado(e.newValue === "1");
      if (e.key === TOKEN_KEY) setToken(e.newValue);
      if (e.key === USER_KEY) {
        try {
          setUser(e.newValue ? JSON.parse(e.newValue) : null);
        } catch {
          setUser(null);
        }
      }
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  const login = useCallback((newToken: string, newUser: User) => {
    setLogado(true);
    setToken(newToken);
    setUser(newUser);
    try {
      localStorage.setItem(AUTH_KEY, "1");
      localStorage.setItem(TOKEN_KEY, newToken);
      localStorage.setItem(USER_KEY, JSON.stringify(newUser));
    } catch {
      // ignora
    }
  }, []);

  const logout = useCallback(() => {
    setLogado(false);
    setToken(null);
    setUser(null);
    try {
      localStorage.setItem(AUTH_KEY, "0");
      localStorage.removeItem(TOKEN_KEY);
      localStorage.removeItem(USER_KEY);
    } catch {
      // ignora
    }
  }, []);

  const updateUser = useCallback((newUser: User) => {
    setUser(newUser);
    try {
      localStorage.setItem(USER_KEY, JSON.stringify(newUser));
    } catch {
      // ignora
    }
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({ logado, user, token, login, logout, updateUser }),
    [logado, user, token, login, logout, updateUser]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth deve ser usado dentro de AuthProvider");
  return ctx;
}
