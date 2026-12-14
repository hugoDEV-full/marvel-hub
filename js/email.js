/* ============================================================
   MARVEL HUB — E-mail de boas-vindas
   Template HTML compatível com clientes de e-mail (tabelas +
   CSS inline — nada de flex/grid) e agenda de envios usada
   tanto no e-mail quanto no bloco "quando você recebe" do site.

   O envio real acontece via EmailJS (REST, sem SDK) quando
   EMAIL_CONFIG.enabled = true em js/data.js. Desativado, o site
   mostra a prévia do e-mail e nenhum dado sai do navegador.

   Exporta window.MARVEL_EMAIL (browser) e module.exports (Node).
   ============================================================ */
(function (root) {
"use strict";

const fallbackEscape = (s) =>
  String(s == null ? "" : s).replace(/[&<>"']/g, (c) =>
    ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c])
  );
const escapeHtml = (root.MARVEL_LIB && root.MARVEL_LIB.escapeHtml) || fallbackEscape;

const SITE_URL = "https://hugodev-full.github.io/marvel-hub/";
const HERO_IMG = "https://i.ytimg.com/vi/TcMBFSGVi1c/maxresdefault.jpg"; // trailer oficial de Ultimato

const HERO_LABELS = {
  "homem-aranha": "Homem-Aranha",
  "homem-de-ferro": "Homem de Ferro",
  "capitao-america": "Capitão América",
  "thor": "Thor",
  "hulk": "Hulk",
  "pantera-negra": "Pantera Negra",
  "doutor-estranho": "Doutor Estranho",
  "capita-marvel": "Capitã Marvel",
  "viuva-negra": "Viúva Negra",
  "guardioes": "Guardiões da Galáxia",
};

/* A mesma agenda aparece no site (bloco do cadastro) e dentro
   do e-mail de boas-vindas — quando e por quê cada envio chega. */
const SCHEDULE = [
  {
    icon: "✉",
    when: "Na hora, uma única vez",
    title: "E-mail de boas-vindas",
    why: "Para confirmar sua entrada na base e apresentar tudo o que você recebe — é este e-mail aqui.",
  },
  {
    icon: "🗞",
    when: "Todo domingo",
    title: "Resumo da semana",
    why: "O essencial do multiverso em um único e-mail: notícias, datas de estreia e guias novos. Nada de e-mail todo dia.",
  },
  {
    icon: "🚨",
    when: "Só quando importa",
    title: "Alerta especial",
    why: "Trailer novo, data de estreia ou anúncio grande não podem esperar o domingo — aí você fica sabendo primeiro.",
  },
  {
    icon: "🔕",
    when: "Quando você quiser",
    title: "Descadastro livre",
    why: "Zero spam: sair da base é um clique, direito garantido pela LGPD (art. 7º, §5º).",
  },
];

const BENEFITS = [
  "📡 Alertas de notícias — filmes, séries e trailers assim que saem",
  "🎬 Guias de maratona — momentos épicos e easter eggs de cada fase",
  "🕷 Conteúdo do Aranha — filmes, jogos e as HQs por trás de cada cena",
  "★ Radar Stan Lee — atualizações do mapa de cameos da lenda",
];

/* Linha da agenda no formato de e-mail (tabela + inline CSS). */
function scheduleRowHtml(s) {
  return `
        <tr>
          <td style="width:44px;vertical-align:top;padding:10px 0;">
            <span style="display:inline-block;width:36px;height:36px;line-height:36px;text-align:center;background:#141428;border:1px solid #2a2a45;border-radius:8px;font-size:16px;">${s.icon}</span>
          </td>
          <td style="vertical-align:top;padding:10px 0 10px 14px;border-bottom:1px dashed #2a2a45;">
            <b style="color:#f2f2f7;font-size:15px;">${escapeHtml(s.title)}</b>
            <span style="color:#f1c40f;font-size:12px;font-weight:bold;letter-spacing:1px;text-transform:uppercase;">&nbsp;· ${escapeHtml(s.when)}</span>
            <br /><span style="color:#9a9ab0;font-size:13px;line-height:1.5;">${escapeHtml(s.why)}</span>
          </td>
        </tr>`;
}

/* Monta o HTML completo do e-mail. Toda entrada do usuário
   passa por escapeHtml antes de entrar no template. */
function buildWelcomeEmailHtml(sub) {
  const firstName = escapeHtml(String(sub.name || "Recruta").split(" ")[0]);
  const heroLabel = escapeHtml(HERO_LABELS[sub.hero] || "Multiverso");

  return `<!DOCTYPE html>
<html lang="pt-BR">
<head><meta charset="UTF-8" /><meta name="viewport" content="width=device-width, initial-scale=1.0" /></head>
<body style="margin:0;padding:0;background:#07070f;">
  <div style="max-width:600px;margin:0 auto;background:#0d0d1a;font-family:'Segoe UI',Arial,sans-serif;border:1px solid #2a2a45;">

    <!-- Cabeçalho -->
    <div style="background:#e62429;padding:22px 32px;">
      <span style="background:#ffffff;color:#e62429;font-size:22px;font-weight:900;letter-spacing:2px;padding:4px 12px;border-radius:4px;">MARVEL</span>
      <span style="color:#ffffff;font-size:13px;font-weight:bold;letter-spacing:5px;margin-left:10px;">HUB</span>
    </div>

    <!-- Imagem de abertura -->
    <img src="${HERO_IMG}" alt="Heróis do MCU reunidos em cena do trailer de Vingadores: Ultimato" width="600" style="width:100%;max-width:600px;display:block;" />

    <!-- Saudação -->
    <div style="padding:32px 32px 8px;">
      <p style="margin:0 0 6px;color:#f1c40f;font-size:13px;font-weight:bold;letter-spacing:3px;text-transform:uppercase;">⚡ Cadastro confirmado</p>
      <h1 style="margin:0 0 14px;color:#ffffff;font-size:30px;line-height:1.15;">BOOM! Bem-vindo(a) ao time, ${firstName}!</h1>
      <p style="margin:0;color:#9a9ab0;font-size:15px;line-height:1.7;">
        Sua vaga na base do <b style="color:#f2f2f7;">Marvel Hub</b> está garantida.
        Vimos que seu herói favorito é <b style="color:#e62429;">${heroLabel}</b> — excelente escolha.
        A partir de agora, os segredos do multiverso chegam primeiro para você.
      </p>
    </div>

    <!-- O que você recebe -->
    <div style="padding:24px 32px 8px;">
      <h2 style="margin:0 0 12px;color:#ffffff;font-size:19px;letter-spacing:1px;border-left:4px solid #e62429;padding-left:12px;">Sua base recebe</h2>
      ${BENEFITS.map((b) => `<p style="margin:0 0 8px;color:#9a9ab0;font-size:14px;line-height:1.6;">${escapeHtml(b)}</p>`).join("\n      ")}
    </div>

    <!-- Quando e por quê -->
    <div style="padding:24px 32px 8px;">
      <h2 style="margin:0 0 4px;color:#ffffff;font-size:19px;letter-spacing:1px;border-left:4px solid #f1c40f;padding-left:12px;">Quando você recebe e-mail — e por quê</h2>
      <p style="margin:0 0 10px;color:#9a9ab0;font-size:13px;">Sem caixa cheia: só o essencial, no dia certo.</p>
      <table role="presentation" cellpadding="0" cellspacing="0" style="width:100%;border-collapse:collapse;">
        ${SCHEDULE.map(scheduleRowHtml).join("\n        ")}
      </table>
    </div>

    <!-- CTA -->
    <div style="padding:28px 32px 36px;text-align:center;">
      <a href="${SITE_URL}" style="display:inline-block;background:#e62429;color:#ffffff;text-decoration:none;font-size:15px;font-weight:bold;letter-spacing:2px;text-transform:uppercase;padding:15px 36px;border-radius:10px;">Explorar o Marvel Hub ⚡</a>
      <p style="margin:16px 0 0;color:#9a9ab0;font-size:12px;">51 filmes mapeados · momentos épicos com minutagem · todos os cameos do Stan Lee</p>
    </div>

    <!-- Rodapé -->
    <div style="background:#07070f;padding:22px 32px;border-top:1px solid #2a2a45;">
      <p style="margin:0 0 8px;color:#9a9ab0;font-size:12px;line-height:1.6;">
        Você recebeu este e-mail porque se cadastrou na base do Marvel Hub (consentimento — art. 7º, I da LGPD).
        Para sair, use a área <b style="color:#f2f2f7;">"Quer sair da base?"</b> no site — é um clique, sem burocracia.
      </p>
      <p style="margin:0;color:#5a5a70;font-size:11px;line-height:1.6;">
        Criado por <b style="color:#9a9ab0;">Hugo Leonardo — Engenheiro de Software</b> · Site feito por fãs, para fãs, sem afiliação com Marvel Studios ou Disney.
      </p>
    </div>
  </div>
</body>
</html>`;
}

const api = { SITE_URL, HERO_LABELS, SCHEDULE, buildWelcomeEmailHtml };
if (typeof module !== "undefined" && module.exports) module.exports = api;
root.MARVEL_EMAIL = api;
})(typeof window !== "undefined" ? window : globalThis);
