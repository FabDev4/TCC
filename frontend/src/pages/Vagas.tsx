import { motion } from "framer-motion";
import { MapPin, Clock, DollarSign, Search, Filter } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import Navbar from "@/components/Navbar";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/auth/AuthContext";

const vagasMock = [
  { id: 1, titulo: "Pintor Residencial", local: "Cachoeira Paulista, SP", tipo: "Diária", valor: "R$ 200", categoria: "Construção", urgente: true },
  { id: 2, titulo: "Garçom para Evento", local: "Guaratinguetá, SP", tipo: "Noturno", valor: "R$ 150", categoria: "Eventos", urgente: false },
  { id: 3, titulo: "Montador de Móveis", local: "Lorena, SP", tipo: "Por serviço", valor: "R$ 180", categoria: "Montagem", urgente: true },
  { id: 4, titulo: "Faxineira", local: "São José, SP", tipo: "Diária", valor: "R$ 160", categoria: "Limpeza", urgente: false },
  { id: 5, titulo: "Eletricista", local: "Osasco, SP", tipo: "Por serviço", valor: "R$ 250", categoria: "Elétrica", urgente: true },
  { id: 6, titulo: "Cuidador de Pets", local: "São Paulo, SP", tipo: "Diária", valor: "R$ 100", categoria: "Animais", urgente: false },
];

const categorias = ["Todos", "Construção", "Eventos", "Montagem", "Limpeza", "Elétrica", "Animais", "Outros"];

const Vagas = () => {
  const [filtro, setFiltro] = useState("Todos");
  const [busca, setBusca] = useState("");
  const navigate = useNavigate();
  const { logado } = useAuth();

  const vagasFiltradas = vagasMock.filter((v) => {
    const matchCategoria = filtro === "Todos" || v.categoria === filtro;
    const matchBusca = v.titulo.toLowerCase().includes(busca.toLowerCase()) || v.local.toLowerCase().includes(busca.toLowerCase());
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
              <h1 className="font-display text-4xl font-bold text-primary-foreground mb-4">
                Bicos Disponíveis
              </h1>
              <p className="text-primary-foreground/70 mb-8 max-w-lg">
                Encontre o bico perfeito para você. Filtre por categoria ou pesquise.
              </p>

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

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {vagasFiltradas.map((vaga, i) => (
              <motion.div
                key={vaga.id}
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

                <div className="space-y-2 mb-5 text-sm text-muted-foreground">
                  <div className="flex items-center gap-2">
                    <MapPin className="w-4 h-4 text-emerald" /> {vaga.local}
                  </div>
                  <div className="flex items-center gap-2">
                    <Clock className="w-4 h-4 text-emerald" /> {vaga.tipo}
                  </div>
                  <div className="flex items-center gap-2">
                    <DollarSign className="w-4 h-4 text-emerald" /> {vaga.valor}
                  </div>
                </div>

                <Button
                  variant="hero"
                  className="w-full"
                  size="sm"
                  onClick={() => {
                    // Sem back-end ainda: usa o AuthContext (mock via localStorage)
                    // logado: vai para “Cadastro de Bico” (placeholder atual)
                    // não logado: vai para “Cadastro de Usuário” (placeholder atual)
                    if (logado) navigate("/login", { state: { next: "/cadastro-bico" } });
                    else navigate("/login", { state: { next: "/login" } });
                  }}
                >
                  Candidatar-se
                </Button>

              </motion.div>
            ))}
          </div>

          {vagasFiltradas.length === 0 && (
            <div className="text-center py-16 text-muted-foreground">
              <Filter className="w-12 h-12 mx-auto mb-4 opacity-30" />
              <p>Nenhuma vaga encontrada com esses filtros.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Vagas;
