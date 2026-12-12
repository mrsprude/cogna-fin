"""Testes do cálculo do resumo (backend/domain/resumo.py).

Rodar na raiz do projeto:  python3 -m unittest discover tests
"""
import unittest
from datetime import date

from backend.domain.resumo import (
    Categoria,
    LinhaFluxo,
    calcular_periodo,
    calcular_resumo,
)

MERCADO = Categoria(id="c1", nome="Mercado", teto_mensal_centavos=100000)  # R$ 1.000,00
LAZER = Categoria(id="c2", nome="Lazer", teto_mensal_centavos=None)
CATEGORIAS = {"c1": MERCADO, "c2": LAZER}


def linha(mes: str, tipo: str, centavos: int, categoria: str | None = None, parcela: str | None = None) -> LinhaFluxo:
    return LinhaFluxo(mes=mes, tipo=tipo, categoria_id=categoria, parcela_id=parcela, centavos=centavos)


class TestPeriodo(unittest.TestCase):
    def test_mes(self) -> None:
        p = calcular_periodo("month", 2026, 3, 0)
        self.assertEqual(p.inicio, date(2026, 3, 1))
        self.assertEqual(p.fim, date(2026, 4, 1))
        self.assertEqual(len(p.meses), 1)

    def test_dezembro_termina_no_ano_seguinte(self) -> None:
        p = calcular_periodo("month", 2026, 12, 0)
        self.assertEqual(p.fim, date(2027, 1, 1))

    def test_primeiro_semestre(self) -> None:
        p = calcular_periodo("semester", 2026, 0, 1)
        self.assertEqual((p.inicio, p.fim), (date(2026, 1, 1), date(2026, 7, 1)))
        self.assertEqual(len(p.meses), 6)

    def test_segundo_semestre(self) -> None:
        p = calcular_periodo("semester", 2026, 0, 2)
        self.assertEqual((p.inicio, p.fim), (date(2026, 7, 1), date(2027, 1, 1)))

    def test_ano(self) -> None:
        p = calcular_periodo("year", 2026, 0, 0)
        self.assertEqual((p.inicio, p.fim), (date(2026, 1, 1), date(2027, 1, 1)))
        self.assertEqual(len(p.meses), 12)

    def test_mes_invalido(self) -> None:
        with self.assertRaises(ValueError):
            calcular_periodo("month", 2026, 13, 0)


class TestResumo(unittest.TestCase):
    def test_receitas_despesas_e_saldo(self) -> None:
        p = calcular_periodo("month", 2026, 3, 0)
        r = calcular_resumo(
            p,
            [linha("2026-03-01", "income", 500000), linha("2026-03-01", "expense", 12345, "c1")],
            CATEGORIAS,
        )
        self.assertEqual(r.receitas, 500000)
        self.assertEqual(r.despesas, 12345)
        self.assertEqual(r.saldo, 487655)

    def test_parcela_de_divida_entra_nas_despesas_do_mes_de_vencimento(self) -> None:
        p = calcular_periodo("semester", 2026, 0, 1)
        r = calcular_resumo(
            p,
            [linha("2026-02-01", "expense", 33334, parcela="p1"), linha("2026-03-01", "expense", 33333, parcela="p2")],
            CATEGORIAS,
        )
        meses = {m.mes: m for m in r.por_mes}
        self.assertEqual(meses["2026-02-01"].despesas, 33334)
        self.assertEqual(meses["2026-03-01"].despesas, 33333)
        self.assertEqual(meses["2026-01-01"].despesas, 0)
        self.assertEqual(r.parcelas_dividas, 66667)
        self.assertEqual(r.por_categoria[0].nome, "Dívidas (parcelas)")
        self.assertEqual(r.por_categoria[0].total, 66667)

    def test_teto_mensal_multiplica_pelo_numero_de_meses(self) -> None:
        r_mes = calcular_resumo(calcular_periodo("month", 2026, 3, 0), [linha("2026-03-01", "expense", 100, "c1")], CATEGORIAS)
        r_ano = calcular_resumo(calcular_periodo("year", 2026, 0, 0), [linha("2026-03-01", "expense", 100, "c1")], CATEGORIAS)
        self.assertEqual(r_mes.por_categoria[0].teto, 100000)
        self.assertEqual(r_ano.por_categoria[0].teto, 1200000)

    def test_categoria_sem_teto_e_sem_categoria(self) -> None:
        r = calcular_resumo(
            calcular_periodo("month", 2026, 3, 0),
            [linha("2026-03-01", "expense", 500, "c2"), linha("2026-03-01", "expense", 700)],
            CATEGORIAS,
        )
        nomes = {c.nome: c for c in r.por_categoria}
        self.assertIsNone(nomes["Lazer"].teto)
        self.assertEqual(nomes["Sem categoria"].total, 700)

    def test_categoria_removida(self) -> None:
        r = calcular_resumo(calcular_periodo("month", 2026, 3, 0), [linha("2026-03-01", "expense", 10, "apagada")], CATEGORIAS)
        self.assertEqual(r.por_categoria[0].nome, "Categoria removida")

    def test_categorias_ordenadas_do_maior_gasto_para_o_menor(self) -> None:
        r = calcular_resumo(
            calcular_periodo("month", 2026, 3, 0),
            [linha("2026-03-01", "expense", 100, "c2"), linha("2026-03-01", "expense", 900, "c1")],
            CATEGORIAS,
        )
        self.assertEqual([c.nome for c in r.por_categoria], ["Mercado", "Lazer"])

    def test_gasto_da_mesada_entra_nas_despesas(self) -> None:
        # A mesada em si não está em monthly_cashflow; o gasto lançado com allowance_id está,
        # como uma despesa comum. Então ele conta uma vez só.
        r = calcular_resumo(calcular_periodo("month", 2026, 3, 0), [linha("2026-03-01", "expense", 4000, "c2")], CATEGORIAS)
        self.assertEqual(r.despesas, 4000)

    def test_receita_nao_entra_em_categoria_de_gasto(self) -> None:
        r = calcular_resumo(calcular_periodo("month", 2026, 3, 0), [linha("2026-03-01", "income", 100, "c1")], CATEGORIAS)
        self.assertEqual(r.por_categoria, [])

    def test_mes_a_mes_em_ordem(self) -> None:
        r = calcular_resumo(calcular_periodo("year", 2026, 0, 0), [], CATEGORIAS)
        self.assertEqual([m.rotulo for m in r.por_mes][:3], ["Jan", "Fev", "Mar"])
        self.assertEqual(len(r.por_mes), 12)


if __name__ == "__main__":
    unittest.main()
