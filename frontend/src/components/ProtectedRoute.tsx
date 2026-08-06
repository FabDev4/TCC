import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "@/auth/AuthContext";

// Componente que protege rotas: redireciona para /login quem não estiver autenticado.
const ProtectedRoute = ({ children }: { children: React.ReactNode }) => {
  const { logado } = useAuth();
  const location = useLocation();

  if (!logado) {
    // Salva a página que o usuário tentou acessar para redirecioná-lo de volta após o login
    return <Navigate to="/login" state={{ from: location.pathname }} replace />;
  }

  return <>{children}</>;
};

export default ProtectedRoute;
