import { useEffect, useState } from "react";
import { Mail, MapPin, Phone, Shield, Star, Building2, Wrench, CircleDot, User as UserIcon, CheckCircle2, MessageCircle } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { useAuth } from "@/auth/AuthContext";
import { formatarPrecoHora, capitalizarTag } from "@/lib/jobTags";

type PerfilPublico = {
  _id: string;
  name: string;
  email: string;
  avatar?: string;
  tipo?: string;
  bio?: string;
  contato?: string;
  area?: string;
  localidade?: string;
  disponibilidade?: "disponivel" | "ocupado";
  avaliation?: number;
  jobTags?: Array<{ _id: string; tag: string; price: number }>;
};

type VerPerfilDialogProps = {
  /** Id do usuário a exibir; null mantém o dialog fechado. */
  userId: string | null;
  onOpenChange: (open: boolean) => void;
  /**
   * Ação opcional de contratar — só passada quando o dialog é aberto a partir da lista de
   * candidatos de um trabalho específico (empresa vendo um candidato).
   */
  contratar?: {
    podeContratar: boolean;
    jaContratado: boolean;
    contratando: boolean;
    onContratar: () => void;
  };
  /** Chamado ao clicar em "Conversar" — abre o chat com esse usuário. Omitido = botão some. */
  onIniciarConversa?: (userId: string, nome: string, avatar?: string) => void;
};

// Dialog somente leitura com o perfil público de um usuário — reutilizado na vitrine
// de trabalhadores e na lista de candidatos de um trabalho (área da empresa).
// Busca os dados por id porque quem abre o dialog nem sempre tem o perfil completo
// em mãos (ex.: candidatos de um trabalho só trazem nome/avatar/contato).
const VerPerfilDialog = ({ userId, onOpenChange, contratar, onIniciarConversa }: VerPerfilDialogProps) => {
  const { user: usuarioLogado } = useAuth();
  const [perfil, setPerfil] = useState<PerfilPublico | null>(null);
  const [carregando, setCarregando] = useState(false);
  const [erro, setErro] = useState("");

  useEffect(() => {
    if (!userId) {
      setPerfil(null);
      setErro("");
      return;
    }
    let ativo = true;
    setCarregando(true);
    setErro("");
    fetch(`/auth/users/${userId}`)
      .then((res) => {
        if (!res.ok) throw new Error("Erro ao buscar perfil");
        return res.json();
      })
      .then((data) => {
        if (ativo) setPerfil(data);
      })
      .catch(() => {
        if (ativo) setErro("Não foi possível carregar esse perfil.");
      })
      .finally(() => {
        if (ativo) setCarregando(false);
      });
    return () => { ativo = false; };
  }, [userId]);

  const iniciais = (perfil?.name || "")
    .split(" ")
    .map((p) => p[0])
    .filter(Boolean)
    .slice(0, 2)
    .join("")
    .toUpperCase();

  const ehEmpresa = perfil?.tipo === "empresa";

  return (
    <Dialog open={userId !== null} onOpenChange={onOpenChange}>
      <DialogContent className="w-[92vw] sm:w-[60vw] sm:max-w-[520px] max-h-[85vh] overflow-y-auto border-2 border-emerald/60 shadow-glow">
        <DialogHeader>
          <DialogTitle className="sr-only">Perfil</DialogTitle>
          <DialogDescription className="sr-only">Detalhes do perfil público do usuário</DialogDescription>
        </DialogHeader>

        {carregando && (
          <div className="text-center py-10 text-muted-foreground">
            <UserIcon className="w-10 h-10 mx-auto mb-3 opacity-30 animate-pulse" />
            <p>Carregando perfil...</p>
          </div>
        )}

        {!carregando && erro && (
          <div className="text-center py-10 text-muted-foreground">
            <p>{erro}</p>
          </div>
        )}

        {!carregando && perfil && (
          <div className="space-y-5">
            <div className="flex flex-col items-center text-center">
              <Avatar className="w-20 h-20 mb-3 ring-4 ring-emerald/20">
                <AvatarImage src={perfil.avatar || undefined} alt={perfil.name} />
                <AvatarFallback className="bg-emerald text-primary-foreground text-2xl font-display font-bold">
                  {iniciais || "BB"}
                </AvatarFallback>
              </Avatar>
              <h2 className="font-display text-xl font-bold text-foreground">{perfil.name}</h2>
              <div className="flex items-center gap-1.5 text-sm text-muted-foreground mt-1">
                <Mail className="w-3.5 h-3.5 text-emerald" /> {perfil.email}
              </div>
              {perfil.localidade && (
                <div className="flex items-center gap-1.5 text-sm text-muted-foreground mt-1">
                  <MapPin className="w-3.5 h-3.5 text-emerald" /> {perfil.localidade}
                </div>
              )}

              <div className="flex items-center justify-center gap-2 flex-wrap mt-3">
                <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-emerald/10 text-emerald text-xs font-medium">
                  {ehEmpresa ? <Building2 className="w-3.5 h-3.5" /> : <Wrench className="w-3.5 h-3.5" />}
                  {ehEmpresa ? "Empresa / Cliente" : "Trabalhador"}
                </span>
                <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-muted text-muted-foreground text-xs font-medium">
                  <Star className="w-3.5 h-3.5" /> {perfil.avaliation || 0}
                </span>
                {perfil.area && (
                  <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-muted text-muted-foreground text-xs font-medium">
                    {perfil.area}
                  </span>
                )}
                {!ehEmpresa && (
                  <span
                    className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-medium ${
                      perfil.disponibilidade === "ocupado"
                        ? "bg-muted text-muted-foreground"
                        : "bg-emerald/10 text-emerald"
                    }`}
                  >
                    <CircleDot className="w-3.5 h-3.5" />
                    {perfil.disponibilidade === "ocupado" ? "Ocupado" : "Disponível"}
                  </span>
                )}
              </div>
            </div>

            {perfil.bio && (
              <div>
                <p className="text-sm font-medium text-foreground mb-1 flex items-center gap-1.5">
                  <Shield className="w-4 h-4 text-emerald" /> Sobre
                </p>
                <p className="text-sm text-muted-foreground whitespace-pre-line">{perfil.bio}</p>
              </div>
            )}

            {perfil.contato && (
              <p className="text-sm text-muted-foreground flex items-center gap-1.5">
                <Phone className="w-4 h-4 text-emerald" /> {perfil.contato}
              </p>
            )}

            {perfil.jobTags && perfil.jobTags.length > 0 && (
              <div>
                <p className="text-sm font-medium text-foreground mb-2">Serviços</p>
                <div className="flex flex-wrap gap-2">
                  {perfil.jobTags.map((jt) => (
                    <span
                      key={jt._id}
                      className="px-2.5 py-1 rounded-full bg-emerald/10 text-emerald text-xs font-medium border border-emerald/30"
                    >
                      {capitalizarTag(jt.tag)} · R$ {formatarPrecoHora(jt.price)}/hora
                    </span>
                  ))}
                </div>
              </div>
            )}

            {onIniciarConversa && usuarioLogado && perfil._id !== usuarioLogado.id && (
              <Button
                variant="outline"
                className="w-full gap-2"
                onClick={() => onIniciarConversa(perfil._id, perfil.name, perfil.avatar)}
              >
                <MessageCircle className="w-4 h-4" /> Conversar
              </Button>
            )}

            {contratar && (
              <div className="pt-2 border-t border-border">
                {contratar.jaContratado ? (
                  <div className="flex items-center justify-center gap-2 text-emerald font-medium text-sm py-2">
                    <CheckCircle2 className="w-5 h-5" /> Contratado para este trabalho
                  </div>
                ) : contratar.podeContratar ? (
                  <Button
                    variant="hero"
                    className="w-full mt-3"
                    size="lg"
                    onClick={contratar.onContratar}
                    disabled={contratar.contratando}
                  >
                    {contratar.contratando ? "Contratando..." : "Contratar"}
                  </Button>
                ) : (
                  <p className="text-sm text-muted-foreground text-center py-2">
                    Esta vaga já foi preenchida por outro candidato.
                  </p>
                )}
              </div>
            )}
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
};

export default VerPerfilDialog;
