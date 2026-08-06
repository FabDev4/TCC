import { useState, useEffect, useRef } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  Briefcase, Clock, Users, LogOut, Mail, Star, Shield, User as UserIcon,
  Pencil, X, Camera, Eye, EyeOff, Wrench, Building2, Plus, Trash2,
  MapPin, DollarSign, MessageSquare, Phone, ClipboardList, ChevronDown, ChevronUp,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { toast } from "@/components/ui/sonner";
import { Switch } from "@/components/ui/switch";
import Navbar from "@/components/Navbar";
import { useAuth } from "@/auth/AuthContext";

type Trabalho = {
  _id: string;
  titulo: string;
  descricao: string;
  requisitos?: string;
  categoria?: string;
  local?: string;
  valor?: string;
  urgente?: boolean;
  dataHora?: string;
  status?: string;
  candidatos?: Array<{ _id: string; name: string; avatar?: string; contato?: string; bio?: string }>;
  createdAt?: string;
};

const categorias = [
  "Construção", "Eventos", "Montagem", "Limpeza", "Elétrica", "Animais", "Informática", "Outros",
];

const User = () => {
  const { user, logado, logout, token, updateUser } = useAuth();
  const navigate = useNavigate();

  const [editando, setEditando] = useState(false);
  const [name, setName] = useState(user?.name || "");
  const [email, setEmail] = useState(user?.email || "");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [saving, setSaving] = useState(false);
  const [perfilPublico, setPerfilPublico] = useState(user?.perfilPublico ?? true);
  const [salvandoVisibilidade, setSalvandoVisibilidade] = useState(false);

  // Bio e contato
  const [bio, setBio] = useState(user?.bio || "");
  const [contato, setContato] = useState(user?.contato || "");
  const [salvandoBio, setSalvandoBio] = useState(false);

  // Trabalhos
  const [trabalhos, setTrabalhos] = useState<Trabalho[]>([]);
  const [carregandoTrabalhos, setCarregandoTrabalhos] = useState(false);
  const [mostrarCriar, setMostrarCriar] = useState(false);
  const [criando, setCriando] = useState(false);
  const [expanded, setExpanded] = useState<string | null>(null);

  // Formulário de novo trabalho
  const [form, setForm] = useState({
    titulo: "",
    descricao: "",
    requisitos: "",
    categoria: "Outros",
    local: "",
    valor: "",
    urgente: false,
    dataHora: "",
  });

  const usuarioCorrente = useRef(user);
  usuarioCorrente.current = user;

  const ehEmpresa = (user?.tipo ?? "trabalhador") !== "trabalhador";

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
        updateUser({
          id: data._id || atual?.id || "",
          name: data.name || atual?.name || "",
          email: data.email || atual?.email || "",
          avatar: data.avatar || atual?.avatar || "",
          tipo: data.tipo || atual?.tipo || "trabalhador",
          perfilPublico: typeof data.perfilPublico === "boolean" ? data.perfilPublico : atual?.perfilPublico ?? true,
          bio: data.bio || atual?.bio || "",
          contato: data.contato || atual?.contato || "",
        });
        setBio(data.bio || "");
        setContato(data.contato || "");
      } catch (err) {
        console.error("Erro ao buscar dados do usuário:", err);
      }
    };

    carregarDados();
    return () => { ativo = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [logado, token, updateUser]);

  // Carrega os trabalhos do usuário (empresa)
  useEffect(() => {
    if (!logado || !token || !ehEmpresa) return;
    const carregarTrabalhos = async () => {
      setCarregandoTrabalhos(true);
      try {
        const res = await fetch("/trabalhos/meus", {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (!res.ok) return;
        const data = await res.json();
        setTrabalhos(Array.isArray(data) ? data : []);
      } catch (err) {
        console.error("Erro ao carregar trabalhos:", err);
      } finally {
        setCarregandoTrabalhos(false);
      }
    };
    carregarTrabalhos();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [logado, token, ehEmpresa]);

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
            <Button variant="hero" size="lg">Entrar Agora</Button>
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
        headers: { Authorization: `Bearer ${token}` },
        body: formData,
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.message || "Erro ao enviar a foto");
        return;
      }
      updateUser({ ...user, avatar: data.user.avatar });
      toast.success("Foto de perfil atualizada com sucesso!");
    } catch (err) {
      console.error(err);
      toast.error("Não foi possível conectar ao servidor");
    } finally {
      e.target.value = "";
    }
  };

  const handleToggleVisibilidade = async (checked: boolean) => {
    setSalvandoVisibilidade(true);
    setPerfilPublico(checked);
    try {
      const res = await fetch(`/auth/update/${user.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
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
    if (!name.trim()) { toast.error("O nome não pode estar vazio"); return; }
    if (!email.trim()) { toast.error("O e-mail não pode estar vazio"); return; }
    if (password && password !== confirmPassword) { toast.error("As senhas não coincidem"); return; }

    setSaving(true);
    try {
      const body: { name: string; email: string; password?: string } = {
        name: name.trim(),
        email: email.trim(),
      };
      if (password) body.password = password;

      const res = await fetch(`/auth/update/${user.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify(body),
      });
      const data = await res.json();
      if (!res.ok) { toast.error(data.message || "Erro ao atualizar perfil"); return; }

      updateUser({ id: user.id, name: name.trim(), email: email.trim(), tipo: user.tipo, perfilPublico: user.perfilPublico, bio: user.bio, contato: user.contato });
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

  const handleSaveBio = async (e: React.FormEvent) => {
    e.preventDefault();
    if (salvandoBio) return;
    setSalvandoBio(true);
    try {
      const res = await fetch(`/auth/update/${user.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ bio: bio.trim(), contato: contato.trim() }),
      });
      const data = await res.json();
      if (!res.ok) { toast.error(data.message || "Erro ao salvar bio"); return; }
      updateUser({ ...user, bio: bio.trim(), contato: contato.trim() });
      toast.success("Bio e contato atualizados com sucesso!");
    } catch (err) {
      console.error(err);
      toast.error("Não foi possível conectar ao servidor");
    } finally {
      setSalvandoBio(false);
    }
  };

  const handleCriarTrabalho = async (e: React.FormEvent) => {
    e.preventDefault();
    if (criando) return;
    if (!form.titulo.trim()) { toast.error("Informe um título para o trabalho"); return; }
    if (!form.descricao.trim()) { toast.error("Informe uma descrição para o trabalho"); return; }

    setCriando(true);
    try {
      const res = await fetch("/trabalhos", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) { toast.error(data.message || "Erro ao criar trabalho"); return; }

      toast.success("Trabalho criado com sucesso!");
      setForm({ titulo: "", descricao: "", requisitos: "", categoria: "Outros", local: "", valor: "", urgente: false, dataHora: "" });
      setMostrarCriar(false);
      // recarrega a lista
      const res2 = await fetch("/trabalhos/meus", {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res2.ok) {
        const lista = await res2.json();
        setTrabalhos(Array.isArray(lista) ? lista : []);
      }
    } catch (err) {
      console.error(err);
      toast.error("Não foi possível conectar ao servidor");
    } finally {
      setCriando(false);
    }
  };

  const handleDeletarTrabalho = async (id: string) => {
    try {
      const res = await fetch(`/trabalhos/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (!res.ok) { toast.error(data.message || "Erro ao deletar trabalho"); return; }
      setTrabalhos((prev) => prev.filter((t) => t._id !== id));
      toast.success("Trabalho removido com sucesso!");
    } catch (err) {
      console.error(err);
      toast.error("Não foi possível conectar ao servidor");
    }
  };

  const initials = user.name
    .split(" ")
    .map((p) => p[0])
    .filter(Boolean)
    .slice(0, 2)
    .join("")
    .toUpperCase();

  const stats = ehEmpresa
    ? [
        { icon: ClipboardList, value: String(trabalhos.length), label: "Trabalhos Publicados" },
        { icon: Users, value: String(trabalhos.reduce((acc, t) => acc + (t.candidatos?.length || 0), 0)), label: "Candidatos Recebidos" },
        { icon: Star, value: "0.0", label: "Avaliação" },
      ]
    : [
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
                {ehEmpresa ? <Building2 className="w-4 h-4" /> : <Wrench className="w-4 h-4" />}
                {ehEmpresa ? "Empresa / Cliente" : "Trabalhador"}
              </div>
            </div>

            <div className="md:ml-auto flex gap-3">
              <Button
                variant="heroOutline"
                onClick={() => setEditando(!editando)}
                className="gap-2"
              >
                {editando ? (<><X className="w-4 h-4" /> Cancelar</>) : (<><Pencil className="w-4 h-4" /> Editar Perfil</>)}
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
                  {perfilPublico ? <Eye className="w-5 h-5 text-emerald" /> : <EyeOff className="w-5 h-5 text-muted-foreground" />}
                </div>
                <div>
                  <h3 className="font-display text-lg font-semibold text-foreground">
                    {ehEmpresa ? "Visibilidade do perfil" : "Perfil visível na página de Trabalhadores"}
                  </h3>
                  <p className="text-sm text-muted-foreground mt-1">
                    {ehEmpresa
                      ? "Sua empresa não aparece na vitrine de trabalhadores. Este controle fica para fins de privacidade."
                      : perfilPublico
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
                <h2 className="font-display text-xl font-bold text-foreground">Editar Perfil</h2>
              </div>

              <form onSubmit={handleSave} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="name">Nome</Label>
                  <Input id="name" value={name} onChange={(e) => setName(e.target.value)} placeholder="Seu nome completo" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="email">E-mail</Label>
                  <Input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="seu@email.com" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="password">Nova senha (opcional)</Label>
                  <Input id="password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Deixe em branco para manter" />
                  <p className="text-xs text-muted-foreground">Mínimo 8 caracteres, com letra maiúscula, minúscula e número.</p>
                </div>
                {password && (
                  <div className="space-y-2">
                    <Label htmlFor="confirmPassword">Confirmar nova senha</Label>
                    <Input id="confirmPassword" type="password" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} placeholder="Repita a nova senha" />
                  </div>
                )}
                <Button variant="hero" className="w-full" size="lg" type="submit" disabled={saving}>
                  {saving ? "Salvando..." : "Salvar Alterações"}
                </Button>
              </form>
            </motion.div>
          )}

          {/* Bio + Contato */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            className="rounded-2xl bg-card border border-border p-8 mb-8 max-w-2xl mx-auto shadow-lg"
          >
            <div className="flex items-center gap-2 mb-6">
              <div className="w-10 h-10 rounded-lg bg-emerald/10 flex items-center justify-center">
                <MessageSquare className="w-5 h-5 text-emerald" />
              </div>
              <div>
                <h2 className="font-display text-xl font-bold text-foreground">Sobre mim</h2>
                <p className="text-sm text-muted-foreground">
                  Conte sobre você ou sua empresa e como prefere ser contatado.
                </p>
              </div>
            </div>

            <form onSubmit={handleSaveBio} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="bio">Bio</Label>
                <Textarea
                  id="bio"
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  placeholder={
                    ehEmpresa
                      ? "Descreva sua empresa, o tipo de serviço que costuma contratar, etc."
                      : "Descreva suas habilidades, experiências e o tipo de bico que faz."
                  }
                  rows={4}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="contato">Forma de contato preferida</Label>
                <div className="relative">
                  <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <Input
                    id="contato"
                    value={contato}
                    onChange={(e) => setContato(e.target.value)}
                    placeholder="Telefone/WhatsApp ou e-mail"
                    className="pl-10"
                  />
                </div>
                <p className="text-xs text-muted-foreground">
                  Esse contato é exibido no seu perfil público para quem quiser falar com você.
                </p>
              </div>
              <Button variant="hero" className="w-full" size="lg" type="submit" disabled={salvandoBio}>
                {salvandoBio ? "Salvando..." : "Salvar Bio e Contato"}
              </Button>
            </form>
          </motion.div>

          {/* Estatísticas */}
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

          {/* Empresa: Meus Trabalhos */}
          {ehEmpresa && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.3 }}
              className="rounded-2xl bg-card border border-border p-8"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
                <div className="flex items-center gap-2">
                  <div className="w-10 h-10 rounded-lg bg-emerald/10 flex items-center justify-center">
                    <Briefcase className="w-5 h-5 text-emerald" />
                  </div>
                  <div>
                    <h2 className="font-display text-2xl font-bold text-foreground">Meus Trabalhos</h2>
                    <p className="text-sm text-muted-foreground">
                      Histórico de trabalhos publicados e candidatos recebidos.
                    </p>
                  </div>
                </div>
                <Button variant="hero" onClick={() => setMostrarCriar(!mostrarCriar)} className="gap-2">
                  {mostrarCriar ? (<><X className="w-4 h-4" /> Cancelar</>) : (<><Plus className="w-4 h-4" /> Criar Trabalho</>)}
                </Button>
              </div>

              {/* Formulário criar trabalho */}
              <AnimatePresence>
                {mostrarCriar && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    exit={{ opacity: 0, height: 0 }}
                    className="overflow-hidden"
                  >
                    <form onSubmit={handleCriarTrabalho} className="space-y-4 border border-border rounded-xl p-6 bg-background/50 mb-8">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label htmlFor="titulo">Título *</Label>
                          <Input id="titulo" value={form.titulo} onChange={(e) => setForm({ ...form, titulo: e.target.value })} placeholder="Ex.: Pintor Residencial" />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="categoria">Categoria</Label>
                          <select
                            id="categoria"
                            className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                            value={form.categoria}
                            onChange={(e) => setForm({ ...form, categoria: e.target.value })}
                          >
                            {categorias.map((c) => <option key={c} value={c}>{c}</option>)}
                          </select>
                        </div>
                        <div className="space-y-2 md:col-span-2">
                          <Label htmlFor="descricao">Descrição *</Label>
                          <Textarea id="descricao" value={form.descricao} onChange={(e) => setForm({ ...form, descricao: e.target.value })} placeholder="Descreva o trabalho que precisa" rows={3} />
                        </div>
                        <div className="space-y-2 md:col-span-2">
                          <Label htmlFor="requisitos">Requisitos</Label>
                          <Textarea id="requisitos" value={form.requisitos} onChange={(e) => setForm({ ...form, requisitos: e.target.value })} placeholder="O que o trabalhador precisa ter/saber" rows={2} />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="local">Localização</Label>
                          <Input id="local" value={form.local} onChange={(e) => setForm({ ...form, local: e.target.value })} placeholder="Cidade, SP" />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="valor">Valor a ganhar</Label>
                          <Input id="valor" value={form.valor} onChange={(e) => setForm({ ...form, valor: e.target.value })} placeholder="R$ 200" />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="dataHora">Dia e hora</Label>
                          <Input id="dataHora" value={form.dataHora} onChange={(e) => setForm({ ...form, dataHora: e.target.value })} placeholder="Ex.: Sábado às 14h" />
                        </div>
                        <div className="flex items-center justify-between gap-4 md:col-span-2">
                          <div className="flex items-center gap-2">
                            <Switch checked={form.urgente} onCheckedChange={(v) => setForm({ ...form, urgente: v })} />
                            <Label htmlFor="urgente">Marcar como urgente</Label>
                          </div>
                          <Button variant="hero" type="submit" disabled={criando}>
                            {criando ? "Publicando..." : "Publicar Trabalho"}
                          </Button>
                        </div>
                      </div>
                    </form>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Lista de trabalhos */}
              {carregandoTrabalhos ? (
                <div className="text-center py-10 text-muted-foreground">
                  <Briefcase className="w-12 h-12 mx-auto mb-4 opacity-30 animate-pulse" />
                  <p>Carregando seus trabalhos...</p>
                </div>
              ) : trabalhos.length === 0 ? (
                <div className="text-center py-10 text-muted-foreground">
                  <ClipboardList className="w-12 h-12 mx-auto mb-4 opacity-30" />
                  <p>Você ainda não publicou nenhum trabalho.</p>
                  <p className="text-sm mt-1">Clique em "Criar Trabalho" para começar.</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {trabalhos.map((trabalho) => {
                    const aberto = trabalho.status !== "fechado";
                    const isExpanded = expanded === trabalho._id;
                    return (
                      <div key={trabalho._id} className="border border-border rounded-xl p-5 bg-background/50">
                        <div className="flex items-start justify-between gap-4">
                          <div className="flex-1">
                            <div className="flex items-center gap-2 flex-wrap">
                              <h3 className="font-display text-lg font-semibold text-foreground">{trabalho.titulo}</h3>
                              {trabalho.urgente && (
                                <span className="px-2.5 py-0.5 rounded-full bg-destructive/10 text-destructive text-xs font-medium border border-destructive/20">Urgente</span>
                              )}
                              <span
                                className={`px-2.5 py-0.5 rounded-full text-xs font-medium border ${
                                  aberto
                                    ? "bg-emerald/10 text-emerald border-emerald/30"
                                    : "bg-muted text-muted-foreground border-border"
                                }`}
                              >
                                {aberto ? "Aberto" : "Fechado"}
                              </span>
                            </div>
                            <div className="flex flex-wrap gap-x-4 gap-y-1 mt-2 text-sm text-muted-foreground">
                              {trabalho.local && (
                                <span className="flex items-center gap-1"><MapPin className="w-3.5 h-3.5 text-emerald" /> {trabalho.local}</span>
                              )}
                              {trabalho.valor && (
                                <span className="flex items-center gap-1"><DollarSign className="w-3.5 h-3.5 text-emerald" /> {trabalho.valor}</span>
                              )}
                              {trabalho.categoria && (
                                <span className="flex items-center gap-1"><Briefcase className="w-3.5 h-3.5 text-emerald" /> {trabalho.categoria}</span>
                              )}
                              {trabalho.dataHora && (
                                <span className="flex items-center gap-1"><Clock className="w-3.5 h-3.5 text-emerald" /> {trabalho.dataHora}</span>
                              )}
                            </div>
                          </div>
                          <div className="flex items-center gap-2 shrink-0">
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => setExpanded(isExpanded ? null : trabalho._id)}
                              className="gap-1"
                            >
                              {isExpanded ? (<><ChevronUp className="w-4 h-4" /> Ver menos</>) : (<><ChevronDown className="w-4 h-4" /> Ver mais</>)}
                            </Button>
                            <Button variant="ghost" size="sm" onClick={() => handleDeletarTrabalho(trabalho._id)} className="text-destructive hover:text-destructive">
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          </div>
                        </div>

                        <AnimatePresence>
                          {isExpanded && (
                            <motion.div
                              initial={{ opacity: 0, height: 0 }}
                              animate={{ opacity: 1, height: "auto" }}
                              exit={{ opacity: 0, height: 0 }}
                              className="overflow-hidden"
                            >
                              <div className="mt-4 pt-4 border-t border-border space-y-4">
                                <div>
                                  <p className="text-sm font-medium text-foreground mb-1">Descrição</p>
                                  <p className="text-sm text-muted-foreground">{trabalho.descricao}</p>
                                </div>
                                {trabalho.requisitos && (
                                  <div>
                                    <p className="text-sm font-medium text-foreground mb-1">Requisitos</p>
                                    <p className="text-sm text-muted-foreground">{trabalho.requisitos}</p>
                                  </div>
                                )}

                                <div>
                                  <p className="text-sm font-medium text-foreground mb-2">
                                    Candidatos recebidos ({trabalho.candidatos?.length || 0})
                                  </p>
                                  {trabalho.candidatos && trabalho.candidatos.length > 0 ? (
                                    <div className="space-y-2">
                                      {trabalho.candidatos.map((cand) => {
                                        const candInitials = cand.name
                                          .split(" ")
                                          .map((p) => p[0])
                                          .filter(Boolean)
                                          .slice(0, 2)
                                          .join("")
                                          .toUpperCase();
                                        return (
                                          <div key={cand._id} className="flex items-center gap-3 p-3 rounded-lg bg-muted/50 border border-border">
                                            <Avatar className="w-9 h-9">
                                              <AvatarImage src={cand.avatar || undefined} alt={cand.name} />
                                              <AvatarFallback className="bg-emerald text-primary-foreground text-xs font-bold">{candInitials || "BB"}</AvatarFallback>
                                            </Avatar>
                                            <div className="flex-1 min-w-0">
                                              <p className="text-sm font-medium text-foreground truncate">{cand.name}</p>
                                              {cand.contato && (
                                                <p className="text-xs text-muted-foreground flex items-center gap-1">
                                                  <Phone className="w-3 h-3" /> {cand.contato}
                                                </p>
                                              )}
                                            </div>
                                          </div>
                                        );
                                      })}
                                    </div>
                                  ) : (
                                    <p className="text-sm text-muted-foreground">Nenhum candidato ainda.</p>
                                  )}
                                </div>
                              </div>
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </div>
                    );
                  })}
                </div>
              )}
            </motion.div>
          )}

          {/* Trabalhador: mensagem informativa */}
          {!ehEmpresa && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.3 }}
              className="rounded-2xl bg-card border border-border p-8 text-center"
            >
              <h2 className="font-display text-2xl font-bold text-foreground mb-3">
                Bem-vindo(a), {user.name.split(" ")[0]}!
              </h2>
              <p className="text-muted-foreground max-w-xl mx-auto">
                Complete sua bio e contato acima para aparecer com mais informações na página de Trabalhadores.
                Em breve você poderá se candidatar aos bicos e gerenciar seu histórico por aqui.
              </p>
            </motion.div>
          )}
        </div>
      </section>
    </div>
  );
};

export default User;
