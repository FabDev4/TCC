// Tipos compartilhados do chat (mensagens diretas entre dois usuários).

export type Mensagem = {
  _id: string;
  remetente: string;
  destinatario: string;
  conteudo: string;
  lida: boolean;
  createdAt: string;
};

export type ConversaResumo = {
  usuario: {
    _id: string;
    name: string;
    avatar?: string;
    tipo?: string;
  };
  ultimaMensagem: string;
  ultimaData: string;
  naoLidas: number;
};
