import { useState, useEffect, useRef } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { Briefcase, Clock, Users, LogOut, Mail, Star, Shield, User as UserIcon, Pencil, X, Camera, Eye, EyeOff, Wrench, Building2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { toast } from "@/components/ui/sonner";
import { Switch } from "@/components/ui/switch";
import Navbar from "@/components/Navbar";
import { useAuth } from "@/auth/AuthContext";

const User = () => {
  const { user, logado, logout, token, updateUser } = useAuth();
  const navigate = useNavigate();

  // Estado do formulário de edição
  const [editando, setEditando] = useState(false);
  const [name, setName] = useState(user?.name || "");
  const [email, setEmail] = useState(user?.email || "");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [saving, setSaving] = useState(false);
const [perfilPublico, setPerfilPublico] = useState(user?.perfilPublico ?? true);
  const [salvandoVisibilidade, setSalvandoVisibilidade] = useState(false);

// Busca os dados reais do usuário no banco para sincronizar visibilidade e avatar
  // (usa um ref para evitar loop infinito quando updateUser atualiza o contexto)
  const usuarioCorrente = useRef(user);
  usuarioCorrente.current = user;

  useEffect(() => {
    if (!logado || !token) return;

    let ativo = true;

    const carregarDados = async () => {
      try {
        const res = await fetch("/auth/me", {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (!res.ok) return;
        const data = await res.json();
        if (!ativo || !data) return;

        const atual = usuarioCorrente.current;
        setPerfilPublico(typeof data.perfilPublico === "boolean" ? data.perfilPublico : true);
        updateUser({
          id: data._id || atual?.id || "",
          name: data.name || atual?.name || "",
          email: data.email || atual?.email || "",
          avatar: data.avatar || atual?.avatar || "",
          tipo: data.tipo || atual?.tipo || "trabalhador",
          perfilPublico:
            typeof data.perfilPublico === "boolean" ? data.perfilPublico : atual?.perfilPublico ?? true,
        });
      } catch (err) {
        console.error("Erro ao buscar dados do usuário:", err);
      }
    };

    carregarDados();

    return () => {
      ativo = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [logado, token, updateUser]);

  // Se não estiver logado, mostra prompt para entrar
  if (!logado || !user) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="container mx-auto px-4 pt-32 pb-20 flex flex-col items-center justify-center text-center">
          <div className="w-20 h-20 rounded-full bg-emerald/10 flex items-center justify-center mb-6">
            <Users className="w-10 h-10 text-emerald" />
          </div>
          <h1 className="font-display text-3xl font-bold text-foreground mb-4">
            Você precisa entrar na sua conta
          </h1>
          <p className="text-muted-foreground mb-8 max-w-md">
            Faça login para acessar a sua área de usuário e gerenciar seus bicos.
          </p>
          <Link to="/login">
            <Button variant="hero" size="lg">
              Entrar Agora
            </Button>
          </Link>
        </div>
      </div>
    );
  }

const handleLogout = () => {
    logout();
    navigate("/");
  };

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const formData = new FormData();
    formData.append("avatar", file);

    try {
      const res = await fetch(`/auth/upload/${user.id}`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
        },
        body: formData,
      });

      const data = await res.json();
      if (!res.ok) {
        toast.error(data.message || "Erro ao enviar a foto");
        return;
      }

      // Atualiza o usuário no contexto e no localStorage
      updateUser({ ...user, avatar: data.user.avatar });
      toast.success("Foto de perfil atualizada com sucesso!");
} catch (err) {
      console.error(err);
      toast.error("Não foi possível conectar ao servidor");
    } finally {
      // Limpa o input para permitir selecionar o mesmo arquivo novamente
      e.target.value = "";
    }
  };

  const handleToggleVisibilidade = async (checked: boolean) => {
    setSalvandoVisibilidade(true);
    setPerfilPublico(checked);
    try {
      const res = await fetch(`/auth/update/${user.id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ perfilPublico: checked }),
      });

      const data = await res.json();
      if (!res.ok) {
        toast.error(data.message || "Erro ao atualizar visibilidade");
        setPerfilPublico(!checked);
        return;
      }

      updateUser({ ...user, perfilPublico: checked });
      toast.success(
        checked
          ? "Seu perfil agora está visível na página de Trabalhadores!"
          : "Seu perfil foi ocultado da página de Trabalhadores."
      );
    } catch (err) {
      console.error(err);
      toast.error("Não foi possível conectar ao servidor");
      setPerfilPublico(!checked);
    } finally {
      setSalvandoVisibilidade(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (saving) return;

    if (!name.trim()) {
      toast.error("O nome não pode estar vazio");
      return;
    }
    if (!email.trim()) {
      toast.error("O e-mail não pode estar vazio");
      return;
    }
    if (password && password !== confirmPassword) {
      toast.error("As senhas não coincidem");
      return;
    }

    setSaving(true);
    try {
      const body: { name: string; email: string; password?: string } = {
        name: name.trim(),
        email: email.trim(),
      };
      if (password) body.password = password;

      const res = await fetch(`/auth/update/${user.id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(body),
      });

      const data = await res.json();
      if (!res.ok) {
        toast.error(data.message || "Erro ao atualizar perfil");
        return;
      }

      // Atualiza o usuário no contexto e no localStorage
      updateUser({ id: user.id, name: name.trim(), email: email.trim() });
      toast.success("Perfil atualizado com sucesso!");
      setPassword("");
      setConfirmPassword("");
      setEditando(false);
    } catch (err) {
      console.error(err);
      toast.error("Não foi possível conectar ao servidor");
    } finally {
      setSaving(false);
    }
  };

  // Iniciais do nome para o avatar quando não houver foto
  const initials = user.name
    .split(" ")
    .map((p) => p[0])
    .filter(Boolean)
    .slice(0, 2)
    .join("")
    .toUpperCase();

  const stats = [
    { icon: Briefcase, value: "0", label: "Bicos Realizados" },
    { icon: Star, value: "0.0", label: "Avaliação" },
    { icon: Clock, value: "0", label: "Horas Trabalhadas" },
  ];

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      {/* Cabeçalho do perfil */}
      <section className="relative bg-hero-gradient overflow-hidden pt-24 pb-16">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-0 right-1/4 w-[400px] h-[400px] rounded-full bg-emerald blur-[120px]" />
        </div>

        <div className="container mx-auto px-4 relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="flex flex-col md:flex-row items-center gap-6"
          >
<div className="relative">
              <Avatar className="w-24 h-24 ring-4 ring-emerald/30 shadow-glow">
                <AvatarImage src={user.avatar ? user.avatar : undefined} alt={user.name} />
                <AvatarFallback className="bg-emerald text-primary-foreground text-3xl font-display font-bold">
                  {initials || "BB"}
                </AvatarFallback>
              </Avatar>
              <label
                htmlFor="avatar-upload"
                className="absolute -bottom-2 -right-2 w-9 h-9 rounded-full bg-emerald border-2 border-background flex items-center justify-center cursor-pointer hover:bg-emerald-light transition-colors shadow-glow"
                title="Alterar foto de perfil"
              >
                <Camera className="w-4 h-4 text-primary-foreground" />
                <input
                  id="avatar-upload"
                  type="file"
                  accept="image/jpeg,image/png,image/gif,image/webp"
                  className="hidden"
                  onChange={handleAvatarUpload}
                />
              </label>
            </div>

            <div className="text-center md:text-left">
              <h1 className="font-display text-3xl md:text-4xl font-bold text-primary-foreground">
                Olá, {user.name.split(" ")[0]}! 👋
              </h1>
              <div className="flex items-center justify-center md:justify-start gap-2 mt-2 text-primary-foreground/70">
                <Mail className="w-4 h-4" />
                <span className="text-sm">{user.email}</span>
              </div>
              <div className="inline-flex items-center gap-1.5 mt-3 px-3 py-1 rounded-full bg-emerald/20 text-emerald-glow text-sm font-medium border border-emerald/30">
                <Shield className="w-4 h-4" /> Perfil verificado
              </div>
            </div>

            <div className="md:ml-auto flex gap-3">
              <Button
                variant="heroOutline"
                onClick={() => setEditando(!editando)}
                className="gap-2"
              >
                {editando ? (
                  <>
                    <X className="w-4 h-4" /> Cancelar
                  </>
                ) : (
                  <>
                    <Pencil className="w-4 h-4" /> Editar Perfil
                  </>
                )}
              </Button>
              <Button variant="hero" onClick={handleLogout} className="gap-2">
                <LogOut className="w-4 h-4" /> Sair
              </Button>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Conteúdo */}
      <section className="py-12 bg-background">
        <div className="container mx-auto px-4">
{/* Visibilidade do perfil */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            className="rounded-2xl bg-card border border-border p-6 mb-8 max-w-2xl mx-auto shadow-sm"
          >
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-lg bg-emerald/10 flex items-center justify-center shrink-0">
                  {perfilPublico ? (
                    <Eye className="w-5 h-5 text-emerald" />
                  ) : (
                    <EyeOff className="w-5 h-5 text-muted-foreground" />
                  )}
                </div>
                <div>
                  <h3 className="font-display text-lg font-semibold text-foreground">
                    Perfil visível na página de Trabalhadores
                  </h3>
                  <p className="text-sm text-muted-foreground mt-1">
                    {perfilPublico
                      ? "Seu perfil aparece publicamente para quem busca trabalhadores."
                      : "Seu perfil está oculto e não aparece na página de trabalhadores."}
                  </p>
                </div>
              </div>
              <Switch
                checked={perfilPublico}
                onCheckedChange={handleToggleVisibilidade}
                disabled={salvandoVisibilidade}
              />
            </div>
          </motion.div>

          {/* Formulário de edição */}
          {editando && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4 }}
              className="rounded-2xl bg-card border border-border p-8 mb-12 max-w-xl mx-auto shadow-lg"
            >
              <div className="flex items-center gap-2 mb-6">
                <div className="w-10 h-10 rounded-lg bg-emerald/10 flex items-center justify-center">
                  <UserIcon className="w-5 h-5 text-emerald" />
                </div>
                <h2 className="font-display text-xl font-bold text-foreground">
                  Editar Perfil
                </h2>
              </div>

              <form onSubmit={handleSave} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="name">Nome</Label>
                  <Input
                    id="name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Seu nome completo"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="email">E-mail</Label>
                  <Input
                    id="email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="seu@email.com"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="password">Nova senha (opcional)</Label>
                  <Input
                    id="password"
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Deixe em branco para manter"
                  />
                  <p className="text-xs text-muted-foreground">
                    Mínimo 8 caracteres, com letra maiúscula, minúscula e número.
                  </p>
                </div>

                {password && (
                  <div className="space-y-2">
                    <Label htmlFor="confirmPassword">Confirmar nova senha</Label>
                    <Input
                      id="confirmPassword"
                      type="password"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="Repita a nova senha"
                    />
                  </div>
                )}

                <Button variant="hero" className="w-full" size="lg" type="submit" disabled={saving}>
                  {saving ? "Salvando..." : "Salvar Alterações"}
                </Button>
              </form>
            </motion.div>
          )}

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12"
          >
            {stats.map((stat) => (
              <div
                key={stat.label}
                className="p-6 rounded-xl bg-card border border-border hover:border-emerald/40 transition-all duration-300 hover:shadow-lg text-center"
              >
                <div className="w-12 h-12 rounded-lg bg-emerald/10 flex items-center justify-center mb-4 mx-auto">
                  <stat.icon className="w-6 h-6 text-emerald" />
                </div>
                <p className="font-display text-3xl font-bold text-foreground">{stat.value}</p>
                <p className="text-muted-foreground text-sm mt-1">{stat.label}</p>
              </div>
            ))}
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.4 }}
            className="rounded-2xl bg-card border border-border p-8 text-center"
          >
            <h2 className="font-display text-2xl font-bold text-foreground mb-3">
              Bem-vindo(a), {user.name.split(" ")[0]}!
            </h2>
            <p className="text-muted-foreground max-w-xl mx-auto">
              Esta é a sua área de usuário. Em breve você poderá gerenciar seus bicos,
              ver suas avaliações e muito mais por aqui.
            </p>
          </motion.div>
        </div>
      </section>
    </div>
  );
};

export default User;
