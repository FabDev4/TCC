import { useState, useEffect, useCallback, useRef } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  Briefcase, Clock, Users, LogOut, Mail, Star, Shield, User as UserIcon,
  Pencil, X, Camera, Eye, EyeOff, Wrench, Building2, Plus, Trash2,
  MapPin, DollarSign, MessageSquare, Phone, ClipboardList, ChevronDown, ChevronUp, Tag, CircleDot, Bell, CheckCheck, MessageCircle,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { toast } from "@/components/ui/sonner";
import { Switch } from "@/components/ui/switch";
import Navbar from "@/components/Navbar";
import CriarTrabalhoDialog from "@/components/CriarTrabalhoDialog";
import VerPerfilDialog from "@/components/VerPerfilDialog";
import ChatDialog from "@/components/ChatDialog";
import { useAuth } from "@/auth/AuthContext";
import type { JobTag } from "@/auth/AuthContext";
import { categoriasTrabalho, type Trabalho } from "@/lib/trabalhos";
import { PRECO_HORA_MAXIMO, PRECO_HORA_MAXIMO_FORMATADO, formatarPrecoHora, capitalizarTag } from "@/lib/jobTags";
import type { Notificacao } from "@/lib/notificacoes";
import type { ConversaResumo } from "@/lib/mensagens";

// Mesmo intervalo do sino de notificações — não há necessidade de conferir a lista de
// conversas com mais frequência enquanto nenhum chat específico está aberto.
const INTERVALO_POLL_CONVERSAS_MS = 30000;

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

  // Bio, contato, área e localidade
  const [bio, setBio] = useState(user?.bio || "");
  const [contato, setContato] = useState(user?.contato || "");
  const [area, setArea] = useState(user?.area || "");
  const [localidade, setLocalidade] = useState(user?.localidade || "");
  const [salvandoBio, setSalvandoBio] = useState(false);

  // Disponibilidade (trabalhador): aceitando novos bicos ou ocupado
  const [disponibilidade, setDisponibilidade] = useState<"disponivel" | "ocupado">(
    user?.disponibilidade || "disponivel"
  );
  const [salvandoDisponibilidade, setSalvandoDisponibilidade] = useState(false);

  // Serviços (jobTags) — trabalhador
  const [jobTags, setJobTags] = useState<JobTag[]>(user?.jobTags || []);
  const [novoServicoTag, setNovoServicoTag] = useState("");
  const [novoServicoPreco, setNovoServicoPreco] = useState("");
  const [salvandoServico, setSalvandoServico] = useState(false);
  const [removendoServico, setRemovendoServico] = useState<string | null>(null);

  // Trabalhos
  const [trabalhos, setTrabalhos] = useState<Trabalho[]>([]);
  const [carregandoTrabalhos, setCarregandoTrabalhos] = useState(false);
  const [mostrarCriar, setMostrarCriar] = useState(false);
  const [expanded, setExpanded] = useState<string | null>(null);
  const [perfilSelecionado, setPerfilSelecionado] = useState<string | null>(null);
  // Trabalho a partir do qual o perfil foi aberto — dá contexto pro botão "Contratar" no dialog
  const [trabalhoContextoId, setTrabalhoContextoId] = useState<string | null>(null);
  const [contratando, setContratando] = useState<string | null>(null);

  // Candidaturas (trabalhador)
  const [candidaturas, setCandidaturas] = useState<Trabalho[]>([]);
  const [carregandoCandidaturas, setCarregandoCandidaturas] = useState(false);

  // Notificações (qualquer tipo de usuário)
  const [notificacoes, setNotificacoes] = useState<Notificacao[]>([]);
  const [carregandoNotificacoes, setCarregandoNotificacoes] = useState(false);
  const [marcandoLidas, setMarcandoLidas] = useState(false);

  // Mensagens / chat (qualquer tipo de usuário)
  const [conversas, setConversas] = useState<ConversaResumo[]>([]);
  const [carregandoConversas, setCarregandoConversas] = useState(false);
  const [chatAberto, setChatAberto] = useState<{ userId: string; nome: string; avatar?: string } | null>(null);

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
          jobTags: Array.isArray(data.jobTags) ? data.jobTags : atual?.jobTags || [],
          area: data.area || atual?.area || "",
          localidade: data.localidade || atual?.localidade || "",
          disponibilidade: data.disponibilidade || atual?.disponibilidade || "disponivel",
        });
        setBio(data.bio || "");
        setContato(data.contato || "");
        setJobTags(Array.isArray(data.jobTags) ? data.jobTags : []);
        setArea(data.area || "");
        setLocalidade(data.localidade || "");
        setDisponibilidade(data.disponibilidade || "disponivel");
      } catch (err) {
        console.error("Erro ao buscar dados do usuário:", err);
      }
    };

    carregarDados();
    return () => { ativo = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [logado, token, updateUser]);

  // Carrega os trabalhos do usuário (empresa) — reaproveitada após criar um novo trabalho no modal
  const carregarTrabalhos = useCallback(async () => {
    if (!token) return;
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
  }, [token]);

  useEffect(() => {
    if (!logado || !token || !ehEmpresa) return;
    carregarTrabalhos();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [logado, token, ehEmpresa]);

  // Carrega as candidaturas do usuário (trabalhador)
  const carregarCandidaturas = useCallback(async () => {
    if (!token) return;
    setCarregandoCandidaturas(true);
    try {
      const res = await fetch("/trabalhos/candidaturas", {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) return;
      const data = await res.json();
      setCandidaturas(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error("Erro ao carregar candidaturas:", err);
    } finally {
      setCarregandoCandidaturas(false);
    }
  }, [token]);

  useEffect(() => {
    if (!logado || !token || ehEmpresa) return;
    carregarCandidaturas();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [logado, token, ehEmpresa]);

  // Carrega as notificações do usuário logado (empresa ou trabalhador)
  const carregarNotificacoes = useCallback(async () => {
    if (!token) return;
    setCarregandoNotificacoes(true);
    try {
      const res = await fetch("/notificacoes", {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) return;
      const data = await res.json();
      setNotificacoes(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error("Erro ao carregar notificações:", err);
    } finally {
      setCarregandoNotificacoes(false);
    }
  }, [token]);

  useEffect(() => {
    if (!logado || !token) return;
    carregarNotificacoes();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [logado, token]);

  // Carrega a lista de conversas do usuário logado (chat)
  const carregarConversas = useCallback(async () => {
    if (!token) return;
    setCarregandoConversas(true);
    try {
      const res = await fetch("/mensagens/conversas", {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) return;
      const data = await res.json();
      setConversas(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error("Erro ao carregar conversas:", err);
    } finally {
      setCarregandoConversas(false);
    }
  }, [token]);

  useEffect(() => {
    if (!logado || !token) return;
    carregarConversas();
    const intervalo = setInterval(carregarConversas, INTERVALO_POLL_CONVERSAS_MS);
    return () => clearInterval(intervalo);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [logado, token]);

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

      updateUser({ ...user, name: name.trim(), email: email.trim() });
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
        body: JSON.stringify({ bio: bio.trim(), contato: contato.trim(), area, localidade: localidade.trim() }),
      });
      const data = await res.json();
      if (!res.ok) { toast.error(data.message || "Erro ao salvar as informações"); return; }
      updateUser({ ...user, bio: bio.trim(), contato: contato.trim(), area, localidade: localidade.trim() });
      toast.success("Informações atualizadas com sucesso!");
    } catch (err) {
      console.error(err);
      toast.error("Não foi possível conectar ao servidor");
    } finally {
      setSalvandoBio(false);
    }
  };

  const handleToggleDisponibilidade = async (novaDisponibilidade: "disponivel" | "ocupado") => {
    if (salvandoDisponibilidade) return;
    setSalvandoDisponibilidade(true);
    const anterior = disponibilidade;
    setDisponibilidade(novaDisponibilidade);
    try {
      const res = await fetch(`/auth/update/${user.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ disponibilidade: novaDisponibilidade }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.message || "Erro ao atualizar disponibilidade");
        setDisponibilidade(anterior);
        return;
      }
      updateUser({ ...user, disponibilidade: novaDisponibilidade });
      toast.success(
        novaDisponibilidade === "disponivel"
          ? "Você está disponível para novos bicos!"
          : "Você está marcado como ocupado — não vai aparecer como disponível para novos bicos."
      );
    } catch (err) {
      console.error(err);
      toast.error("Não foi possível conectar ao servidor");
      setDisponibilidade(anterior);
    } finally {
      setSalvandoDisponibilidade(false);
    }
  };

  const handleAdicionarServico = async (e: React.FormEvent) => {
    e.preventDefault();
    if (salvandoServico) return;

    const tag = novoServicoTag.trim();
    const preco = Number(novoServicoPreco.replace(",", "."));
    if (!tag) { toast.error("Informe o nome do serviço"); return; }
    if (!Number.isFinite(preco) || preco < 0) { toast.error("Informe um preço válido"); return; }
    if (preco > PRECO_HORA_MAXIMO) {
      toast.error(`O valor máximo por hora é ${PRECO_HORA_MAXIMO_FORMATADO}`);
      return;
    }

    setSalvandoServico(true);
    try {
      const res = await fetch(`/auth/createJobTag/${user.id}`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ jobTags: { tag, price: preco } }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.message || data.errors?.[0] || "Erro ao adicionar serviço");
        return;
      }
      const novosJobTags: JobTag[] = data.user?.jobTags || [];
      setJobTags(novosJobTags);
      updateUser({ ...user, jobTags: novosJobTags });
      setNovoServicoTag("");
      setNovoServicoPreco("");
      toast.success("Serviço adicionado com sucesso!");
    } catch (err) {
      console.error(err);
      toast.error("Não foi possível conectar ao servidor");
    } finally {
      setSalvandoServico(false);
    }
  };

  const handleRemoverServico = async (tagId: string) => {
    if (removendoServico) return;
    setRemovendoServico(tagId);
    try {
      const res = await fetch(`/auth/deleteJobTag/${user.id}/${tagId}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.message || "Erro ao remover serviço");
        return;
      }
      const novosJobTags: JobTag[] = data.user?.jobTags || jobTags.filter((t) => t._id !== tagId);
      setJobTags(novosJobTags);
      updateUser({ ...user, jobTags: novosJobTags });
      toast.success("Serviço removido com sucesso!");
    } catch (err) {
      console.error(err);
      toast.error("Não foi possível conectar ao servidor");
    } finally {
      setRemovendoServico(null);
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

  const handleContratar = async (trabalhoId: string, candidatoId: string) => {
    if (contratando) return;
    setContratando(candidatoId);
    try {
      const res = await fetch(`/trabalhos/${trabalhoId}/contratar/${candidatoId}`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.message || "Erro ao contratar candidato");
        return;
      }
      setTrabalhos((prev) => prev.map((t) => (t._id === trabalhoId ? data.trabalho : t)));
      toast.success("Candidato contratado com sucesso!");
    } catch (err) {
      console.error(err);
      toast.error("Não foi possível conectar ao servidor");
    } finally {
      setContratando(null);
    }
  };

  const handleAbrirNotificacao = async (notificacao: Notificacao) => {
    if (!notificacao.lida) {
      setNotificacoes((prev) => prev.map((n) => (n._id === notificacao._id ? { ...n, lida: true } : n)));
      try {
        await fetch(`/notificacoes/${notificacao._id}/lida`, {
          method: "PUT",
          headers: { Authorization: `Bearer ${token}` },
        });
      } catch (err) {
        console.error("Erro ao marcar notificação como lida:", err);
      }
    }
    // Notificação de candidatura: em vez de só navegar pro perfil, já abre o perfil de
    // quem se candidatou (e o contexto do trabalho, pra permitir contratar direto daqui).
    if (notificacao.tipo === "candidatura" && notificacao.remetente) {
      if (notificacao.trabalho) setTrabalhoContextoId(notificacao.trabalho);
      setPerfilSelecionado(notificacao.remetente);
      return;
    }

    if (notificacao.link) {
      navigate(notificacao.link);
    }
  };

  const handleMarcarTodasLidas = async () => {
    if (marcandoLidas || notificacoes.every((n) => n.lida)) return;
    setMarcandoLidas(true);
    setNotificacoes((prev) => prev.map((n) => ({ ...n, lida: true })));
    try {
      const res = await fetch("/notificacoes/lidas", {
        method: "PUT",
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error();
    } catch (err) {
      console.error("Erro ao marcar notificações como lidas:", err);
      toast.error("Não foi possível marcar as notificações como lidas");
      carregarNotificacoes();
    } finally {
      setMarcandoLidas(false);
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

            {!ehEmpresa && (
              <div className="flex items-start justify-between gap-4 mt-4 pt-4 border-t border-border">
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 rounded-lg bg-emerald/10 flex items-center justify-center shrink-0">
                    <CircleDot className={`w-5 h-5 ${disponibilidade === "disponivel" ? "text-emerald" : "text-muted-foreground"}`} />
                  </div>
                  <div>
                    <h3 className="font-display text-lg font-semibold text-foreground">
                      {disponibilidade === "disponivel" ? "Disponível para novos bicos" : "Ocupado no momento"}
                    </h3>
                    <p className="text-sm text-muted-foreground mt-1">
                      {disponibilidade === "disponivel"
                        ? "Empresas veem que você está aceitando novos bicos agora."
                        : "Seu perfil mostra que você está ocupado — pode desativar quando ficar livre de novo."}
                    </p>
                  </div>
                </div>
                <Switch
                  checked={disponibilidade === "disponivel"}
                  onCheckedChange={(checked) => handleToggleDisponibilidade(checked ? "disponivel" : "ocupado")}
                  disabled={salvandoDisponibilidade}
                />
              </div>
            )}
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
                  Conte sobre você ou sua empresa, onde está e como prefere ser contatado.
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
              <div className="space-y-2">
                <Label htmlFor="localidade">Localidade</Label>
                <div className="relative">
                  <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <Input
                    id="localidade"
                    value={localidade}
                    onChange={(e) => setLocalidade(e.target.value)}
                    placeholder="Cidade, SP"
                    className="pl-10"
                  />
                </div>
              </div>
              {!ehEmpresa && (
                <div className="space-y-2">
                  <Label htmlFor="area">Área de atuação</Label>
                  <select
                    id="area"
                    className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                    value={area}
                    onChange={(e) => setArea(e.target.value)}
                  >
                    <option value="">Selecione uma área</option>
                    {categoriasTrabalho.map((c) => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>
              )}
              <Button variant="hero" className="w-full" size="lg" type="submit" disabled={salvandoBio}>
                {salvandoBio ? "Salvando..." : "Salvar Informações"}
              </Button>
            </form>
          </motion.div>

          {/* Estatísticas */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className={`grid grid-cols-1 gap-6 mb-12 ${ehEmpresa ? "md:grid-cols-3" : "md:grid-cols-2 max-w-xl mx-auto"}`}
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

          {/* Notificações */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.15 }}
            className="rounded-2xl bg-card border border-border p-8 mb-12"
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
              <div className="flex items-center gap-2">
                <div className="w-10 h-10 rounded-lg bg-emerald/10 flex items-center justify-center">
                  <Bell className="w-5 h-5 text-emerald" />
                </div>
                <div>
                  <h2 className="font-display text-2xl font-bold text-foreground">Notificações</h2>
                  <p className="text-sm text-muted-foreground">
                    {notificacoes.filter((n) => !n.lida).length > 0
                      ? `${notificacoes.filter((n) => !n.lida).length} não lida(s)`
                      : "Você está em dia."}
                  </p>
                </div>
              </div>
              {notificacoes.some((n) => !n.lida) && (
                <Button variant="outline" size="sm" className="gap-2" onClick={handleMarcarTodasLidas} disabled={marcandoLidas}>
                  <CheckCheck className="w-4 h-4" /> Marcar todas como lidas
                </Button>
              )}
            </div>

            {carregandoNotificacoes ? (
              <div className="text-center py-10 text-muted-foreground">
                <Bell className="w-12 h-12 mx-auto mb-4 opacity-30 animate-pulse" />
                <p>Carregando notificações...</p>
              </div>
            ) : notificacoes.length === 0 ? (
              <div className="text-center py-10 text-muted-foreground">
                <Bell className="w-12 h-12 mx-auto mb-4 opacity-30" />
                <p>Nenhuma notificação por enquanto.</p>
              </div>
            ) : (
              <div className="space-y-2">
                {notificacoes.map((n) => (
                  <button
                    key={n._id}
                    type="button"
                    onClick={() => handleAbrirNotificacao(n)}
                    className={`w-full text-left flex items-start gap-3 p-4 rounded-xl border transition-colors ${
                      n.lida
                        ? "border-border bg-background/50 hover:bg-muted/50"
                        : "border-emerald/40 bg-emerald/5 hover:bg-emerald/10"
                    }`}
                  >
                    <span className={`mt-1.5 w-2 h-2 rounded-full shrink-0 ${n.lida ? "bg-transparent" : "bg-emerald"}`} />
                    <div className="flex-1 min-w-0">
                      <p className={`text-sm ${n.lida ? "text-muted-foreground" : "text-foreground font-medium"}`}>
                        {n.mensagem}
                      </p>
                      <p className="text-xs text-muted-foreground mt-1">
                        {new Date(n.createdAt).toLocaleString("pt-BR", { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" })}
                      </p>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </motion.div>

          {/* Mensagens (chat) */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="rounded-2xl bg-card border border-border p-8 mb-12"
          >
            <div className="flex items-center gap-2 mb-6">
              <div className="w-10 h-10 rounded-lg bg-emerald/10 flex items-center justify-center">
                <MessageCircle className="w-5 h-5 text-emerald" />
              </div>
              <div>
                <h2 className="font-display text-2xl font-bold text-foreground">Mensagens</h2>
                <p className="text-sm text-muted-foreground">
                  Conversas com outros usuários da plataforma.
                </p>
              </div>
            </div>

            {carregandoConversas ? (
              <div className="text-center py-10 text-muted-foreground">
                <MessageCircle className="w-12 h-12 mx-auto mb-4 opacity-30 animate-pulse" />
                <p>Carregando conversas...</p>
              </div>
            ) : conversas.length === 0 ? (
              <div className="text-center py-10 text-muted-foreground">
                <MessageCircle className="w-12 h-12 mx-auto mb-4 opacity-30" />
                <p>Nenhuma conversa ainda.</p>
                <p className="text-sm mt-1">
                  Abra o perfil de alguém e clique em "Conversar" para começar.
                </p>
              </div>
            ) : (
              <div className="space-y-2">
                {conversas.map((c) => {
                  const iniciais = (c.usuario.name || "")
                    .split(" ")
                    .map((p) => p[0])
                    .filter(Boolean)
                    .slice(0, 2)
                    .join("")
                    .toUpperCase();
                  return (
                    <button
                      key={c.usuario._id}
                      type="button"
                      onClick={() => setChatAberto({ userId: c.usuario._id, nome: c.usuario.name, avatar: c.usuario.avatar })}
                      className={`w-full text-left flex items-center gap-3 p-4 rounded-xl border transition-colors ${
                        c.naoLidas > 0
                          ? "border-emerald/40 bg-emerald/5 hover:bg-emerald/10"
                          : "border-border bg-background/50 hover:bg-muted/50"
                      }`}
                    >
                      <Avatar className="w-10 h-10">
                        <AvatarImage src={c.usuario.avatar || undefined} alt={c.usuario.name} />
                        <AvatarFallback className="bg-emerald text-primary-foreground text-xs font-bold">
                          {iniciais || "BB"}
                        </AvatarFallback>
                      </Avatar>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-2">
                          <p className={`text-sm truncate ${c.naoLidas > 0 ? "text-foreground font-medium" : "text-muted-foreground"}`}>
                            {c.usuario.name}
                          </p>
                          <span className="text-xs text-muted-foreground shrink-0">
                            {new Date(c.ultimaData).toLocaleString("pt-BR", { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" })}
                          </span>
                        </div>
                        <p className="text-xs text-muted-foreground truncate">{c.ultimaMensagem}</p>
                      </div>
                      {c.naoLidas > 0 && (
                        <span className="min-w-[20px] h-5 px-1.5 rounded-full bg-emerald text-primary-foreground text-xs font-bold flex items-center justify-center shrink-0">
                          {c.naoLidas > 9 ? "9+" : c.naoLidas}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            )}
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
                <Button variant="hero" onClick={() => setMostrarCriar(true)} className="gap-2">
                  <Plus className="w-4 h-4" /> Criar Trabalho
                </Button>
              </div>

              {/* Modal de criação de trabalho */}
              {token && (
                <CriarTrabalhoDialog
                  open={mostrarCriar}
                  onOpenChange={setMostrarCriar}
                  token={token}
                  onCriado={carregarTrabalhos}
                />
              )}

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
                                        const candInitials = (cand.name || "")
                                          .split(" ")
                                          .map((p) => p[0])
                                          .filter(Boolean)
                                          .slice(0, 2)
                                          .join("")
                                          .toUpperCase();
                                        const foiContratado = trabalho.contratado?._id === cand._id;
                                        return (
                                          <button
                                            key={cand._id}
                                            type="button"
                                            onClick={() => {
                                              setTrabalhoContextoId(trabalho._id);
                                              setPerfilSelecionado(cand._id);
                                            }}
                                            className={`flex items-center gap-3 p-3 rounded-lg border w-full text-left transition-colors ${
                                              foiContratado
                                                ? "bg-emerald/10 border-emerald/40 hover:bg-emerald/15"
                                                : "bg-muted/50 border-border hover:border-emerald/40 hover:bg-muted"
                                            }`}
                                          >
                                            <Avatar className="w-9 h-9">
                                              <AvatarImage src={cand.avatar || undefined} alt={cand.name || "Candidato"} />
                                              <AvatarFallback className="bg-emerald text-primary-foreground text-xs font-bold">{candInitials || "BB"}</AvatarFallback>
                                            </Avatar>
                                            <div className="flex-1 min-w-0">
                                              <div className="flex items-center gap-2">
                                                <p className="text-sm font-medium text-foreground truncate">{cand.name || "Candidato"}</p>
                                                {foiContratado && (
                                                  <span className="px-2 py-0.5 rounded-full bg-emerald text-primary-foreground text-[10px] font-bold shrink-0">
                                                    CONTRATADO
                                                  </span>
                                                )}
                                              </div>
                                              {cand.contato && (
                                                <p className="text-xs text-muted-foreground flex items-center gap-1">
                                                  <Phone className="w-3 h-3" /> {cand.contato}
                                                </p>
                                              )}
                                            </div>
                                            <span className="text-xs text-emerald shrink-0">Ver perfil</span>
                                          </button>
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

          {/* Trabalhador: Meus Serviços (jobTags) */}
          {!ehEmpresa && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4 }}
              className="rounded-2xl bg-card border border-border p-8 mb-8 max-w-2xl mx-auto shadow-lg"
            >
              <div className="flex items-center gap-2 mb-6">
                <div className="w-10 h-10 rounded-lg bg-emerald/10 flex items-center justify-center">
                  <Tag className="w-5 h-5 text-emerald" />
                </div>
                <div>
                  <h2 className="font-display text-xl font-bold text-foreground">Meus Serviços</h2>
                  <p className="text-sm text-muted-foreground">
                    Cadastre os serviços que você oferece e quanto cobra por hora de trabalho. Eles aparecem no seu perfil público.
                  </p>
                </div>
              </div>

              <form onSubmit={handleAdicionarServico} className="flex flex-col sm:flex-row gap-3 mb-2">
                <div className="flex-1 space-y-2">
                  <Label htmlFor="servico-tag">Serviço</Label>
                  <Input
                    id="servico-tag"
                    value={novoServicoTag}
                    onChange={(e) => setNovoServicoTag(e.target.value)}
                    placeholder="Ex.: Pintura residencial"
                  />
                </div>
                <div className="w-full sm:w-44 space-y-2">
                  <Label htmlFor="servico-preco">Valor por hora (R$)</Label>
                  <Input
                    id="servico-preco"
                    type="number"
                    min="0"
                    max={PRECO_HORA_MAXIMO}
                    step="0.01"
                    value={novoServicoPreco}
                    onChange={(e) => setNovoServicoPreco(e.target.value)}
                    placeholder="Ex.: 100"
                  />
                </div>
                <Button variant="hero" type="submit" disabled={salvandoServico} className="sm:self-end gap-2">
                  <Plus className="w-4 h-4" /> {salvandoServico ? "Adicionando..." : "Adicionar"}
                </Button>
              </form>
              <p className="text-xs text-muted-foreground mb-6">
                Informe quanto você cobra por hora de trabalho nesse serviço — ex.: se 1 hora de pintura custa R$ 100, digite "100". Máximo {PRECO_HORA_MAXIMO_FORMATADO}.
              </p>

              {jobTags.length === 0 ? (
                <p className="text-sm text-muted-foreground">Você ainda não cadastrou nenhum serviço.</p>
              ) : (
                <div className="flex flex-wrap gap-2">
                  {jobTags.map((jt) => (
                    <span
                      key={jt._id}
                      className="inline-flex items-center gap-2 pl-3 pr-2 py-1.5 rounded-full bg-emerald/10 text-emerald text-sm font-medium border border-emerald/30"
                    >
                      {capitalizarTag(jt.tag)} · R$ {formatarPrecoHora(jt.price)}/hora
                      <button
                        type="button"
                        onClick={() => handleRemoverServico(jt._id)}
                        disabled={removendoServico === jt._id}
                        className="rounded-full hover:bg-emerald/20 p-0.5 transition-colors disabled:opacity-50"
                        title="Remover serviço"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </span>
                  ))}
                </div>
              )}
            </motion.div>
          )}

          {/* Trabalhador: Minhas Candidaturas */}
          {!ehEmpresa && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.3 }}
              className="rounded-2xl bg-card border border-border p-8"
            >
              <div className="flex items-center gap-2 mb-6">
                <div className="w-10 h-10 rounded-lg bg-emerald/10 flex items-center justify-center">
                  <ClipboardList className="w-5 h-5 text-emerald" />
                </div>
                <div>
                  <h2 className="font-display text-2xl font-bold text-foreground">Minhas Candidaturas</h2>
                  <p className="text-sm text-muted-foreground">
                    Bicos aos quais você já se candidatou.
                  </p>
                </div>
              </div>

              {carregandoCandidaturas ? (
                <div className="text-center py-10 text-muted-foreground">
                  <Briefcase className="w-12 h-12 mx-auto mb-4 opacity-30 animate-pulse" />
                  <p>Carregando suas candidaturas...</p>
                </div>
              ) : candidaturas.length === 0 ? (
                <div className="text-center py-10 text-muted-foreground">
                  <ClipboardList className="w-12 h-12 mx-auto mb-4 opacity-30" />
                  <p>Você ainda não se candidatou a nenhum bico.</p>
                  <p className="text-sm mt-1">
                    Veja os bicos disponíveis em{" "}
                    <Link to="/vagas" className="text-emerald hover:underline">
                      Vagas
                    </Link>
                    .
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  {candidaturas.map((trabalho) => {
                    const aberto = trabalho.status !== "fechado";
                    const contratado = trabalho.contratado?._id === user.id;
                    return (
                      <div
                        key={trabalho._id}
                        className={`border rounded-xl p-5 ${contratado ? "border-emerald/50 bg-emerald/5" : "border-border bg-background/50"}`}
                      >
                        <div className="flex items-start justify-between gap-4 flex-wrap">
                          <div className="flex-1 min-w-[200px]">
                            <div className="flex items-center gap-2 flex-wrap">
                              <h3 className="font-display text-lg font-semibold text-foreground">{trabalho.titulo}</h3>
                              {trabalho.urgente && (
                                <span className="px-2.5 py-0.5 rounded-full bg-destructive/10 text-destructive text-xs font-medium border border-destructive/20">Urgente</span>
                              )}
                              <span
                                className={`px-2.5 py-0.5 rounded-full text-xs font-medium border ${
                                  contratado
                                    ? "bg-emerald text-primary-foreground border-emerald"
                                    : aberto
                                    ? "bg-emerald/10 text-emerald border-emerald/30"
                                    : "bg-muted text-muted-foreground border-border"
                                }`}
                              >
                                {contratado ? "Você foi contratado!" : aberto ? "Aberto" : "Fechado"}
                              </span>
                            </div>
                            {trabalho.publicante?.name && (
                              <p className="text-sm text-muted-foreground flex items-center gap-1 mt-2">
                                <Building2 className="w-3.5 h-3.5 text-emerald" /> {trabalho.publicante.name}
                              </p>
                            )}
                            <div className="flex flex-wrap gap-x-4 gap-y-1 mt-2 text-sm text-muted-foreground">
                              {trabalho.local && (
                                <span className="flex items-center gap-1"><MapPin className="w-3.5 h-3.5 text-emerald" /> {trabalho.local}</span>
                              )}
                              {trabalho.valor && (
                                <span className="flex items-center gap-1"><DollarSign className="w-3.5 h-3.5 text-emerald" /> {trabalho.valor}</span>
                              )}
                              {trabalho.dataHora && (
                                <span className="flex items-center gap-1"><Clock className="w-3.5 h-3.5 text-emerald" /> {trabalho.dataHora}</span>
                              )}
                              {trabalho.publicante?.contato && (
                                <span className="flex items-center gap-1"><Phone className="w-3.5 h-3.5 text-emerald" /> {trabalho.publicante.contato}</span>
                              )}
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </motion.div>
          )}
        </div>
      </section>

      <VerPerfilDialog
        userId={perfilSelecionado}
        onOpenChange={(open) => {
          if (!open) {
            setPerfilSelecionado(null);
            setTrabalhoContextoId(null);
          }
        }}
        contratar={
          trabalhoContextoId && perfilSelecionado
            ? (() => {
                const trabalhoContexto = trabalhos.find((t) => t._id === trabalhoContextoId);
                return {
                  podeContratar: trabalhoContexto?.status !== "fechado",
                  jaContratado: trabalhoContexto?.contratado?._id === perfilSelecionado,
                  contratando: contratando === perfilSelecionado,
                  onContratar: () => handleContratar(trabalhoContextoId, perfilSelecionado),
                };
              })()
            : undefined
        }
        onIniciarConversa={(userId, nome, avatar) => {
          setPerfilSelecionado(null);
          setTrabalhoContextoId(null);
          setChatAberto({ userId, nome, avatar });
        }}
      />

      <ChatDialog
        comUserId={chatAberto?.userId ?? null}
        nomeContato={chatAberto?.nome}
        avatarContato={chatAberto?.avatar}
        onOpenChange={(open) => !open && setChatAberto(null)}
        onEnviada={carregarConversas}
      />
    </div>
  );
};

export default User;
