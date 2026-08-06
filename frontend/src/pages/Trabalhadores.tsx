import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Users, Mail, Shield, Search, Wrench } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import Navbar from "@/components/Navbar";

type Trabalhador = {
  _id: string;
  name: string;
  email: string;
  avatar?: string;
  row?: boolean;
  tipo?: string;
  avaliation?: number;
};

const Trabalhadores = () => {
  const [trabalhadores, setTrabalhadores] = useState<Trabalhador[]>([]);
  const [busca, setBusca] = useState("");
  const [loading, setLoading] = useState(true);
  const [erro, setErro] = useState("");

  useEffect(() => {
    const carregar = async () => {
      try {
        const res = await fetch("/auth/users");
        if (!res.ok) throw new Error("Erro ao buscar usuários");
        const data = await res.json();
        setTrabalhadores(data);
      } catch (err) {
        console.error(err);
        setErro("Não foi possível carregar os trabalhadores.");
      } finally {
        setLoading(false);
      }
    };
    carregar();
  }, []);

// Mostra apenas trabalhadores (empresas/clientes não aparecem na vitrine)
  const filtrados = trabalhadores.filter(
    (t) =>
      t.tipo !== "empresa" &&
      t.name.toLowerCase().includes(busca.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      {/* Header */}
      <section className="bg-hero-gradient pt-24 pb-16 relative overflow-hidden">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-0 left-1/4 w-[400px] h-[400px] rounded-full bg-emerald blur-[120px]" />
        </div>
        <div className="container mx-auto px-4 relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <span className="inline-block px-4 py-1.5 rounded-full bg-emerald/20 text-emerald-glow font-medium text-sm mb-6 border border-emerald/30">
              <Wrench className="inline w-4 h-4 mr-1" /> Profissionais disponíveis
            </span>
            <h1 className="font-display text-4xl md:text-5xl font-bold text-primary-foreground mb-4">
              Trabalhadores
            </h1>
            <p className="text-primary-foreground/70 mb-8 max-w-lg">
              Conheça os profissionais cadastrados na plataforma.
            </p>

            <div className="relative max-w-md">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                placeholder="Buscar por nome..."
                className="pl-10 bg-card"
                value={busca}
                onChange={(e) => setBusca(e.target.value)}
              />
            </div>
          </motion.div>
        </div>
      </section>

      {/* Grid de trabalhadores */}
      <section className="py-12 bg-background">
        <div className="container mx-auto px-4">
          {loading ? (
            <div className="text-center py-16 text-muted-foreground">
              <Users className="w-12 h-12 mx-auto mb-4 opacity-30 animate-pulse" />
              <p>Carregando trabalhadores...</p>
            </div>
          ) : erro ? (
            <div className="text-center py-16 text-muted-foreground">
              <p>{erro}</p>
            </div>
          ) : filtrados.length === 0 ? (
            <div className="text-center py-16 text-muted-foreground">
              <Users className="w-12 h-12 mx-auto mb-4 opacity-30" />
              <p>Nenhum trabalhador encontrado.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {filtrados.map((trabalhador, i) => {
                const initials = trabalhador.name
                  .split(" ")
                  .map((p) => p[0])
                  .filter(Boolean)
                  .slice(0, 2)
                  .join("")
                  .toUpperCase();

                return (
                  <motion.div
                    key={trabalhador._id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.05 }}
                    className="bg-card rounded-xl p-6 border border-border hover:border-emerald/40 hover:shadow-lg transition-all text-center"
                  >
                    <Avatar className="w-20 h-20 mx-auto mb-4 ring-4 ring-emerald/20">
                      <AvatarImage
                        src={trabalhador.avatar ? trabalhador.avatar : undefined}
                        alt={trabalhador.name}
                      />
                      <AvatarFallback className="bg-emerald text-primary-foreground text-2xl font-display font-bold">
                        {initials || "BB"}
                      </AvatarFallback>
                    </Avatar>

                    <h3 className="font-display text-lg font-semibold text-foreground mb-1">
                      {trabalhador.name}
                    </h3>
                    <div className="flex items-center justify-center gap-1.5 text-sm text-muted-foreground mb-3">
                      <Mail className="w-3.5 h-3.5 text-emerald" />
                      {trabalhador.email}
                    </div>

                    <div className="flex items-center justify-center gap-2">
                      <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-emerald/10 text-emerald text-xs font-medium">
                        <Shield className="w-3.5 h-3.5" />
                        {trabalhador.row ? "Trabalhador" : "Cliente"}
                      </span>
                      <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-muted text-muted-foreground text-xs font-medium">
                        ⭐ {trabalhador.avaliation || 0}
                      </span>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          )}
        </div>
      </section>
    </div>
  );
};

export default Trabalhadores;
