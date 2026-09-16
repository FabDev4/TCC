import { useState } from "react";
import { Briefcase } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { toast } from "@/components/ui/sonner";
import { categoriasTrabalho, novoTrabalhoInicial, type NovoTrabalhoForm } from "@/lib/trabalhos";

type CriarTrabalhoDialogProps = {
  /** Controla se o dialog está aberto (componente controlado pelo pai). */
  open: boolean;
  /** Chamado quando o dialog deve abrir/fechar (X, Esc ou clique fora). */
  onOpenChange: (open: boolean) => void;
  /** Token JWT do usuário logado (empresa/cliente), usado no POST /trabalhos. */
  token: string;
  /** Chamado após criar o trabalho com sucesso, para o pai recarregar a lista. */
  onCriado: () => void;
};

// Formata "2026-09-16" (formato do <input type="date">) para "16/09/2026"
function formatarDataBr(isoDate: string): string {
  const [ano, mes, dia] = isoDate.split("-");
  if (!ano || !mes || !dia) return isoDate;
  return `${dia}/${mes}/${ano}`;
}

// Modal de criação de trabalho (bico). Reutilizado tanto na área do usuário (aba de perfil)
// quanto na página de Vagas — sempre para usuários do tipo empresa/cliente.
const CriarTrabalhoDialog = ({ open, onOpenChange, token, onCriado }: CriarTrabalhoDialogProps) => {
  const [form, setForm] = useState<NovoTrabalhoForm>(novoTrabalhoInicial);
  const [criando, setCriando] = useState(false);

  // Dia e hora são escolhidos em dois campos nativos (data, depois hora) e combinados
  // num texto só (ex.: "16/09/2026 às 14:30") guardado em form.dataHora para o backend.
  const [dia, setDia] = useState("");
  const [hora, setHora] = useState("");
  const hojeISO = new Date().toISOString().split("T")[0];

  const atualizarDiaHora = (novoDia: string, novaHora: string) => {
    setDia(novoDia);
    setHora(novaHora);
    if (!novoDia) {
      setForm((f) => ({ ...f, dataHora: "" }));
      return;
    }
    const dataFormatada = formatarDataBr(novoDia);
    setForm((f) => ({ ...f, dataHora: novaHora ? `${dataFormatada} às ${novaHora}` : dataFormatada }));
  };

  const resetFormulario = () => {
    setForm(novoTrabalhoInicial);
    setDia("");
    setHora("");
  };

  const fecharSemPerderDigitacao = (next: boolean) => {
    // Evita fechar o modal sem querer enquanto a requisição está em andamento.
    if (criando) return;
    onOpenChange(next);
  };

  const handleSubmit = async (e: React.FormEvent) => {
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
      if (!res.ok) {
        toast.error(data.message || "Erro ao criar trabalho");
        return;
      }

      toast.success("Trabalho criado com sucesso!");
      resetFormulario();
      onOpenChange(false);
      onCriado();
    } catch (err) {
      console.error(err);
      toast.error("Não foi possível conectar ao servidor");
    } finally {
      setCriando(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={fecharSemPerderDigitacao}>
      {/* w/h em vw/vh cobrem ~70% da tela em telas médias/grandes; em telas pequenas
          o modal ocupa quase a largura toda para não ficar apertado, com rolagem interna. */}
      <DialogContent className="w-[92vw] sm:w-[70vw] sm:max-w-[70vw] max-h-[85vh] overflow-y-auto border-2 border-emerald/60 shadow-glow">
        <DialogHeader>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-emerald/10 flex items-center justify-center shrink-0">
              <Briefcase className="w-5 h-5 text-emerald" />
            </div>
            <div>
              <DialogTitle className="font-display text-xl text-foreground">Criar novo trabalho</DialogTitle>
              <DialogDescription>
                Publique um bico para que trabalhadores possam se candidatar.
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="dlg-titulo">Título *</Label>
              <Input
                id="dlg-titulo"
                value={form.titulo}
                onChange={(e) => setForm({ ...form, titulo: e.target.value })}
                placeholder="Ex.: Pintor Residencial"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="dlg-categoria">Categoria</Label>
              <select
                id="dlg-categoria"
                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                value={form.categoria}
                onChange={(e) => setForm({ ...form, categoria: e.target.value })}
              >
                {categoriasTrabalho.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>
            <div className="space-y-2 md:col-span-2">
              <Label htmlFor="dlg-descricao">Descrição *</Label>
              <Textarea
                id="dlg-descricao"
                value={form.descricao}
                onChange={(e) => setForm({ ...form, descricao: e.target.value })}
                placeholder="Descreva o trabalho que precisa"
                rows={3}
              />
            </div>
            <div className="space-y-2 md:col-span-2">
              <Label htmlFor="dlg-requisitos">Requisitos</Label>
              <Textarea
                id="dlg-requisitos"
                value={form.requisitos}
                onChange={(e) => setForm({ ...form, requisitos: e.target.value })}
                placeholder="O que o trabalhador precisa ter/saber"
                rows={2}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="dlg-local">Localização</Label>
              <Input
                id="dlg-local"
                value={form.local}
                onChange={(e) => setForm({ ...form, local: e.target.value })}
                placeholder="Cidade, SP"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="dlg-valor">Valor a ganhar</Label>
              <Input
                id="dlg-valor"
                type="text"
                inputMode="text"
                autoComplete="off"
                value={form.valor}
                onChange={(e) => setForm({ ...form, valor: e.target.value })}
                placeholder="R$ 200 ou A combinar"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="dlg-dia">Dia</Label>
              <Input
                id="dlg-dia"
                type="date"
                min={hojeISO}
                value={dia}
                onChange={(e) => atualizarDiaHora(e.target.value, hora)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="dlg-hora">Hora</Label>
              <Input
                id="dlg-hora"
                type="time"
                value={hora}
                onChange={(e) => atualizarDiaHora(dia, e.target.value)}
                disabled={!dia}
              />
              <p className="text-xs text-muted-foreground">
                {dia ? "" : "Escolha o dia primeiro para depois definir a hora."}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <Switch
                id="dlg-urgente"
                checked={form.urgente}
                onCheckedChange={(v) => setForm({ ...form, urgente: v })}
              />
              <Label htmlFor="dlg-urgente">Marcar como urgente</Label>
            </div>
          </div>

          <Button variant="hero" className="w-full" size="lg" type="submit" disabled={criando}>
            {criando ? "Publicando..." : "Publicar Trabalho"}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default CriarTrabalhoDialog;
