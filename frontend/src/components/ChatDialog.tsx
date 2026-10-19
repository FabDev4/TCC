import { useEffect, useRef, useState } from "react";
import { Send, MessageCircle } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { useAuth } from "@/auth/AuthContext";
import type { Mensagem } from "@/lib/mensagens";

// Enquanto a conversa está aberta, verifica mensagens novas com mais frequência que o
// polling de notificações (30s) — aqui a expectativa é de troca quase em tempo real.
const INTERVALO_POLL_MENSAGENS_MS = 4000;

type ChatDialogProps = {
  /** Id do usuário com quem conversar; null mantém o dialog fechado. */
  comUserId: string | null;
  nomeContato?: string;
  avatarContato?: string;
  onOpenChange: (open: boolean) => void;
  /** Chamado após enviar uma mensagem com sucesso — usado para atualizar a lista de conversas. */
  onEnviada?: () => void;
};

const ChatDialog = ({ comUserId, nomeContato, avatarContato, onOpenChange, onEnviada }: ChatDialogProps) => {
  const { token, user } = useAuth();
  const [mensagens, setMensagens] = useState<Mensagem[]>([]);
  const [carregando, setCarregando] = useState(false);
  const [texto, setTexto] = useState("");
  const [enviando, setEnviando] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  const buscarMensagens = async (mostrarLoading: boolean) => {
    if (!comUserId || !token) return;
    if (mostrarLoading) setCarregando(true);
    try {
      const res = await fetch(`/mensagens/${comUserId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) return;
      const data: Mensagem[] = await res.json();
      setMensagens(data);
    } catch (err) {
      console.error("Erro ao buscar mensagens:", err);
    } finally {
      if (mostrarLoading) setCarregando(false);
    }
  };

  useEffect(() => {
    if (!comUserId) {
      setMensagens([]);
      return;
    }
    buscarMensagens(true);
    const intervalo = setInterval(() => buscarMensagens(false), INTERVALO_POLL_MENSAGENS_MS);
    return () => clearInterval(intervalo);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [comUserId, token]);

  useEffect(() => {
    scrollRef.current?.scrollIntoView({ block: "end" });
  }, [mensagens]);

  const handleEnviar = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!comUserId || enviando || !texto.trim()) return;
    setEnviando(true);
    try {
      const res = await fetch(`/mensagens/${comUserId}`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ conteudo: texto.trim() }),
      });
      if (!res.ok) return;
      const nova: Mensagem = await res.json();
      setMensagens((prev) => [...prev, nova]);
      setTexto("");
      onEnviada?.();
    } catch (err) {
      console.error("Erro ao enviar mensagem:", err);
    } finally {
      setEnviando(false);
    }
  };

  const iniciais = (nomeContato || "")
    .split(" ")
    .map((p) => p[0])
    .filter(Boolean)
    .slice(0, 2)
    .join("")
    .toUpperCase();

  return (
    <Dialog open={comUserId !== null} onOpenChange={onOpenChange}>
      <DialogContent className="w-[92vw] sm:w-[60vw] sm:max-w-[480px] h-[70vh] flex flex-col border-2 border-emerald/60 shadow-glow p-0 gap-0">
        <DialogHeader className="p-4 border-b border-border">
          <DialogTitle className="flex items-center gap-2">
            <Avatar className="w-8 h-8">
              <AvatarImage src={avatarContato || undefined} alt={nomeContato || "Usuário"} />
              <AvatarFallback className="bg-emerald text-primary-foreground text-xs font-bold">
                {iniciais || "BB"}
              </AvatarFallback>
            </Avatar>
            {nomeContato || "Conversa"}
          </DialogTitle>
          <DialogDescription className="sr-only">Chat com {nomeContato || "usuário"}</DialogDescription>
        </DialogHeader>

        <ScrollArea className="flex-1 px-4">
          <div className="py-4 space-y-3">
            {carregando ? (
              <div className="text-center py-10 text-muted-foreground">
                <MessageCircle className="w-10 h-10 mx-auto mb-3 opacity-30 animate-pulse" />
                <p>Carregando conversa...</p>
              </div>
            ) : mensagens.length === 0 ? (
              <div className="text-center py-10 text-muted-foreground">
                <MessageCircle className="w-10 h-10 mx-auto mb-3 opacity-30" />
                <p>Nenhuma mensagem ainda. Diga oi!</p>
              </div>
            ) : (
              mensagens.map((m) => {
                const minha = m.remetente === user?.id;
                return (
                  <div key={m._id} className={`flex ${minha ? "justify-end" : "justify-start"}`}>
                    <div
                      className={`max-w-[75%] rounded-2xl px-4 py-2 text-sm ${
                        minha
                          ? "bg-emerald text-primary-foreground rounded-br-sm"
                          : "bg-muted text-foreground rounded-bl-sm"
                      }`}
                    >
                      <p className="whitespace-pre-line break-words">{m.conteudo}</p>
                      <p className={`text-[10px] mt-1 ${minha ? "text-primary-foreground/70" : "text-muted-foreground"}`}>
                        {new Date(m.createdAt).toLocaleString("pt-BR", { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" })}
                      </p>
                    </div>
                  </div>
                );
              })
            )}
            <div ref={scrollRef} />
          </div>
        </ScrollArea>

        <form onSubmit={handleEnviar} className="p-4 border-t border-border flex gap-2">
          <Input
            value={texto}
            onChange={(e) => setTexto(e.target.value)}
            placeholder="Escreva uma mensagem..."
            disabled={enviando}
          />
          <Button type="submit" variant="hero" size="icon" disabled={enviando || !texto.trim()}>
            <Send className="w-4 h-4" />
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default ChatDialog;
