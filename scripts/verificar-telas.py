"""Verificação do MVP em um banco de demonstração descartável usado pelo workflow."""
from pathlib import Path
from playwright.sync_api import expect, sync_playwright

destino = Path("evidencias")
destino.mkdir(exist_ok=True)
with sync_playwright() as playwright:
    navegador = playwright.chromium.launch()
    for largura in (1280, 390):
        pagina = navegador.new_page(viewport={"width": largura, "height": 850})
        pagina.goto("http://localhost:5173/status.html")
        expect(pagina.get_by_role("status")).to_contain_text("Status da API: ok")
        if largura == 1280:
            pagina.screenshot(path=destino / "atividade1-status.png")
        pagina.goto("http://localhost:5173")
        pagina.get_by_label("E-mail").fill("voluntario@exemplo.com")
        pagina.get_by_label("Senha").fill("conectadoa123")
        pagina.get_by_role("button", name="Entrar").click()
        nome = f"Doador demonstrativo {largura}"
        pagina.get_by_label("Nome", exact=True).fill(nome)
        pagina.get_by_role("button", name="Salvar").click()
        linha = pagina.get_by_role("row").filter(has_text=nome)
        linha.get_by_role("button", name="Editar").click()
        pagina.get_by_label("Nome", exact=True).fill(nome + " atualizado")
        pagina.get_by_role("button", name="Salvar").click()
        expect(linha).to_contain_text("atualizado")
        pagina.once("dialog", lambda dialogo: dialogo.accept())
        linha.get_by_role("button", name="Excluir").click()
        expect(linha).to_have_count(0)
        pagina.get_by_role("button", name="Doações", exact=True).click()
        pagina.locator(".linha-item select").first.select_option(index=0)
        pagina.get_by_role("button", name="+ Item", exact=True).click()
        pagina.locator(".linha-item select").last.select_option(index=1)
        pagina.get_by_label("Quantidade").last.fill("3")
        pagina.get_by_role("button", name="Registrar doação").click()
        expect(pagina.get_by_text("Doação registrada", exact=True)).to_be_visible()
        expect(pagina.locator("#lista-doacoes")).to_contain_text("3 ")
        assert pagina.evaluate("document.documentElement.scrollWidth <= window.innerWidth")
        pagina.screenshot(path=destino / f"doacoes-{largura}.png", full_page=True)
        pagina.get_by_role("button", name="Sair", exact=True).click()
        expect(pagina.get_by_role("button", name="Entrar")).to_be_visible()
        pagina.close()
    navegador.close()
