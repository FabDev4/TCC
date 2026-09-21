import { Briefcase, MapPin, Clock, DollarSign, Phone, ClipboardList } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import type { Trabalho } from "@/lib/trabalhos";

type VerTrabalhoDialogProps = {
  /** Trabalho a exibir; null mantém o dialog fechado (evita "piscar" vazio ao fechar). */
  trabalho: Trabalho | null;
  onOpenChange: (open: boolean) => void;
  /** Se deve mostrar o botão de candidatura (usuário logado, trabalhador, não é o dono). */
  podeCandidatar: boolean;
  jaCandidatado: boolean;
  candidatando: boolean;
  onCandidatar: () => void;
};

// Dialog somente leitura com os detalhes completos de um bico — usado em /vagas
// quando o usuário clica em "Ver mais" num card resumido.
const VerTrabalhoDialog = ({
  trabalho,
  onOpenChange,
  podeCandidatar,
  jaCandidatado,
  candidatando,
  onCandidatar,
}: VerTrabalhoDialogProps) => {
  const publicanteIniciais = (trabalho?.publicante?.name || "")
    .split(" ")
    .map((p) => p[0])
    .filter(Boolean)
    .slice(0, 2)
    .join("")
    .toUpperCase();

  return (
    <Dialog open={trabalho !== null} onOpenChange={onOpenChange}>
      <DialogContent className="w-[92vw] sm:w-[70vw] sm:max-w-[70vw] max-h-[85vh] overflow-y-auto border-2 border-emerald/60 shadow-glow">
        {trabalho && (
          <>
            <DialogHeader>
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-lg bg-emerald/10 flex items-center justify-center shrink-0">
                  <Briefcase className="w-5 h-5 text-emerald" />
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <DialogTitle className="font-display text-xl text-foreground">{trabalho.titulo}</DialogTitle>
                    {trabalho.urgente && (
                      <Badge className="bg-destructive/10 text-destructive border-destructive/20 text-xs">Urgente</Badge>
                    )}
                  </div>
                  <DialogDescription>{trabalho.categoria || "Outros"}</DialogDescription>
                </div>
              </div>
            </DialogHeader>

            <div className="space-y-5">
              <div className="flex flex-wrap gap-x-5 gap-y-2 text-sm text-muted-foreground">
                {trabalho.local && (
                  <span className="flex items-center gap-1.5"><MapPin className="w-4 h-4 text-emerald" /> {trabalho.local}</span>
                )}
                {trabalho.dataHora && (
                  <span className="flex items-center gap-1.5"><Clock className="w-4 h-4 text-emerald" /> {trabalho.dataHora}</span>
                )}
                {trabalho.valor && (
                  <span className="flex items-center gap-1.5"><DollarSign className="w-4 h-4 text-emerald" /> {trabalho.valor}</span>
                )}
              </div>

              <div>
                <p className="text-sm font-medium text-foreground mb-1">Descrição</p>
                <p className="text-sm text-muted-foreground whitespace-pre-line">{trabalho.descricao}</p>
              </div>

              {trabalho.requisitos && (
                <div>
                  <p className="text-sm font-medium text-foreground mb-1 flex items-center gap-1.5">
                    <ClipboardList className="w-4 h-4 text-emerald" /> Requisitos
                  </p>
                  <p className="text-sm text-muted-foreground whitespace-pre-line">{trabalho.requisitos}</p>
                </div>
              )}

              {trabalho.publicante?.name && (
                <div className="rounded-xl border border-border bg-muted/30 p-4">
                  <p className="text-sm font-medium text-foreground mb-3">Publicado por</p>
                  <div className="flex items-center gap-3">
                    <Avatar className="w-11 h-11">
                      <AvatarImage src={trabalho.publicante.avatar || undefined} alt={trabalho.publicante.name} />
                      <AvatarFallback className="bg-emerald text-primary-foreground text-sm font-bold">
                        {publicanteIniciais || "BB"}
                      </AvatarFallback>
                    </Avatar>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-foreground truncate">{trabalho.publicante.name}</p>
                      {trabalho.publicante.bio && (
                        <p className="text-xs text-muted-foreground line-clamp-2 mt-0.5">{trabalho.publicante.bio}</p>
                      )}
                    </div>
                  </div>
                  {trabalho.publicante.contato && (
                    <p className="text-xs text-muted-foreground flex items-center gap-1.5 mt-3">
                      <Phone className="w-3.5 h-3.5 text-emerald" /> {trabalho.publicante.contato}
                    </p>
                  )}
                </div>
              )}

              {podeCandidatar && (
                <Button
                  variant="hero"
                  className="w-full"
                  size="lg"
                  onClick={onCandidatar}
                  disabled={jaCandidatado || candidatando}
                >
                  {jaCandidatado ? "Candidatura enviada" : candidatando ? "Enviando..." : "Candidatar-se"}
                </Button>
              )}
            </div>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
};

export default VerTrabalhoDialog;
