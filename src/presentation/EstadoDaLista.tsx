// O que mostrar quando não há itens na tela: carregando, erro ou vazio.
// Com itens, não mostra nada.

type Props = {
  /** null = ainda não chegou. */
  lista: unknown[] | null;
  falhou: boolean;
  /** Ex.: "as dívidas" (vira "Não foi possível carregar as dívidas."). */
  oQue: string;
  vazio: string;
  /** Botão do estado vazio, para começar. */
  acao?: { rotulo: string; onClick: () => void };
};

export function EstadoDaLista({ lista, falhou, oQue, vazio, acao }: Props) {
  if (lista === null && !falhou) {
    return (
      <div aria-busy="true" aria-label={`Carregando ${oQue}`}>
        {[0, 1, 2].map((n) => <span key={n} className="esqueleto" style={{ height: 88, marginBottom: 12 }} />)}
      </div>
    );
  }
  if (lista === null) return <div className="card vazio"><p>Não foi possível carregar {oQue}.</p></div>;
  if (lista.length > 0) return null;
  return (
    <div className="card vazio">
      <p>{vazio}</p>
      {acao && <button type="button" onClick={acao.onClick}>{acao.rotulo}</button>}
    </div>
  );
}
