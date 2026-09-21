import { useEffect, useState, useCallback, useMemo } from "react";
import { motion } from "framer-motion";
import { MapPin, Clock, DollarSign, Search, Filter, Plus, Briefcase } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import Navbar from "@/components/Navbar";
import CriarTrabalhoDialog from "@/components/CriarTrabalhoDialog";
import VerTrabalhoDialog from "@/components/VerTrabalhoDialog";
import { useNavigate } from "react-router-dom";
import { toast } from "@/components/ui/sonner";
import { useAuth } from "@/auth/AuthContext";
import { categoriasTrabalho, type Trabalho } from "@/lib/trabalhos";

const categorias = ["Todos", ...categoriasTrabalho];

const Vagas = () => {
  const [filtro, setFiltro] = useState("Todos");
  const [busca, setBusca] = useState("");
  const { logado, user, token } = useAuth();
  const navigate = useNavigate();

  const [trabalhos, setTrabalhos] = useState<Trabalho[]>([]);
  const [loading, setLoading] = useState(true);
  const [erro, setErro] = useState("");
  const [mostrarCriar, setMostrarCriar] = useState(false);
  const [candidatando, setCandidatando] = useState<string | null>(null);
  const [candidatadosLocal, setCandidatadosLocal] = useState<Set<string>>(new Set());
  const [vagaSelecionada, setVagaSelecionada] = useState<Trabalho | null>(null);

  const ehEmpresa = (user?.tipo ?? "trabalhador") !== "trabalhador";

  // Deriva quem já se candidatou a partir dos dados persistidos no servidor
  // (candidatos vem populado com `_id` em GET /trabalhos), e soma com o que
  // acabou de ser enviado nesta sessão para feedback imediato.
  const candidatados = useMemo(() => {
    const doServidor = new Set<string>();
    if (user) {
      for (const vaga of trabalhos) {
        if (vaga.candidatos?.some((c) => c._id === user.id)) {
          doServidor.add(vaga._id);
        }
      }
    }
    for (const id of candidatadosLocal) doServidor.add(id);
    return doServidor;
  }, [trabalhos, user, candidatadosLocal]);

  const carregarVagas = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/trabalhos");
      if (!res.ok) throw new Error("Erro ao buscar trabalhos");
      const data = await res.json();
      setTrabalhos(Array.isArray(data) ? data : []);
      setErro("");
    } catch (err) {
      console.error(err);
      setErro("Não foi possível carregar os bicos disponíveis.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    carregarVagas();
  }, [carregarVagas]);

  const handleContratar = async (vaga: Trabalho) => {
    if (!logado || !token || !user) {
      toast.error("Você precisa entrar para se candidatar a um bico.");
      navigate("/login", { state: { from: "/vagas" } });
      return;
    }

    if (vaga.publicante?._id === user.id) {
      toast.error("Você não pode se candidatar ao seu próprio trabalho.");
      return;
    }

    if (candidatando) return;
    setCandidatando(vaga._id);
    try {
      const res = await fetch(`/trabalhos/${vaga._id}/candidatar`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.message || "Erro ao se candidatar");
        return;
      }
      toast.success(`Candidatura enviada para: ${vaga.titulo}`);
      setCandidatadosLocal((prev) => new Set(prev).add(vaga._id));
    } catch (err) {
      console.error(err);
      toast.error("Não foi possível conectar ao servidor");
    } finally {
      setCandidatando(null);
    }
  };

  const vagasFiltradas = trabalhos.filter((v) => {
    const matchCategoria = filtro === "Todos" || v.categoria === filtro;
    const matchBusca =
      v.titulo.toLowerCase().includes(busca.toLowerCase()) ||
      (v.local || "").toLowerCase().includes(busca.toLowerCase());
    return matchCategoria && matchBusca;
  });

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      <div className="pt-24 pb-16">
        {/* Header */}
        <div className="bg-hero-gradient py-16">
          <div className="container mx-auto px-4">
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
              <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-6">
                <div>
                  <h1 className="font-display text-4xl font-bold text-primary-foreground mb-4">
                    Bicos Disponíveis
                  </h1>
                  <p className="text-primary-foreground/70 mb-8 max-w-lg">
                    Encontre o bico perfeito para você. Filtre por categoria ou pesquise.
                  </p>
                </div>

                {logado && ehEmpresa && (
                  <Button variant="hero" onClick={() => setMostrarCriar(true)} className="gap-2 shrink-0">
                    <Plus className="w-4 h-4" /> Criar Vaga
                  </Button>
                )}
              </div>

              <div className="flex flex-col sm:flex-row gap-3 max-w-xl">
                <div className="relative flex-1">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <Input
                    placeholder="Buscar vagas..."
                    className="pl-10 bg-card"
                    value={busca}
                    onChange={(e) => setBusca(e.target.value)}
                  />
                </div>
              </div>
            </motion.div>
          </div>
        </div>

        {/* Modal de criação de vaga (empresa/cliente) */}
        {token && (
          <CriarTrabalhoDialog
            open={mostrarCriar}
            onOpenChange={setMostrarCriar}
            token={token}
            onCriado={carregarVagas}
          />
        )}

        {/* Modal "ver mais" com os detalhes completos do bico */}
        <VerTrabalhoDialog
          trabalho={vagaSelecionada}
          onOpenChange={(open) => !open && setVagaSelecionada(null)}
          podeCandidatar={!(logado && user && vagaSelecionada?.publicante?._id === user.id)}
          jaCandidatado={vagaSelecionada ? candidatados.has(vagaSelecionada._id) : false}
          candidatando={vagaSelecionada ? candidatando === vagaSelecionada._id : false}
          onCandidatar={() => vagaSelecionada && handleContratar(vagaSelecionada)}
        />

        {/* Filters & Grid */}
        <div className="container mx-auto px-4 mt-8">
          <div className="flex gap-2 flex-wrap mb-8">
            {categorias.map((cat) => (
              <button
                key={cat}
                onClick={() => setFiltro(cat)}
                className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${
                  filtro === cat
                    ? "bg-emerald text-primary-foreground"
                    : "bg-muted text-muted-foreground hover:bg-emerald/10"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {loading ? (
            <div className="text-center py-16 text-muted-foreground">
              <Briefcase className="w-12 h-12 mx-auto mb-4 opacity-30 animate-pulse" />
              <p>Carregando bicos disponíveis...</p>
            </div>
          ) : erro ? (
            <div className="text-center py-16 text-muted-foreground">
              <p>{erro}</p>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {vagasFiltradas.map((vaga, i) => {
                  const ehDono = logado && user && vaga.publicante?._id === user.id;
                  const jaCandidatado = candidatados.has(vaga._id);

                  return (
                    <motion.div
                      key={vaga._id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: i * 0.05 }}
                      className="bg-card rounded-xl p-6 border border-border hover:border-emerald/40 hover:shadow-lg transition-all group"
                    >
                      <div className="flex justify-between items-start mb-4">
                        <h3 className="font-display text-lg font-semibold text-foreground group-hover:text-emerald transition-colors">
                          {vaga.titulo}
                        </h3>
                        {vaga.urgente && (
                          <Badge className="bg-destructive/10 text-destructive border-destructive/20 text-xs">
                            Urgente
                          </Badge>
                        )}
                      </div>

                      <p className="text-sm text-muted-foreground mb-4 line-clamp-2">{vaga.descricao}</p>

                      <div className="space-y-2 mb-5 text-sm text-muted-foreground">
                        {vaga.local && (
                          <div className="flex items-center gap-2">
                            <MapPin className="w-4 h-4 text-emerald" /> {vaga.local}
                          </div>
                        )}
                        {vaga.dataHora && (
                          <div className="flex items-center gap-2">
                            <Clock className="w-4 h-4 text-emerald" /> {vaga.dataHora}
                          </div>
                        )}
                        {vaga.valor && (
                          <div className="flex items-center gap-2">
                            <DollarSign className="w-4 h-4 text-emerald" /> {vaga.valor}
                          </div>
                        )}
                        {vaga.publicante?.name && (
                          <div className="flex items-center gap-2">
                            <Briefcase className="w-4 h-4 text-emerald" /> {vaga.publicante.name}
                          </div>
                        )}
                      </div>

                      <div className="flex gap-2">
                        <Button
                          variant="outline"
                          className="flex-1"
                          size="sm"
                          onClick={() => setVagaSelecionada(vaga)}
                        >
                          Ver mais
                        </Button>
                        <Button
                          variant="hero"
                          className="flex-1"
                          size="sm"
                          onClick={() => handleContratar(vaga)}
                          disabled={ehDono || jaCandidatado || candidatando === vaga._id}
                        >
                          {ehDono
                            ? "Sua vaga"
                            : jaCandidatado
                            ? "Candidatura enviada"
                            : candidatando === vaga._id
                            ? "Enviando..."
                            : "Candidatar-se"}
                        </Button>
                      </div>
                    </motion.div>
                  );
                })}
              </div>

              {vagasFiltradas.length === 0 && (
                <div className="text-center py-16 text-muted-foreground">
                  <Filter className="w-12 h-12 mx-auto mb-4 opacity-30" />
                  <p>Nenhuma vaga encontrada com esses filtros.</p>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default Vagas;
