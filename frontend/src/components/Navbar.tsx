import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { Menu, X, Briefcase, Bell } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { useAuth } from "@/auth/AuthContext";
import type { Notificacao } from "@/lib/notificacoes";

// Intervalo do polling de notificações — não há WebSocket no projeto, então a Navbar
// só descobre notificações novas verificando o servidor de tempos em tempos.
const INTERVALO_POLL_NOTIFICACOES_MS = 30000;

const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const location = useLocation();
  const { logado, user, token } = useAuth();
  const [naoLidas, setNaoLidas] = useState(0);

  useEffect(() => {
    if (!logado || !token) {
      setNaoLidas(0);
      return;
    }

    let ativo = true;
    const buscarNaoLidas = async () => {
      try {
        const res = await fetch("/notificacoes", {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (!res.ok) return;
        const data: Notificacao[] = await res.json();
        if (ativo) setNaoLidas(data.filter((n) => !n.lida).length);
      } catch {
        // silencioso: notificação é um extra, não deve gerar erro visível na navegação
      }
    };

    buscarNaoLidas();
    const intervalo = setInterval(buscarNaoLidas, INTERVALO_POLL_NOTIFICACOES_MS);
    return () => {
      ativo = false;
      clearInterval(intervalo);
    };
  }, [logado, token]);

  // Links dinâmicos: quando logado, remove "Início" e coloca "Sobre Nós" primeiro
  const navLinks = logado
    ? [
        { to: "/sobre", label: "Sobre Nós" },
        { to: "/vagas", label: "Bicos" },
        { to: "/trabalhadores", label: "Trabalhadores" },
      ]
    : [
        { to: "/", label: "Início" },
        { to: "/vagas", label: "Bicos" },
        { to: "/sobre", label: "Sobre Nós" },
      ];

  const firstName = user?.name ? user.name.split(" ")[0] : "";
  const initials = user?.name
    ? user.name
        .split(" ")
        .map((p) => p[0])
        .filter(Boolean)
        .slice(0, 2)
        .join("")
        .toUpperCase()
    : "BB";

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-navy/95 backdrop-blur-md border-b border-emerald/10">
      <div className="container mx-auto flex items-center justify-between h-16 px-4">
        <Link to={logado ? "/user" : "/"} className="flex items-center gap-2 group">
          <div className="w-9 h-9 rounded-lg bg-emerald flex items-center justify-center group-hover:shadow-glow transition-shadow">
            <Briefcase className="w-5 h-5 text-primary-foreground" />
          </div>
          <span className="font-display text-xl font-bold text-primary-foreground">
            Bicando <span className="text-emerald-glow">Bicos</span>
          </span>
        </Link>

        {/* Desktop */}
        <div className="hidden md:flex items-center gap-8">
          {navLinks.map((link) => (
            <Link
              key={link.to}
              to={link.to}
              className={`font-medium transition-colors hover:text-emerald-glow ${
                location.pathname === link.to
                  ? "text-emerald-glow"
                  : "text-primary-foreground/70"
              }`}
            >
              {link.label}
            </Link>
          ))}

          {logado && user ? (
            <div className="flex items-center gap-4">
              <Link to="/user" className="relative text-primary-foreground/80 hover:text-emerald-glow transition-colors" title="Notificações">
                <Bell className="w-5 h-5" />
                {naoLidas > 0 && (
                  <span className="absolute -top-1.5 -right-1.5 min-w-[18px] h-[18px] px-1 rounded-full bg-destructive text-white text-[10px] font-bold flex items-center justify-center">
                    {naoLidas > 9 ? "9+" : naoLidas}
                  </span>
                )}
              </Link>
              <Link to="/user" className="flex items-center gap-2 group">
                <Avatar className="w-9 h-9 ring-2 ring-emerald/40 group-hover:ring-emerald/70 transition-all">
                  <AvatarImage src={user.avatar || undefined} alt={user.name} />
                  <AvatarFallback className="bg-emerald text-primary-foreground text-xs font-bold">
                    {initials}
                  </AvatarFallback>
                </Avatar>
                <span className="font-medium text-primary-foreground group-hover:text-emerald-glow transition-colors">
                  {firstName}
                </span>
              </Link>
            </div>
          ) : (
            <Link to="/login">
              <Button variant="hero" size="sm">Entrar</Button>
            </Link>
          )}
        </div>

        {/* Mobile toggle */}
        <button
          className="md:hidden text-primary-foreground"
          onClick={() => setIsOpen(!isOpen)}
        >
          {isOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </div>

      {/* Mobile menu */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="md:hidden bg-navy border-b border-emerald/10 overflow-hidden"
          >
            <div className="flex flex-col gap-4 p-4">
              {logado && user && (
                <Link
                  to="/user"
                  onClick={() => setIsOpen(false)}
                  className="flex items-center gap-3 py-2"
                >
                  <Avatar className="w-10 h-10 ring-2 ring-emerald/40">
                    <AvatarImage src={user.avatar || undefined} alt={user.name} />
                    <AvatarFallback className="bg-emerald text-primary-foreground text-xs font-bold">
                      {initials}
                    </AvatarFallback>
                  </Avatar>
                  <span className="font-medium text-primary-foreground flex-1">
                    {user.name}
                  </span>
                  {naoLidas > 0 && (
                    <span className="min-w-[20px] h-5 px-1.5 rounded-full bg-destructive text-white text-xs font-bold flex items-center justify-center gap-1">
                      <Bell className="w-3 h-3" /> {naoLidas > 9 ? "9+" : naoLidas}
                    </span>
                  )}
                </Link>
              )}
              {navLinks.map((link) => (
                <Link
                  key={link.to}
                  to={link.to}
                  onClick={() => setIsOpen(false)}
                  className={`font-medium py-2 transition-colors ${
                    location.pathname === link.to
                      ? "text-emerald-glow"
                      : "text-primary-foreground/70"
                  }`}
                >
                  {link.label}
                </Link>
              ))}
              {!logado && (
                <Link to="/login" onClick={() => setIsOpen(false)}>
                  <Button variant="hero" className="w-full">Entrar</Button>
                </Link>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
};

export default Navbar;
