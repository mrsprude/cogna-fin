"""Testes do caso de uso gerar_resumo com um repositório falso (sem banco)."""
import unittest
from datetime import date

from backend.application.gerar_resumo import gerar_resumo
from backend.domain.resumo import Categoria, LinhaFluxo, calcular_periodo
from backend.infrastructure.supabase_repo import centavos


class RepoFalso:
    def __init__(self, linhas: list[LinhaFluxo], categorias: dict[str, Categoria]) -> None:
        self.linhas = linhas
        self.categorias = categorias
        self.pedidos: list[tuple[date, date]] = []

    def listar_fluxo(self, inicio: date, fim: date) -> list[LinhaFluxo]:
        self.pedidos.append((inicio, fim))
        return self.linhas

    def listar_categorias(self) -> dict[str, Categoria]:
        return self.categorias


class TestGerarResumo(unittest.TestCase):
    def test_busca_o_intervalo_do_periodo_e_calcula(self) -> None:
        repo = RepoFalso(
            [LinhaFluxo("2026-07-01", "expense", "c1", None, 25000)],
            {"c1": Categoria("c1", "Mercado", 50000)},
        )
        r = gerar_resumo(repo, calcular_periodo("semester", 2026, 0, 2))
        self.assertEqual(repo.pedidos, [(date(2026, 7, 1), date(2027, 1, 1))])
        self.assertEqual(r.despesas, 25000)
        self.assertEqual(r.por_categoria[0].teto, 300000)


class TestCentavos(unittest.TestCase):
    def test_converte_reais_do_banco_para_centavos(self) -> None:
        from decimal import Decimal

        self.assertEqual(centavos(Decimal("12.34")), 1234)
        self.assertEqual(centavos(Decimal("0.07")), 7)
        self.assertEqual(centavos(100), 10000)
        self.assertIsNone(centavos(None))


if __name__ == "__main__":
    unittest.main()
