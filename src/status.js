const estado = document.querySelector("#estado");
try {
  const resposta = await fetch("/api/health");
  const dados = await resposta.json();
  estado.textContent = resposta.ok && dados.banco === "ok"
    ? "Status da API: ok · Banco conectado"
    : "A API respondeu, mas o banco está indisponível.";
} catch {
  estado.textContent = "A API está indisponível.";
}
document.querySelector("#hora").textContent = new Date().toLocaleString("pt-BR");
