// Tipo compartilhado entre o sino da Navbar e a área de notificações no perfil (User.tsx).

export type Notificacao = {
  _id: string;
  tipo: string;
  mensagem: string;
  link?: string;
  lida: boolean;
  createdAt: string;
  /** Usuário que gerou a notificação (ex.: quem se candidatou) — nem toda notificação tem. */
  remetente?: string;
  /** Trabalho relacionado, quando aplicável (ex.: candidatura, contratação). */
  trabalho?: string;
};
