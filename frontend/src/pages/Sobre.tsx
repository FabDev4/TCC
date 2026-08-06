import { motion } from "framer-motion";
import { Target, Heart, Lightbulb, Users } from "lucide-react";
import Navbar from "@/components/Navbar";

const criadores = [
  { nome: "Luiz Henrique", papel: "Desenvolvedor Front-end", bio: "Apaixonado por tecnologia e inovação social." },
  { nome: "Fabrício Rodrígues", papel: "Desenvolvedor Front-end", bio: "Focado em criar experiências intuitivas e acessíveis." },
  { nome: "João Pedro", papel: "Desenvolvedor Back-end", bio: "Integração da parte Gráfica com a funcional." },
  { nome: "Kauã Alexandre", papel: "Desenvolvedor Back-end", bio: "Integração da parte Gráfica com a funcional." },
  { nome: "Anne Cristini", papel: "Documentação técnica", bio: "Analisa e documenta a parte técnica/teórica do projeto." },
{ nome: "Nattan Medeiros", papel: "Pesquisador de campo e Documentação", bio: "Realiza pesquisa de campo e contribui com a documentação e o desenvolvimento do artigo científico do projeto." }
];

const valores = [
  { icon: Target, titulo: "Missão", desc: "Conectar pessoas que buscam trabalhos rápidos com quem precisa de serviços de curto prazo, promovendo oportunidades acessíveis." },
  { icon: Lightbulb, titulo: "Visão", desc: "Ser a principal plataforma de trabalhos temporários do Brasil, transformando a forma como as pessoas encontram oportunidades." },
  { icon: Heart, titulo: "Valores", desc: "Transparência, acessibilidade, respeito e compromisso com a comunidade estão no centro de tudo que fazemos." },
];

const Sobre = () => {
  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      {/* Header */}
      <section className="pt-24 bg-hero-gradient py-20">
        <div className="container mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="max-w-3xl"
          >
            <h1 className="font-display text-4xl md:text-5xl font-bold text-primary-foreground mb-4">
              Sobre o <span className="text-emerald-glow">Bicando Bicos</span>
            </h1>
            <p className="text-primary-foreground/70 text-lg">
              Nascemos de um projeto acadêmico (TCC) com o objetivo de resolver um problema real:
              a dificuldade de encontrar trabalhos de curto prazo e conectar profissionais a quem precisa de serviços rápidos.
            </p>
          </motion.div>
        </div>
      </section>

      {/* Missão, Visão, Valores */}
      <section className="py-20">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {valores.map((item, i) => (
              <motion.div
                key={item.titulo}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.15 }}
                className="text-center p-8 rounded-xl bg-card border border-border"
              >
                <div className="w-14 h-14 rounded-xl bg-emerald/10 flex items-center justify-center mx-auto mb-4">
                  <item.icon className="w-7 h-7 text-emerald" />
                </div>
                <h3 className="font-display text-xl font-bold text-foreground mb-3">{item.titulo}</h3>
                <p className="text-muted-foreground text-sm leading-relaxed">{item.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Sobre o Projeto */}
      <section className="py-20 bg-muted/50">
        <div className="container mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="max-w-3xl mx-auto text-center"
          >
            <h2 className="font-display text-3xl font-bold text-foreground mb-6">O Projeto</h2>
            <p className="text-muted-foreground leading-relaxed mb-4">
              O <strong className="text-foreground">Bicando Bicos</strong> é um projeto desenvolvido como
              Trabalho de Conclusão de Curso (TCC) que visa preencher a lacuna entre pessoas que
              buscam trabalhos temporários e aquelas que precisam de serviços rápidos e pontuais.
            </p>
            <p className="text-muted-foreground leading-relaxed">
              Através de uma plataforma intuitiva e moderna, facilitamos a conexão entre prestadores de
              serviço e contratantes, promovendo a geração de renda e a solução ágil de demandas do
              dia a dia.
            </p>
          </motion.div>
        </div>
      </section>

      {/* Criadores */}
      <section className="py-20">
        <div className="container mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-12"
          >
            <h2 className="font-display text-3xl font-bold text-foreground mb-4">
              <Users className="inline w-8 h-8 text-emerald mr-2 align-middle" />
              Nosso Time
            </h2>
            <p className="text-muted-foreground">Os criadores por trás do Bicando Bicos</p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-4xl mx-auto">
            {criadores.map((pessoa, i) => (
              <motion.div
                key={pessoa.nome}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.15 }}
                className="text-center p-6 rounded-xl bg-card border border-border hover:border-emerald/40 transition-all"
              >
                {/* Imagem do criador */}
                <div className="w-20 h-20 rounded-full bg-emerald/10 flex items-center justify-center mx-auto mb-4">
                {/* Placeholder para a inicial do nome, pode ser substituído por uma imagem real */}
                  <span className="font-display text-2xl font-bold text-emerald">
                    {pessoa.nome.charAt(0)}
                  </span>
                </div>
                <h3 className="font-display text-lg font-semibold text-foreground">{pessoa.nome}</h3>
                <p className="text-emerald text-sm font-medium mb-2">{pessoa.papel}</p>
                <p className="text-muted-foreground text-sm">{pessoa.bio}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};

export default Sobre;
