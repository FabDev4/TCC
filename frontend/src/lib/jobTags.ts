// Constantes e helpers compartilhados entre as telas que lidam com os serviços (jobTags)
// que o trabalhador oferece: User.tsx (cadastro) e Trabalhadores.tsx (vitrine pública).

// Valor por hora máximo: 7 dígitos, ex.: 99.999,99
export const PRECO_HORA_MAXIMO = 99999.99;
export const PRECO_HORA_MAXIMO_FORMATADO = "R$ 99.999,99";

// Quantos serviços aparecem no card público — mais que isso deixa o card desorganizado.
export const MAX_SERVICOS_VITRINE = 5;

export function formatarPrecoHora(price: number): string {
  return price.toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

// Deixa a primeira letra de cada palavra maiúscula, só para exibição
// (o valor cadastrado pelo trabalhador é mantido como digitado).
export function capitalizarTag(tag: string): string {
  return tag
    .split(" ")
    .map((palavra) => (palavra ? palavra.charAt(0).toUpperCase() + palavra.slice(1) : palavra))
    .join(" ");
}
