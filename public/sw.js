// Service worker do cogna-fin: só o mínimo para o app poder ser instalado.
// NÃO guarda dados financeiros no aparelho: tudo vem sempre da internet.
// Sem conexão, uma página aberta mostra a mensagem "Sem conexão".

const PAGINA_OFFLINE = `<!doctype html><html lang="pt-BR"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1"><title>cogna-fin</title>
<style>body{font-family:system-ui,sans-serif;background:#171a30;color:#fff;display:grid;place-items:center;min-height:100vh;margin:0;text-align:center;padding:24px}
button{font:inherit;border:0;border-radius:8px;background:#2f6bd0;color:#fff;min-height:44px;padding:10px 16px;font-weight:600;cursor:pointer}</style></head>
<body><div><h1>Sem conexão</h1><p>O cogna-fin precisa de internet para mostrar os dados do casal.</p>
<button onclick="location.reload()">Tentar de novo</button></div></body></html>`;

self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (evento) => evento.waitUntil(self.clients.claim()));

self.addEventListener("fetch", (evento) => {
  // Só abrir páginas passa por aqui; dados, imagens e scripts seguem direto para a rede.
  if (evento.request.mode !== "navigate") return;
  evento.respondWith(
    fetch(evento.request).catch(
      () => new Response(PAGINA_OFFLINE, { headers: { "Content-Type": "text/html; charset=utf-8" } })
    )
  );
});
