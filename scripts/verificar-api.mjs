// Executar sobre o banco descartável do workflow, recém-inicializado pelo seed.sql.
import assert from "node:assert/strict";

const base = "http://127.0.0.1:3000/api";
let token;
async function enviar(metodo, rota, esperado, corpo) {
  const headers = { "Content-Type": "application/json" };
  if (token) headers.Authorization = "Bearer " + token;
  const resposta = await fetch(base + rota, {
    method: metodo, headers, body: corpo === undefined ? undefined : JSON.stringify(corpo),
  });
  const texto = await resposta.text();
  assert.equal(resposta.status, esperado, metodo + " " + rota + " " + texto);
  return texto ? JSON.parse(texto) : null;
}
assert.equal((await enviar("GET", "/health", 200)).banco, "ok");
await enviar("POST", "/doadores", 401, { nome: "Sem sessão" });
const email = "voluntario@exemplo.com";
await enviar("POST", "/auth/login", 401, { email, senha: "incorreta" });
token = (await enviar("POST", "/auth/login", 200, { email, senha: "conectadoa123" })).token;
assert.ok(token);
const novo = await enviar("POST", "/doadores", 201, { nome: "Teste de integração" });
const rota = "/doadores/" + novo.id_doador;
await enviar("PUT", rota, 200, { nome: "Cadastro atualizado" });
assert.equal((await enviar("GET", rota, 200)).nome, "Cadastro atualizado");
await enviar("DELETE", rota, 204);
await enviar("GET", rota, 404);
const [doador] = await enviar("GET", "/doadores", 200);
const [a, b] = await enviar("GET", "/itens", 200);
const doacao = { id_doador: doador.id_doador, data_doacao: "2026-12-04",
  itens: [{ id_item: a.id_item, quantidade: 2 }, { id_item: b.id_item, quantidade: 3 }] };
const dataInvalida = await enviar("POST", "/doacoes", 400, { ...doacao, data_doacao: "2026-02-30" });
assert.equal(dataInvalida.erro, "A data informada não existe");
const registro = await enviar("POST", "/doacoes", 201, doacao);
const lista = await enviar("GET", "/doacoes", 200);
assert.equal(lista.find(d => d.id_doacao === registro.id_doacao).itens.length, 2);
await enviar("POST", "/doacoes", 400, { ...doacao, itens: [doacao.itens[0], doacao.itens[0]] });
assert.equal((await enviar("GET", "/doacoes", 200)).length, lista.length);
await enviar("DELETE", "/doadores/" + doador.id_doador, 409);
console.log("Concluídos os testes de saúde, autenticação, doadores, doações e rollback.");
