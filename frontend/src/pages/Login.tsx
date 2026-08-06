import { useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { motion } from "framer-motion";
import { Briefcase, Mail, Lock, User, ArrowLeft, Wrench, Building2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "@/components/ui/sonner";
import { useAuth } from "@/auth/AuthContext";

const API_URL = "/auth";

const Login = () => {
  const [isLogin, setIsLogin] = useState(true);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [tipo, setTipo] = useState<"trabalhador" | "empresa">("trabalhador");
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const resetForm = () => {
    setName("");
    setEmail("");
    setPassword("");
    setConfirmPassword("");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (loading) return;

    // Validação simples (cadastro)
    if (!isLogin) {
      if (!name.trim()) {
        toast.error("Informe seu nome");
        return;
      }
      if (password !== confirmPassword) {
        toast.error("As senhas não coincidem");
        return;
      }
    }

    if (!email.trim() || !password) {
      toast.error("Informe e-mail e senha");
      return;
    }

    setLoading(true);

    try {
      const endpoint = isLogin ? `${API_URL}/` : `${API_URL}/cadastro`;
      const body = isLogin
        ? { email, password }
        : { name, email, password, tipo };

      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });

      const data = await res.json();

      if (!res.ok) {
        const mensagem = data.errors ? data.errors.join(", ") : data.message;
        toast.error(mensagem || "Erro inesperado");
        return;
      }

      if (isLogin) {
        // Login: guarda token e dados do usuário
        login(data.token, data.user);
        toast.success("Login realizado com sucesso!");
        // Redireciona para a página que o usuário tentou acessar (se houver)
        const from = (location.state as { from?: string } | null)?.from;
        navigate(from || "/user");
      } else {
        // Cadastro: muda para a aba de login
        toast.success("Conta criada! Faça login para continuar.");
        resetForm();
        setIsLogin(true);
      }
    } catch (err) {
      console.error(err);
      toast.error("Não foi possível conectar ao servidor");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-hero-gradient flex items-center justify-center p-4 relative overflow-hidden">
      <div className="absolute inset-0 opacity-10">
        <div className="absolute top-1/4 right-1/4 w-[400px] h-[400px] rounded-full bg-emerald blur-[120px]" />
        <div className="absolute bottom-1/4 left-1/4 w-[300px] h-[300px] rounded-full bg-emerald blur-[100px]" />
      </div>

      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.4 }}
        className="w-full max-w-md relative z-10"
      >
        <Link
          to="/"
          className="inline-flex items-center gap-2 text-primary-foreground/60 hover:text-emerald-glow transition-colors mb-8"
        >
          <ArrowLeft className="w-4 h-4" /> Voltar
        </Link>

        <div className="bg-card rounded-2xl p-8 shadow-xl border border-border">
          <div className="flex items-center gap-2 justify-center mb-8">
            <div className="w-10 h-10 rounded-lg bg-emerald flex items-center justify-center">
              <Briefcase className="w-5 h-5 text-primary-foreground" />
            </div>
            <span className="font-display text-2xl font-bold text-foreground">
              Bicando <span className="text-emerald">Bicos</span>
            </span>
          </div>

          {/* Tabs */}
          <div className="flex bg-muted rounded-lg p-1 mb-6">
            <button
              onClick={() => setIsLogin(true)}
              className={`flex-1 py-2 rounded-md text-sm font-medium transition-all ${
                isLogin
                  ? "bg-emerald text-primary-foreground shadow-sm"
                  : "text-muted-foreground"
              }`}
            >
              Entrar
            </button>
            <button
              onClick={() => setIsLogin(false)}
              className={`flex-1 py-2 rounded-md text-sm font-medium transition-all ${
                !isLogin
                  ? "bg-emerald text-primary-foreground shadow-sm"
                  : "text-muted-foreground"
              }`}
            >
              Cadastrar
            </button>
          </div>

          <form className="space-y-4" onSubmit={handleSubmit}>
            {!isLogin && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
              >
                <div className="relative">
                  <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <Input
                    placeholder="Nome completo"
                    className="pl-10"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                  />
                </div>

                <div className="mt-4">
                  <p className="text-sm font-medium text-foreground mb-2">
                    Sou um(a):
                  </p>
                  <div className="grid grid-cols-2 gap-3">
                    <button
                      type="button"
                      onClick={() => setTipo("trabalhador")}
                      className={`flex flex-col items-center gap-2 p-4 rounded-xl border-2 transition-all ${
                        tipo === "trabalhador"
                          ? "border-emerald bg-emerald/10 text-emerald shadow-sm"
                          : "border-border bg-background text-muted-foreground hover:border-emerald/40"
                      }`}
                    >
                      <Wrench className="w-6 h-6" />
                      <span className="text-sm font-medium">Trabalhador</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setTipo("empresa")}
                      className={`flex flex-col items-center gap-2 p-4 rounded-xl border-2 transition-all ${
                        tipo === "empresa"
                          ? "border-emerald bg-emerald/10 text-emerald shadow-sm"
                          : "border-border bg-background text-muted-foreground hover:border-emerald/40"
                      }`}
                    >
                      <Building2 className="w-6 h-6" />
                      <span className="text-sm font-medium">Empresa/Cliente</span>
                    </button>
                  </div>
                </div>
              </motion.div>
            )}

            <div className="relative">
              <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                type="email"
                placeholder="E-mail"
                className="pl-10"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>

            <div className="relative">
              <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                type="password"
                placeholder="Senha"
                className="pl-10"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>

            {!isLogin && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
              >
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <Input
                    type="password"
                    placeholder="Confirmar senha"
                    className="pl-10"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                  />
                </div>
              </motion.div>
            )}

            <Button
              variant="hero"
              className="w-full"
              size="lg"
              type="submit"
              disabled={loading}
            >
              {loading
                ? "Aguarde..."
                : isLogin
                ? "Entrar"
                : "Criar Conta"}
            </Button>
          </form>

          {isLogin && (
            <p className="text-center text-sm text-muted-foreground mt-4">
              Esqueceu a senha?{" "}
              <Link to="/recuperar" className="text-emerald hover:underline">
                Recuperar
              </Link>
            </p>
          )}
        </div>
      </motion.div>
    </div>
  );
};

export default Login;
