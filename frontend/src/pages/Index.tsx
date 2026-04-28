import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Briefcase, Clock, Users, ArrowRight, Zap, Shield, Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import Navbar from "@/components/Navbar";
import heroPattern from "@/assets/hero-pattern.jpg";

const features = [
  {
    icon: Clock,
    title: "Trabalhos Rápidos",
    description: "Encontre bicos e trabalhos de curto prazo na sua região em minutos.",
  },
  {
    icon: Zap,
    title: "Conexão Instantânea",
    description: "Conecte-se diretamente com quem precisa do seu serviço.",
  },
  {
    icon: Shield,
    title: "Segurança",
    description: "Perfis verificados e avaliações para sua tranquilidade.",
  },
  {
    icon: Star,
    title: "Reputação",
    description: "Construa sua reputação a cada trabalho concluído com sucesso.",
  },
];

const stats = [
  { value: "500+", label: "Bicos Disponíveis" },
  { value: "1.2k", label: "Trabalhadores" },
  { value: "98%", label: "Satisfação" },
];

const Index = () => {
  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      {/* Hero */}
      <section className="relative min-h-screen flex items-center overflow-hidden">
        <div className="absolute inset-0">
          <img src={heroPattern} alt="" className="w-full h-full object-cover opacity-40" />
          <div className="absolute inset-0 bg-hero-gradient opacity-90" />
        </div>

        <div className="container mx-auto px-4 relative z-10 pt-20">
          <div className="max-w-3xl">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7 }}
            >
              <span className="inline-block px-4 py-1.5 rounded-full bg-emerald/20 text-emerald-glow font-medium text-sm mb-6 border border-emerald/30">
                🚀 Plataforma de trabalhos rápidos
              </span>
              <h1 className="font-display text-5xl md:text-7xl font-bold text-primary-foreground leading-tight mb-6">
                Encontre seu próximo{" "}
                <span className="text-gradient-emerald">bico</span>{" "}
                agora mesmo
              </h1>
              <p className="text-lg md:text-xl text-primary-foreground/70 mb-8 max-w-xl">
                Conectamos quem precisa de serviços rápidos com profissionais disponíveis.
                Simples, rápido e seguro.
              </p>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.3 }}
              className="flex flex-col sm:flex-row gap-4"
            >
              <Link to="/vagas">
                <Button variant="hero" size="lg" className="text-base px-8 py-6">
                  Ver Vagas <ArrowRight className="ml-2 w-5 h-5" />
                </Button>
              </Link>
              <Link to="/login">
                <Button variant="heroOutline" size="lg" className="text-base px-8 py-6">
                  Criar Conta
                </Button>
              </Link>
            </motion.div>

            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.6 }}
              className="flex gap-10 mt-14"
            >
              {stats.map((stat) => (
                <div key={stat.label}>
                  <p className="font-display text-3xl font-bold text-emerald-glow">{stat.value}</p>
                  <p className="text-sm text-primary-foreground/50">{stat.label}</p>
                </div>
              ))}
            </motion.div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-24 bg-background">
        <div className="container mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="font-display text-4xl font-bold text-foreground mb-4">
              Por que escolher o{" "}
              <span className="text-emerald">Bicando Bicos</span>?
            </h2>
            <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
              Nossa plataforma foi pensada para facilitar a conexão entre quem precisa
              e quem oferece serviços de curto prazo.
            </p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {features.map((feature, i) => (
              <motion.div
                key={feature.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="group p-6 rounded-xl bg-card border border-border hover:border-emerald/40 transition-all duration-300 hover:shadow-lg"
              >
                <div className="w-12 h-12 rounded-lg bg-emerald/10 flex items-center justify-center mb-4 group-hover:bg-emerald/20 transition-colors">
                  <feature.icon className="w-6 h-6 text-emerald" />
                </div>
                <h3 className="font-display text-lg font-semibold text-foreground mb-2">
                  {feature.title}
                </h3>
                <p className="text-muted-foreground text-sm">{feature.description}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-24 bg-hero-gradient relative overflow-hidden">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] rounded-full bg-emerald blur-[150px]" />
        </div>
        <div className="container mx-auto px-4 relative z-10 text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <h2 className="font-display text-4xl md:text-5xl font-bold text-primary-foreground mb-6">
              Pronto para começar?
            </h2>
            <p className="text-primary-foreground/70 text-lg mb-8 max-w-xl mx-auto">
              Cadastre-se gratuitamente e comece a encontrar oportunidades de trabalho hoje mesmo.
            </p>
            <Link to="/login">
              <Button variant="hero" size="lg" className="text-base px-10 py-6 animate-pulse-glow">
                Começar Agora <ArrowRight className="ml-2 w-5 h-5" />
              </Button>
            </Link>
          </motion.div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-navy py-12 border-t border-emerald/10">
        <div className="container mx-auto px-4">
          <div className="flex flex-col md:flex-row justify-between items-center gap-6">
            <div className="flex items-center gap-2">
              <Briefcase className="w-5 h-5 text-emerald" />
              <span className="font-display text-lg font-bold text-primary-foreground">
                Bicando <span className="text-emerald-glow">Bicos</span>
              </span>
            </div>
            <div className="flex gap-6 text-primary-foreground/50 text-sm">
              <Link to="/vagas" className="hover:text-emerald-glow transition-colors">Vagas</Link>
              <Link to="/sobre" className="hover:text-emerald-glow transition-colors">Sobre Nós</Link>
              <Link to="/login" className="hover:text-emerald-glow transition-colors">Login</Link>
            </div>
            <p className="text-primary-foreground/30 text-sm">
              © 2025 Bicando Bicos. Todos os direitos reservados.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Index;
