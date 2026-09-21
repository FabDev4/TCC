// Tipos e constantes compartilhados entre as telas que lidam com trabalhos (bicos):
// User.tsx (criar/gerenciar), Vagas.tsx (vitrine pública) e o CriarTrabalhoDialog.

export type Trabalho = {
  _id: string;
  titulo: string;
  descricao: string;
  requisitos?: string;
  categoria?: string;
  local?: string;
  valor?: string;
  urgente?: boolean;
  dataHora?: string;
  status?: string;
  publicante?: {
    _id: string;
    name: string;
    avatar?: string;
    bio?: string;
    contato?: string;
    tipo?: string;
  };
  candidatos?: Array<{ _id: string; name?: string; avatar?: string; contato?: string; bio?: string }>;
  contratado?: { _id: string; name?: string; avatar?: string } | null;
  createdAt?: string;
};

export const categoriasTrabalho = [
  "Construção", "Eventos", "Montagem", "Limpeza", "Elétrica", "Animais", "Informática", "Outros",
] as const;

export type NovoTrabalhoForm = {
  titulo: string;
  descricao: string;
  requisitos: string;
  categoria: string;
  local: string;
  valor: string;
  urgente: boolean;
  dataHora: string;
};

export const novoTrabalhoInicial: NovoTrabalhoForm = {
  titulo: "",
  descricao: "",
  requisitos: "",
  categoria: "Outros",
  local: "",
  valor: "",
  urgente: false,
  dataHora: "",
};
