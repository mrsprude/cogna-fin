// Cartões de resumo lado a lado, com barra colorida na lateral. No celular,
// deslizam para o lado. A cor nunca informa sozinha: o título diz o que é.

export type CartaoResumo = {
  titulo: string;
  valor: string;
  detalhe: string;
  cor: "azul" | "vermelho" | "amarelo" | "verde" | "roxo" | "cinza";
};

export function CartoesResumo({ cartoes, rotulo }: { cartoes: CartaoResumo[]; rotulo: string }) {
  if (cartoes.length === 0) return null;
  return (
    <ul className="resumos" aria-label={rotulo} tabIndex={0}>
      {cartoes.map((c) => (
        <li key={c.titulo} className={`resumo-cartao ${c.cor}`}>
          <strong>{c.titulo}</strong>
          <div>
            <span className="num">{c.valor}</span>
            {c.detalhe}
          </div>
        </li>
      ))}
    </ul>
  );
}
