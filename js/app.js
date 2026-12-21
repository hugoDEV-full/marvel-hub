/* ============================================================
   MARVEL HUB — Lógica da aplicação
   Notícias nativas (+ upgrade ao vivo), linha do tempo, séries,
   curiosidades, HQs, cameos, modal, cadastro e animações.

   Escopo isolado em IIFE: scripts clássicos compartilham o
   escopo global no navegador — a IIFE evita colisão de nomes
   com js/data.js (bug real: "Identifier already declared").
   Apenas openModal/closeModal são expostos (onclick inline).
   ============================================================ */
(function () {
"use strict";

const { API_CONFIG, EMAIL_CONFIG, UNIVERSES, MOVIES, SERIES, FEATURED, NEWS_CURATED, CURIOSITIES, COMICS, SPIDER_PEOPLE, STAN_LEE, POST_CREDITS, POST_CREDITS_NOTE, COMMUNITIES, THANOS, VILLAINS, EPIC_QUOTES, DOOM, VILLAIN_CASES, CHARACTERS, CHAR_STRIPS, LEGENDARY_GALLERY } = window.MARVEL_DATA;
const { escapeHtml, validateEmail, validateName, stripHtml, truncate, safeUrl, NAME_MAX_LENGTH, EMAIL_MAX_LENGTH } = window.MARVEL_LIB;
const MARVEL_EMAIL = window.MARVEL_EMAIL;

/* ============================================================
   1. NOTÍCIAS REAIS — Google News RSS (sem chave de API),
      com fallback para TMDB (se houver chave) e curadoria local
   ============================================================ */
const NEWS_RSS =
  "https://news.google.com/rss/search?q=" +
  encodeURIComponent("marvel OR vingadores OR homem-aranha quando:30d") +
  "&hl=pt-BR&gl=BR&ceid=BR:pt-419";

/* Proxies CORS públicos, tentados em ordem. */
const CORS_PROXIES = [
  (u) => `https://api.allorigins.win/raw?url=${encodeURIComponent(u)}`,
  (u) => `https://corsproxy.io/?url=${encodeURIComponent(u)}`,
];

function formatNewsDate(pubDate) {
  const d = new Date(pubDate);
  if (isNaN(d)) return "";
  return d.toLocaleDateString("pt-BR", { day: "2-digit", month: "short" });
}

/* Fetch com timeout: proxy pendurado não pode travar a página. */
async function fetchWithTimeout(url, ms = 7000, options = {}) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), ms);
  try {
    const res = await fetch(url, { ...options, signal: ctrl.signal });
    return res.ok ? res : null;
  } catch (err) {
    console.warn("fetch falhou/estourou timeout:", err.message);
    return null;
  } finally {
    clearTimeout(timer);
  }
}

/* Manchetes do Google News terminam com " - Fonte": separamos os dois. */
function splitSource(rawTitle) {
  const idx = rawTitle.lastIndexOf(" - ");
  if (idx > 10) return { title: rawTitle.slice(0, idx), source: rawTitle.slice(idx + 3) };
  return { title: rawTitle, source: "Google News" };
}

function normalizeItem(n) {
  return {
    tag: "AO VIVO",
    date: formatNewsDate(n.date),
    title: n.title,
    summary: truncate(stripHtml(n.summary), 160),
    source: n.source,
    link: safeUrl(n.link),
  };
}

async function fetchGoogleNews() {
  // 1) rss2json — JSON direto, CORS liberado, sem chave
  const viaJson = await fetchWithTimeout(
    `https://api.rss2json.com/v1/api.json?rss_url=${encodeURIComponent(NEWS_RSS)}`
  );
  if (viaJson) {
    try {
      const data = await viaJson.json();
      const items = (data.items || [])
        .map((it) => {
          const { title, source } = splitSource(it.title || "");
          return normalizeItem({ date: it.pubDate, title, summary: it.description, source, link: it.link });
        })
        .filter((n) => n.title && n.link)
        .slice(0, 6);
      if (items.length) return { items, source: "Google News" };
    } catch (err) {
      console.warn("Resposta rss2json inválida:", err.message);
    }
  }

  // 2) Proxies CORS que devolvem o XML bruto
  for (const wrap of CORS_PROXIES) {
    const res = await fetchWithTimeout(wrap(NEWS_RSS));
    if (!res) continue;
    try {
      const xml = new DOMParser().parseFromString(await res.text(), "text/xml");
      const items = [...xml.querySelectorAll("item")]
        .map((item) =>
          normalizeItem({
            date: item.querySelector("pubDate")?.textContent,
            title: item.querySelector("title")?.textContent || "",
            summary: item.querySelector("description")?.textContent,
            source: item.querySelector("source")?.textContent || "Google News",
            link: item.querySelector("link")?.textContent,
          })
        )
        .filter((n) => n.title && n.link)
        .slice(0, 6);
      if (items.length) return { items, source: "Google News" };
    } catch (err) {
      console.warn("XML de notícias inválido:", err.message);
    }
  }
  return null;
}
async function loadNews() {
  const badge = document.getElementById("api-badge");

  // 1) Conteúdo nativo SEMPRE primeiro: renderiza na hora, sem depender de API
  setBadge(badge, "Curadoria Marvel Hub", false);
  renderNews(NEWS_CURATED);

  // 2) Upgrade em segundo plano: se a busca ao vivo responder, troca o conteúdo
  if (API_CONFIG.tmdbApiKey) {
    try {
      const url = `https://api.themoviedb.org/3/search/movie?api_key=${API_CONFIG.tmdbApiKey}&query=marvel&language=pt-BR&sort_by=popularity.desc`;
      const res = await fetchWithTimeout(url);
      if (!res) throw new Error("TMDB indisponível");
      const data = await res.json();
      const items = data.results.slice(0, 6).map((m) => ({
        tag: "TMDB AO VIVO",
        date: m.release_date ? m.release_date.slice(0, 4) : "—",
        title: m.title,
        summary: m.overview || "Sem sinopse disponível em português.",
        source: "The Movie Database",
        link: "",
      }));
      setBadge(badge, "API ao vivo · TMDB");
      renderNews(items);
      return;
    } catch (err) {
      console.warn("TMDB falhou, tentando Google News:", err.message);
    }
  }

  const live = await fetchGoogleNews();
  if (live) {
    setBadge(badge, `API ao vivo · ${live.source}`);
    renderNews(live.items);
  }
  // sem resposta ao vivo? a curadoria nativa já está na tela — nada muda
}

function setBadge(badge, text, live = true) {
  if (!badge) return;
  badge.classList.toggle("live", live);
  badge.innerHTML = `<span class="dot"></span> ${escapeHtml(text)}`;
}

function renderNews(items) {
  const grid = document.getElementById("news-grid");
  // Dados podem vir de API externa: tudo passa por escapeHtml (XSS — SECURITY.md §9)
  grid.innerHTML = items
    .map((n, i) => {
      const external = n.link && n.link.startsWith("http");
      /* Todo card de notícia é clicável: o card inteiro é o link
         (fonte externa em nova aba, ou âncora interna como #hqs). */
      const inner = `
        ${n.img ? `<div class="news-img" data-tip="Cena real do trailer oficial relacionado a esta notícia"><img src="${escapeHtml(n.img)}" alt="Cena relacionada a: ${escapeHtml(n.title)}" loading="lazy" /></div>` : ""}
        <span class="tag">${escapeHtml(n.tag)}</span>
        <h3>${escapeHtml(n.title)}</h3>
        <p>${escapeHtml(n.summary)}</p>
        <footer>
          <span>${escapeHtml(n.source)} · ${escapeHtml(n.date)}</span>
          ${n.link ? `<span class="news-link">${external ? "Ler na fonte ↗" : "Ver o guia ↓"}</span>` : ""}
        </footer>`;
      const card = n.link
        ? `<a class="news-card reveal w-100" href="${escapeHtml(n.link)}"${external ? ' target="_blank" rel="noopener noreferrer"' : ""} data-tip="Clique para abrir a matéria completa" style="transition-delay:${i * 70}ms">${inner}</a>`
        : `<article class="news-card reveal w-100" style="transition-delay:${i * 70}ms">${inner}</article>`;
      return `<div class="col-12 col-md-6 col-xl-4 d-flex">${card}</div>`;
    })
    .join("");
  observeReveals();
}

/* ============================================================
   2. LINHA DO TEMPO / MAPA DE FILMES
   ============================================================ */
let activeUniverse = "all";
let searchTerm = "";

const UNIVERSE_TIPS = {
  MCU: "MCU = Universo Cinematográfico Marvel: a linha principal dos filmes da Marvel Studios/Disney, dividida em fases",
  ARANHAVERSO: "Filmes do Homem-Aranha produzidos pela Sony — trilogias do Tobey e do Andrew + as animações com Miles Morales",
  XMEN: "Os mutantes da era Fox (X-Men, Wolverine, Deadpool) — hoje parte do multiverso Marvel",
  SONY: "Vilões e anti-heróis do universo do Aranha produzidos pela Sony (Venom e cia.)",
};

function universeChip(universe) {
  const u = UNIVERSES[universe];
  return u ? `<span class="universe-tag" data-tip="${UNIVERSE_TIPS[universe] || u.label}" style="border-color:${u.color}66;color:${u.color}">${u.label}</span>` : "";
}

function renderTimeline() {
  const track = document.getElementById("timeline-track");
  const list = MOVIES
    .filter((m) => activeUniverse === "all" || m.universe === activeUniverse)
    .filter((m) => !searchTerm || m.title.toLowerCase().includes(searchTerm))
    .sort((a, b) => a.year - b.year);

  if (!list.length) {
    track.innerHTML = `<p class="empty-state">Nenhum filme encontrado para essa busca. Tente outro herói!</p>`;
    return;
  }

  track.innerHTML = list
    .map(
      (m, i) => `
      <article class="movie-card reveal" style="transition-delay:${Math.min(i * 60, 400)}ms">
        <div class="poster" role="button" tabindex="0" data-film="${m.id}" data-tip="Clique para ver os momentos épicos do filme, com minutagem e trailer" style="background: linear-gradient(160deg, ${m.gradient[0]}, ${m.gradient[1]})">
          ${m.trailer ? `<img class="poster-img" src="https://i.ytimg.com/vi/${escapeHtml(m.trailer)}/hqdefault.jpg" alt="Cena do trailer oficial de ${escapeHtml(m.title)}" loading="lazy" />` : ""}
          <div class="symbol">${escapeHtml(m.symbol)}</div>
          <div class="p-title">${escapeHtml(m.title)}</div>
          <div class="p-year">${m.year}</div>
        </div>
        <div class="movie-info">
          <h3>${escapeHtml(m.title)}</h3>
          <div class="movie-meta">
            ${universeChip(m.universe)}
            ${m.phase ? `<span class="phase-tag" data-tip="A Marvel organiza os filmes do MCU em 'fases' — cada fase fecha um arco da saga">Fase ${m.phase}</span>` : ""}
            <span data-tip="Ano de lançamento nos cinemas">${m.year}</span>
            <span data-tip="Duração do filme">${escapeHtml(m.runtime)}</span>
          </div>
          <p class="tagline">${escapeHtml(m.tagline)}</p>
          <div class="movie-actions">
            <button class="mini-btn" data-tip="Cenas épicas com o minuto exato (h:mm:ss) de cada uma + onde mais aparecem" onclick="openModal('${m.id}', 'moments')">⚡ Momentos épicos</button>
            <button class="mini-btn credits" data-tip="Todas as cenas pós-créditos do filme: quantas são, onde ficam nos créditos e o que acontece em cada uma" onclick="openModal('${m.id}', 'credits')">🍿 Pós-créditos</button>
            ${
              m.cameo
                ? `<button class="mini-btn stan" data-tip="Em qual cena e minuto o Stan Lee aparece neste filme" onclick="openModal('${m.id}', 'cameo')">★ Cameo do Stan Lee</button>`
                : `<button class="mini-btn stan none" data-tip="Filme sem cameo — veja a homenagem ou o motivo" onclick="openModal('${m.id}', 'cameo')">★ Sem cameo — ver tributo</button>`
            }
          </div>
        </div>
      </article>`
    )
    .join("");
  observeReveals();
}

function setupUniverseFilters() {
  const wrap = document.getElementById("phase-filters");
  const keys = ["all", ...Object.keys(UNIVERSES)];
  wrap.innerHTML = keys
    .map(
      (k) =>
        `<button class="chip ${k === "all" ? "active" : ""}" data-universe="${k}"
          data-tip="${k === "all" ? "Mostra os 51 filmes de todos os universos" : "Mostra só os filmes do universo " + UNIVERSES[k].label}">
          ${k === "all" ? "Todo o multiverso" : UNIVERSES[k].label}
        </button>`
    )
    .join("");

  wrap.addEventListener("click", (e) => {
    const chip = e.target.closest(".chip");
    if (!chip) return;
    wrap.querySelectorAll(".chip").forEach((c) => c.classList.remove("active"));
    chip.classList.add("active");
    activeUniverse = chip.dataset.universe;
    renderTimeline();
  });

  const search = document.getElementById("movie-search");
  search.addEventListener("input", () => {
    searchTerm = search.value.trim().toLowerCase();
    renderTimeline();
  });
}

/* ============================================================
   2b. SÉRIES DO MULTIVERSO
   ============================================================ */
function renderSeries() {
  const strip = document.getElementById("series-strip");
  strip.innerHTML = SERIES.map(
    (s, i) => `
    <article class="series-card reveal" data-tip="Série do MCU no Disney+ — conecta direto com os filmes" style="transition-delay:${Math.min(i * 60, 400)}ms">
      <a class="series-banner" href="https://www.youtube-nocookie.com/watch?v=${escapeHtml(s.trailer)}" target="_blank" rel="noopener noreferrer" data-tip="Abrir o trailer oficial de ${escapeHtml(s.title)} no YouTube (nova aba)" style="background: linear-gradient(150deg, ${s.gradient[0]}, ${s.gradient[1]})">
        <img class="series-img" src="https://i.ytimg.com/vi/${escapeHtml(s.trailer)}/hqdefault.jpg" alt="Cena do trailer oficial de ${escapeHtml(s.title)}" loading="lazy" />
        <span class="series-symbol">${escapeHtml(s.symbol)}</span>
      </a>
      <div class="series-body">
        <h3>${escapeHtml(s.title)}</h3>
        <div class="movie-meta">
          <span data-tip="Ano(s) de exibição">${escapeHtml(s.years)}</span>
          <span data-tip="Quantidade de temporadas">${escapeHtml(s.seasons)}</span>
          <a href="${escapeHtml(s.justwatch)}" target="_blank" rel="noopener noreferrer" data-tip="Disponível no Disney+ — o link confirma as opções atuais no JustWatch">${escapeHtml(s.streaming)} ↗</a>
        </div>
        <p class="tagline">${escapeHtml(s.tagline)}</p>
        <a class="mini-btn stan" data-tip="Abre o trailer oficial no YouTube (nova aba)" href="https://www.youtube-nocookie.com/watch?v=${escapeHtml(s.trailer)}" target="_blank" rel="noopener noreferrer">▶ Ver trailer oficial</a>
      </div>
    </article>`
  ).join("");
}

/* ============================================================
   2c. CURIOSIDADES + HQs ESSENCIAIS (100% nativas)
   ============================================================ */
function renderCuriosities() {
  const grid = document.getElementById("curiosity-grid");
  if (!grid) return;
  grid.innerHTML = CURIOSITIES.map(
    (c, i) => `
    <div class="col-12 col-md-6 col-xl-4 d-flex">
    <article class="curiosity-card reveal w-100" role="button" tabindex="0" data-film="${c.film}" data-tip="Clique para ver as cenas do filme relacionado, com minutagem e trailer" style="transition-delay:${Math.min(i * 60, 400)}ms">
      ${c.img ? `<div class="curiosity-img"><img src="${escapeHtml(c.img)}" alt="Cena relacionada a: ${escapeHtml(c.title)}" loading="lazy" /></div>` : ""}
      <span class="curiosity-ico">${escapeHtml(c.icon)}</span>
      <h3>${escapeHtml(c.title)}</h3>
      <p>${escapeHtml(c.text)}</p>
      <span class="card-go">Ver as cenas no filme →</span>
    </article>
    </div>`
  ).join("");
}

function renderComics() {
  const strip = document.getElementById("comics-strip");
  if (!strip) return;
  strip.innerHTML = COMICS.map(
    (c, i) => `
    <a class="series-card comic-card reveal" href="${escapeHtml(c.link)}" target="_blank" rel="noopener noreferrer" data-tip="Clique para a ficha completa da HQ — história, edições e curiosidades (Wikipédia, nova aba)" style="transition-delay:${Math.min(i * 60, 400)}ms">
      <div class="series-banner comic-banner" style="background: linear-gradient(150deg, ${c.gradient[0]}, ${c.gradient[1]})">
        ${c.img ? `<img class="comic-img" src="${escapeHtml(c.img)}" alt="Cena do trailer da adaptação de: ${escapeHtml(c.title)}" loading="lazy" data-tip="Cena real do trailer da adaptação desta HQ" />` : ""}
        <span class="comic-year">${c.year}</span>
        <span class="comic-title">${escapeHtml(c.title)}</span>
      </div>
      <div class="series-body">
        <div class="movie-meta"><span>${escapeHtml(c.creators)}</span></div>
        <p class="tagline">${escapeHtml(c.why)}</p>
        <span class="card-go">Ler a ficha completa ↗</span>
      </div>
    </a>`
  ).join("");
}

/* ============================================================
   2d. ARANHAVERSO — os Aranhas de cada universo
   ============================================================ */
function renderSpiderVerse() {
  const grid = document.getElementById("spider-grid");
  if (!grid) return;
  grid.innerHTML = SPIDER_PEOPLE.map(
    (s, i) => `
    <div class="col-12 col-md-6 col-xl-4 d-flex">
    <a class="spider-card reveal w-100" href="${escapeHtml(s.link)}" target="_blank" rel="noopener noreferrer" data-tip="Clique para a história completa de ${escapeHtml(s.name)} — origem, poderes e todas as aparições (nova aba)" style="transition-delay:${Math.min(i * 60, 400)}ms">
      <div class="spider-banner" style="background: linear-gradient(150deg, ${s.gradient[0]}, ${s.gradient[1]})">
        ${s.img ? `<img class="spider-img" src="${escapeHtml(s.img)}" alt="Cena do Aranhaverso relacionada a ${escapeHtml(s.name)}" loading="lazy" data-tip="Cena real do trailer oficial do Aranhaverso" />` : ""}
        <span class="spider-symbol">${escapeHtml(s.symbol)}</span>
      </div>
      <div class="spider-body-card">
        <h3>${escapeHtml(s.name)}</h3>
        <span class="spider-alias">${escapeHtml(s.alias)}</span>
        <p>${escapeHtml(s.desc)}</p>
        <span class="card-go">História completa ↗</span>
      </div>
    </a>
    </div>`
  ).join("");
}

/* ============================================================
   2e. COMUNIDADES DE FÃS — mundo e Brasil
   ============================================================ */
function renderCommunities() {
  const grid = document.getElementById("community-grid");
  if (!grid) return;
  grid.innerHTML = COMMUNITIES.map(
    (c, i) => `
    <div class="col-12 col-md-6 col-xl-4 d-flex">
    <a class="community-card reveal w-100" href="${escapeHtml(c.url)}" target="_blank" rel="noopener noreferrer" data-tip="Abrir a página oficial de ${escapeHtml(c.name)} em nova aba" style="transition-delay:${Math.min(i * 60, 400)}ms">
      ${c.img ? `<div class="community-img"><img src="${escapeHtml(c.img)}" alt="Imagem da comunidade ${escapeHtml(c.name)}" loading="lazy" /></div>` : ""}
      <div class="community-body">
        <div class="community-top">
          <h3>${escapeHtml(c.name)}</h3>
          <span class="scope-badge ${c.scope === "BR" ? "br" : ""}" data-tip="${c.scope === "BR" ? "Comunidade brasileira, em português" : "Comunidade internacional, em inglês"}">${c.scope === "BR" ? "🇧🇷 Brasil" : "🌍 Mundo"}</span>
        </div>
        <div class="community-meta"><span data-tip="Plataforma onde a comunidade vive">${escapeHtml(c.platform)}</span> · <span data-tip="Tamanho aproximado da comunidade">${escapeHtml(c.members)}</span></div>
        <p>${escapeHtml(c.desc)}</p>
        <span class="community-cta">Visitar comunidade ↗</span>
      </div>
    </a>
    </div>`
  ).join("");
}

/* ============================================================
   2f. VILÕES — Thanos e Doom em destaque + galeria
   ============================================================ */
function renderVillains() {
  const spot = document.getElementById("thanos-spotlight");
  if (spot) {
    spot.innerHTML = `
      <div class="thanos-card reveal" data-tip="O Titã Louco: o vilão que venceu — e apagou metade do universo">
        <div class="thanos-img" data-tip="Cena real do trailer oficial de Guerra Infinita">
          <img src="${escapeHtml(THANOS.img)}" alt="Thanos em cena do trailer de Vingadores: Guerra Infinita" loading="lazy" />
          <span class="thanos-quote">${escapeHtml(THANOS.quote)}</span>
        </div>
        <div class="thanos-body">
          <h3>${escapeHtml(THANOS.name)} <span class="thanos-alias">${escapeHtml(THANOS.alias)}</span></h3>
          <p class="thanos-meta" data-tip="Primeira aparição nos quadrinhos e no cinema">🗓 ${escapeHtml(THANOS.firstAppearance)}</p>
          <p class="thanos-goal" data-tip="O plano do Titã Louco">${escapeHtml(THANOS.goal)}</p>
          <ul class="thanos-facts">
            ${THANOS.facts.map((f) => `<li data-tip="Fato marcante do Thanos no MCU — com minutagem da cena"><span>${escapeHtml(f.icon)}</span> ${escapeHtml(f.text)}</li>`).join("")}
          </ul>
          <a class="mini-btn stan" href="${escapeHtml(THANOS.link)}" target="_blank" rel="noopener noreferrer" data-tip="A história completa do Thanos nos quadrinhos e no cinema (Wikipédia, nova aba)" style="margin-top:18px;display:inline-flex;text-decoration:none">📖 História completa ↗</a>
        </div>
      </div>
      <div class="thanos-card doom-card reveal" data-tip="O maior vilão das HQs da Marvel — agora no MCU com o rosto de Robert Downey Jr.">
        <div class="thanos-body">
          <h3>${escapeHtml(DOOM.name)} <span class="thanos-alias doom-alias">${escapeHtml(DOOM.alias)}</span></h3>
          <p class="thanos-meta" data-tip="Primeira aparição nos quadrinhos e no MCU">🗓 ${escapeHtml(DOOM.firstAppearance)}</p>
          <p class="doom-quote">${escapeHtml(DOOM.quote)}</p>
          <ul class="thanos-facts">
            ${DOOM.facts.map((f) => `<li data-tip="Fato marcante do Doutor Destino"><span>${escapeHtml(f.icon)}</span> ${escapeHtml(f.text)}</li>`).join("")}
          </ul>
          <a class="mini-btn stan" href="${escapeHtml(DOOM.link)}" target="_blank" rel="noopener noreferrer" data-tip="A história completa do Doutor Destino nos quadrinhos (Wikipédia, nova aba)" style="margin-top:18px;display:inline-flex;text-decoration:none">📖 História completa ↗</a>
        </div>
        <div class="thanos-img doom-img" data-tip="Cena real do trailer oficial de Quarteto Fantástico: Primeiros Passos">
          <img src="${escapeHtml(DOOM.img)}" alt="Cena do trailer de Quarteto Fantástico: Primeiros Passos" loading="lazy" />
          <div class="doom-movies">
            ${DOOM.movies.map((mv) => `<p data-tip="Onde o Doom aparece ou vai aparecer"><b>🎬 ${escapeHtml(mv.title)}</b><br>${escapeHtml(mv.note)}</p>`).join("")}
          </div>
        </div>
      </div>`;
  }
  const grid = document.getElementById("villain-grid");
  if (!grid) return;
  grid.innerHTML = VILLAINS.map(
    (v, i) => `
    <div class="col-12 col-md-6 col-xl-4 d-flex">
    <a class="villain-card reveal w-100" href="${escapeHtml(v.link)}" target="_blank" rel="noopener noreferrer" data-tip="Clique para a história completa de ${escapeHtml(v.name)} (nova aba)" style="transition-delay:${Math.min(i * 60, 400)}ms">
      <div class="villain-img" data-tip="Cena real do trailer oficial do filme">
        <img src="${escapeHtml(v.img)}" alt="Cena de ${escapeHtml(v.name)} no trailer oficial" loading="lazy" />
      </div>
      <div class="villain-body">
        <h3>${escapeHtml(v.name)}</h3>
        <span class="villain-alias" data-tip="Codinome ou identidade secreta">${escapeHtml(v.alias)}</span>
        <span class="villain-film" data-tip="Filme(s) onde o vilão aparece">🎬 ${escapeHtml(v.film)}</span>
        <p>${escapeHtml(v.desc)}</p>
        <span class="card-go">História completa ↗</span>
      </div>
    </a>
    </div>`
  ).join("");
}

/* ============================================================
   2h. O CONTRADITÓRIO — o lado dos vilões
   ============================================================ */
function renderVillainCases() {
  const grid = document.getElementById("villain-cases");
  if (!grid) return;
  grid.innerHTML = VILLAIN_CASES.map(
    (c, i) => `
    <div class="col-12 col-lg-6 d-flex">
    <article class="case-card reveal w-100" data-tip="Os dois lados da história de ${escapeHtml(c.name)}" style="transition-delay:${Math.min(i * 60, 400)}ms">
      <h3>${escapeHtml(c.name)}</h3>
      <div class="case-side" data-tip="A tese do vilão — por que ele acredita estar certo">
        <span class="case-label defense">⚖ A defesa</span>
        <p>${escapeHtml(c.side)}</p>
      </div>
      <div class="case-side" data-tip="O outro lado — onde a tese dele quebra">
        <span class="case-label prosecution">⚔ A acusação</span>
        <p>${escapeHtml(c.truth)}</p>
      </div>
      <a class="case-link" href="${escapeHtml(c.link)}" target="_blank" rel="noopener noreferrer" data-tip="A história completa de ${escapeHtml(c.name)} nos quadrinhos e no cinema (Wikipédia, nova aba)">📖 História completa ↗</a>
      <p class="case-verdict" data-tip="O veredito do Marvel Hub">${escapeHtml(c.verdict)}</p>
    </article>
    </div>`
  ).join("");
}

/* ============================================================
   2i. PERSONAGENS — arco completo (começo/meio/fim) + multiverso
   ============================================================ */
function renderCharacters() {
  const grid = document.getElementById("character-grid");
  if (!grid) return;
  grid.innerHTML = CHARACTERS.map(
    (c, i) => `
    <div class="col-12 col-md-6 col-xl-4 d-flex">
    <article class="character-card reveal w-100" data-tip="A jornada completa de ${escapeHtml(c.name)} — passe o mouse e leia" style="transition-delay:${Math.min(i * 60, 400)}ms">
      <div class="character-img carousel" data-index="0" data-count="${c.gallery.length}">
        <div class="carousel-track">
          ${c.gallery
            .map(
              (g, gi) =>
                `<img src="${escapeHtml(g)}" alt="Cena ${gi + 1} de ${c.gallery.length} de ${escapeHtml(c.name)} no trailer oficial" loading="lazy" />`
            )
            .join("")}
        </div>
        ${
          c.gallery.length > 1
            ? `
        <button type="button" class="carousel-btn prev" data-tip="Imagem anterior de ${escapeHtml(c.name)}" aria-label="Imagem anterior">‹</button>
        <button type="button" class="carousel-btn next" data-tip="Próxima imagem de ${escapeHtml(c.name)}" aria-label="Próxima imagem">›</button>
        <div class="carousel-dots" data-tip="${c.gallery.length} imagens oficiais de ${escapeHtml(c.name)} — cenas e artes verificadas uma a uma">
          ${c.gallery
            .map((_, gi) => `<span class="dot${gi === 0 ? " active" : ""}"></span>`)
            .join("")}
        </div>
        <span class="carousel-counter" data-tip="Foto atual / total de cenas da galeria">1/${c.gallery.length}</span>`
            : ""
        }
        <span class="character-tag ${c.tag === "Vilão" ? "villain" : c.tag === "Anti-herói" ? "anti" : c.tag === "Vilão redimido" ? "redeemed" : ""}" data-tip="Alinhamento do personagem">${escapeHtml(c.tag)}</span>
      </div>
      <div class="character-body">
        <h3>${escapeHtml(c.name)}</h3>
        <span class="character-alias">${escapeHtml(c.alias)}</span>
        <div class="arc">
          <div class="arc-step" data-tip="A origem do personagem"><b>🌱 Começo</b><p>${escapeHtml(c.arc.inicio)}</p></div>
          <div class="arc-step" data-tip="A grande virada da jornada"><b>⚡ Meio</b><p>${escapeHtml(c.arc.meio)}</p></div>
          <div class="arc-step" data-tip="O destino final — ou 'em aberto' se a história continua"><b>🏁 Fim</b><p>${escapeHtml(c.arc.fim)}</p></div>
        </div>
        <div class="arc-multiverse" data-tip="As variantes deste personagem em outros universos">
          <b>🌐 Multiverso</b><p>${escapeHtml(c.multiverse)}</p>
        </div>
        <a class="mini-btn char-more" href="${escapeHtml(c.link)}" target="_blank" rel="noopener noreferrer" data-tip="A história completa de ${escapeHtml(c.name)} além do cinema (nova aba)">📖 História completa ↗</a>
      </div>
    </article>
    </div>`
  ).join("");

  // Navegação dos carrosséis: um único listener no grid (delegação)
  grid.addEventListener("click", (e) => {
    const btn = e.target.closest(".carousel-btn");
    if (!btn) return;
    const box = btn.closest(".carousel");
    const track = box.querySelector(".carousel-track");
    const total = parseInt(box.dataset.count, 10) || 1;
    let idx = parseInt(box.dataset.index, 10) || 0;
    idx = btn.classList.contains("next") ? (idx + 1) % total : (idx - 1 + total) % total;
    box.dataset.index = String(idx);
    track.style.transform = `translateX(-${idx * 100}%)`;
    box.querySelectorAll(".carousel-dots .dot").forEach((d, di) => {
      d.classList.toggle("active", di === idx);
    });
    const counter = box.querySelector(".carousel-counter");
    if (counter) counter.textContent = `${idx + 1}/${total}`;
  });

  // Arrastar (toque/mouse) para trocar de imagem
  grid.querySelectorAll(".carousel").forEach((box) => {
    let startX = null;
    box.addEventListener("pointerdown", (e) => { startX = e.clientX; });
    box.addEventListener("pointerup", (e) => {
      if (startX === null) return;
      const dx = e.clientX - startX;
      startX = null;
      if (Math.abs(dx) < 40) return;
      const btn = box.querySelector(dx < 0 ? ".carousel-btn.next" : ".carousel-btn.prev");
      if (btn) btn.click();
    });
  });
}

/* ============================================================
   2j. TIRAS DE PERSONAGENS — Thanos, Doom, Aranhas e X-Men
       espalhados por várias seções, com link para a história
   ============================================================ */
function resolveStripChar(name) {
  return (
    CHARACTERS.find((c) => c.name === name) ||
    SPIDER_PEOPLE.find((s) => s.name === name) ||
    null
  );
}

function renderCharStrips() {
  if (!Array.isArray(CHAR_STRIPS)) return;
  CHAR_STRIPS.forEach((strip, si) => {
    const sec = document.getElementById(strip.section);
    if (!sec) return;
    const container = sec.querySelector(".container") || sec;
    if (container.querySelector(".char-strip")) return; // não duplicar em re-render

    const cards = strip.names
      .map(resolveStripChar)
      .filter((c) => c && c.img)
      .map((c, i) => {
        const tag = c.tag || "Aranhaverso";
        const tagClass =
          tag === "Vilão" ? "villain" : tag === "Anti-herói" ? "anti" : tag === "Vilão redimido" ? "redeemed" : "";
        return `
        <a href="#personagens" class="strip-card reveal" style="transition-delay:${Math.min(i * 70, 350)}ms"
           data-tip="${escapeHtml(c.name)} — ${escapeHtml(c.alias)}. Clique para ver a história completa (começo, meio, fim e multiverso)">
          <img src="${escapeHtml(c.img)}" alt="Cena de ${escapeHtml(c.name)}" loading="lazy" />
          <div class="strip-card-info">
            <b>${escapeHtml(c.name)}</b>
            <span>${escapeHtml(c.alias)}</span>
          </div>
          <span class="character-tag ${tagClass}" data-tip="Alinhamento do personagem">${escapeHtml(tag)}</span>
        </a>`;
      })
      .join("");
    if (!cards) return;

    const wrap = document.createElement("div");
    wrap.className = "char-strip";
    wrap.innerHTML = `
      <div class="strip-head reveal" data-tip="${escapeHtml(strip.tip)}">
        <span class="strip-web" aria-hidden="true">🕸</span>
        <h3>${escapeHtml(strip.title)}</h3>
        <span class="strip-hint">arraste para o lado →</span>
      </div>
      <div class="strip-track" data-tip="Galeria de personagens — role na horizontal">${cards}</div>`;
    container.appendChild(wrap);
  });
}

/* ============================================================
   2k. GALERIA LENDÁRIA — Doom, Thanos e Aranha de traje negro
   ============================================================ */
function renderLegendary() {
  const grid = document.getElementById("legendary-grid");
  if (!grid || !Array.isArray(LEGENDARY_GALLERY)) return;
  grid.innerHTML = LEGENDARY_GALLERY.map(
    (g, i) => `
    <div class="col-12 col-sm-6 col-lg-4 d-flex">
    <a class="legendary-card legendary-${escapeHtml(g.tag.toLowerCase())} reveal w-100" href="${escapeHtml(g.img)}" target="_blank" rel="noopener noreferrer"
       data-tip="${escapeHtml(g.title)} — ${escapeHtml(g.sub)}. Clique para abrir a imagem em tamanho real" style="transition-delay:${Math.min(i * 60, 400)}ms">
      <img src="${escapeHtml(g.img)}" alt="${escapeHtml(g.title)} — ${escapeHtml(g.sub)}" loading="lazy" />
      <div class="legendary-info">
        <b>${escapeHtml(g.title)}</b>
        <span>${escapeHtml(g.sub)}</span>
      </div>
      <span class="legendary-tag" data-tip="Núcleo temático desta parede">${escapeHtml(g.tag)}</span>
    </a>
    </div>`
  ).join("");
}

/* Atalho da seção Aranhaverso: filtra o mapa de filmes */
function filterSpiderverse(e) {
  if (e) e.preventDefault();
  activeUniverse = "ARANHAVERSO";
  document.querySelectorAll("#phase-filters .chip").forEach((c) => {
    c.classList.toggle("active", c.dataset.universe === "ARANHAVERSO");
  });
  renderTimeline();
  document.getElementById("timeline").scrollIntoView({ behavior: "smooth" });
}
window.filterSpiderverse = filterSpiderverse;

/* ============================================================
   2g. FRASES ÉPICAS — sorteio a cada visita + voz do navegador
   ============================================================ */
function setupEpicQuote() {
  const box = document.getElementById("epic-quote");
  if (!box || !EPIC_QUOTES.length) return;
  const textEl = document.getElementById("epic-quote-text");
  const whoEl = document.getElementById("epic-quote-who");
  let current = null;

  const draw = () => {
    let next;
    do {
      next = EPIC_QUOTES[Math.floor(Math.random() * EPIC_QUOTES.length)];
    } while (EPIC_QUOTES.length > 1 && next === current);
    current = next;
    box.classList.remove("quote-in");
    void box.offsetWidth; // reinicia a animação CSS
    box.classList.add("quote-in");
    textEl.textContent = `“${current.quote}”`;
    whoEl.textContent = `${current.who} — ${current.film} (${current.time})`;
  };

  document.getElementById("quote-next").addEventListener("click", draw);

  draw();
}

/* ============================================================
   3. MODAL — momentos épicos + cameo
   ============================================================ */
const overlay = document.getElementById("modal-overlay");

/* Trava de rolagem única: gaveta, modal e prévia de e-mail
   disputam o <body> — o scroll só volta quando TODOS fecham
   (antes, o Esc do modal destravava a página com a gaveta aberta). */
function syncScrollLock() {
  const locked =
    overlay.classList.contains("open") ||
    document.getElementById("email-overlay").classList.contains("open") ||
    document.getElementById("nav-links").classList.contains("open");
  document.body.style.overflow = locked ? "hidden" : "";
}

/* Converte "1:57" (h:mm) para "1:57:00" (h:mm:ss) — formato completo. */
function toHMS(time) {
  if (/^\d+:\d{2}:\d{2}$/.test(time)) return time;
  const m = time.match(/^(\d+):(\d{2})$/);
  return m ? `${m[1]}:${m[2]}:00` : time;
}

function openModal(id, tab) {
  const m = MOVIES.find((x) => x.id === id);
  if (!m) return;

  const trailerWatchUrl = m.trailer ? `https://www.youtube-nocookie.com/watch?v=${m.trailer}` : "";
  /* Frames reais do trailer oficial (25%, 50%, 75% do vídeo) ilustram os momentos */
  const trailerFrames = m.trailer ? ["hq1", "hq2", "hq3"].map((f) => `https://i.ytimg.com/vi/${m.trailer}/${f}.jpg`) : [];

  const momentsHtml = m.moments
    .map(
      (mo, i) => `
      <div class="moment">
        <div class="t" data-tip="Minutagem da cena no filme em horas:minutos:segundos (aproximada — edições de cinema, Blu-ray e streaming variam)">~${escapeHtml(toHMS(mo.time))}</div>
        <div>
          ${trailerFrames.length ? `<img class="moment-img" src="${trailerFrames[i % trailerFrames.length]}" alt="Cena do trailer oficial de ${escapeHtml(m.title)}" loading="lazy" data-tip="Cena real do trailer oficial de ${escapeHtml(m.title)}" />` : ""}
          <h5>${escapeHtml(mo.title)}</h5>
          <span class="where" data-tip="Onde a cena acontece dentro do filme">📍 ${escapeHtml(mo.where)}</span>
          <div class="appears-in">
            <span data-tip="Esta cena está no filme completo, na minutagem ao lado">🎞 ${escapeHtml(m.title)} (${m.year})</span>${mo.inTrailer && trailerWatchUrl ? ` &nbsp;·&nbsp; <a href="${trailerWatchUrl}" target="_blank" rel="noopener noreferrer" data-tip="Esta cena também aparece no trailer oficial — clique para abrir no YouTube">📺 trailer oficial</a>` : ""}
          </div>
          <p>${escapeHtml(mo.desc)}</p>
        </div>
      </div>`
    )
    .join("");

  const stanHtml = m.cameo
    ? `<div class="stan-box">
         <h5>★ CAMEO DO STAN LEE — <span class="time" data-tip="Minutagem aproximada da aparição do Stan (h:mm:ss)">~${escapeHtml(toHMS(m.cameo.time))}</span></h5>
         <span class="where" data-tip="Em qual cena o Stan Lee aparece">📍 ${escapeHtml(m.cameo.where)}</span>
         <p>${escapeHtml(m.cameo.desc)}</p>
       </div>`
    : `<div class="stan-box">
         <h5>★ SEM CAMEO NESTE FILME</h5>
         <p>${escapeHtml(m.cameoNote || "")}</p>
       </div>`;

  const credits = POST_CREDITS[m.id] || [];
  const creditsHtml = credits.length
    ? credits
        .map(
          (pc) => `
        <div class="moment post-credit">
          <div class="t" data-tip="Minutagem aproximada (h:mm:ss) contada do início do filme, incluindo os créditos">~${escapeHtml(toHMS(pc.time))}</div>
          <div>
            <h5>${escapeHtml(pc.slot.charAt(0).toUpperCase() + pc.slot.slice(1))}</h5>
            <span class="where" data-tip="Onde a cena pós-créditos se passa">📍 ${escapeHtml(pc.where)}</span>
            <span class="slot-badge" data-tip="Posição da cena: meio dos créditos (após os créditos principais) ou fim (após TODOS os créditos)">${pc.slot === "fim dos créditos" ? "⏳ fique até o fim" : pc.slot === "antes dos créditos" ? "⚡ antes dos créditos" : "🎬 meio dos créditos"}</span>
            <p>${escapeHtml(pc.desc)}</p>
          </div>
        </div>`
        )
        .join("")
    : `<div class="moment post-credit"><div class="t">—</div><div><h5>Sem cena pós-créditos</h5><p>${escapeHtml(POST_CREDITS_NOTE)}</p></div></div>`;

  overlay.querySelector(".modal").innerHTML = `
    <button class="modal-close tip-bottom" data-tip="Fechar (ou aperte Esc)" onclick="closeModal()" aria-label="Fechar">✕</button>
    <div class="modal-banner" style="background: linear-gradient(150deg, ${m.gradient[0]}, ${m.gradient[1]})">
      <h3>${escapeHtml(m.title)}</h3>
      <div class="meta">${universeChip(m.universe)}${m.phase ? `<span data-tip="A Marvel organiza os filmes do MCU em 'fases'">Fase ${m.phase}</span>` : ""}<span data-tip="Ano de lançamento">${m.year}</span><span data-tip="Duração do filme">${escapeHtml(m.runtime)}</span><span class="meta-stream" data-tip="Onde assistir: plataforma principal (catálogos mudam — o link verifica no JustWatch)">▶ ${escapeHtml(m.streaming)} · <a href="${escapeHtml(m.justwatch)}" target="_blank" rel="noopener noreferrer" data-tip="Ver onde este filme está disponível agora no Brasil (JustWatch)">JustWatch ↗</a></span></div>
    </div>
    <div class="modal-body">
      ${
        m.trailer
          ? `<div class="trailer-box" data-tip="Trailer oficial — os momentos marcados com 🎬 aparecem aqui">
               <iframe src="https://www.youtube-nocookie.com/embed/${escapeHtml(m.trailer)}" title="Trailer oficial de ${escapeHtml(m.title)}" loading="lazy" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe>
             </div>
             <p class="trailer-fallback">Vídeo não carregou? <a href="${trailerWatchUrl}" target="_blank" rel="noopener noreferrer" data-tip="Bloqueadores de anúncio e VPN podem impedir o vídeo embutido — este link abre o trailer direto no YouTube">▶ Assista direto no YouTube</a></p>`
          : ""
      }
      <div class="moments-list">${momentsHtml}</div>
      <p class="time-note">⏱ Minutagem aproximada (horas:minutos:segundos): edições de cinema, Blu-ray e streaming variam alguns minutos entre si. Use como guia de maratona.</p>
      <div class="post-credits-block">
        <h4 class="pc-title" data-tip="Todas as cenas exibidas durante ou depois dos créditos deste filme, na ordem">🍿 CENAS PÓS-CRÉDITOS (${credits.length || "nenhuma"})</h4>
        <div class="moments-list">${creditsHtml}</div>
      </div>
      ${stanHtml}
    </div>`;

  overlay.classList.add("open");
  syncScrollLock();

  if (tab === "cameo") {
    setTimeout(() => {
      const box = overlay.querySelector(".stan-box");
      if (box) box.scrollIntoView({ behavior: "smooth", block: "center" });
    }, 350);
  } else if (tab === "credits") {
    setTimeout(() => {
      const box = overlay.querySelector(".post-credits-block");
      if (box) box.scrollIntoView({ behavior: "smooth", block: "center" });
    }, 350);
  }
}

function closeModal() {
  overlay.classList.remove("open");
  syncScrollLock();
}

overlay.addEventListener("click", (e) => {
  if (e.target === overlay) closeModal();
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") { closeModal(); closeEmailPreview(); }
});

/* ============================================================
   4. SEÇÃO STAN LEE — contador + grade de cameos
   ============================================================ */
function renderCameos() {
  const grid = document.getElementById("cameo-grid");
  grid.innerHTML = MOVIES.map((m) => {
    if (m.cameo) {
      return `
        <div class="col-12 col-md-6 col-xl-4 d-flex">
        <div class="cameo-card reveal w-100" role="button" tabindex="0" data-film="${m.id}" data-tip="Clique para ver a cena do cameo no filme — com trailer e minutagem">
          <header><h4>${escapeHtml(m.title)}</h4><span class="time">~${escapeHtml(toHMS(m.cameo.time))}</span></header>
          <p>${escapeHtml(m.cameo.desc)}</p>
          <span class="card-go">Ver a cena no filme →</span>
        </div>
        </div>`;
    }
    return `
      <div class="col-12 col-md-6 col-xl-4 d-flex">
      <div class="cameo-card tribute reveal w-100" role="button" tabindex="0" data-film="${m.id}" data-tip="Clique para ler a homenagem completa e ver o trailer do filme">
        <header><h4>${escapeHtml(m.title)}</h4><span class="time">${m.year}</span></header>
        <p>${escapeHtml(m.cameoNote)}</p>
        <span class="card-go">Ver a homenagem →</span>
      </div>
      </div>`;
  }).join("");
}

function animateCounters() {
  const totalCameos = MOVIES.filter((m) => m.cameo).length;
  const totalMoments = MOVIES.reduce((acc, m) => acc + m.moments.length, 0);
  const totalUniverses = new Set(MOVIES.map((m) => m.universe)).size;

  const animate = (el, target) => {
    if (!el) return;
    let start = null;
    const duration = 1600;
    const step = (ts) => {
      if (!start) start = ts;
      const p = Math.min((ts - start) / duration, 1);
      el.textContent = Math.floor((1 - Math.pow(1 - p, 3)) * target);
      if (p < 1) requestAnimationFrame(step);
      else el.textContent = target;
    };
    requestAnimationFrame(step);
  };

  // Cada contador anima quando ELE aparece na tela (antes, só o
  // cameo-count era observado — os stats do hero ficavam em 0).
  const targets = [
    ["cameo-count", totalCameos],
    ["stat-films", MOVIES.length],
    ["stat-cameos", totalCameos],
    ["stat-moments", totalMoments],
    ["stat-universes", totalUniverses],
  ];
  const io = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        const el = entry.target;
        io.unobserve(el);
        animate(el, Number(el.dataset.target));
      }
    },
    { threshold: 0.3 }
  );
  for (const [id, value] of targets) {
    const el = document.getElementById(id);
    if (!el) continue;
    el.dataset.target = value;
    // valor final já fica no lugar: se o observer não disparar
    // (aba em segundo plano etc.), o número nunca fica em 0
    el.textContent = value;
    io.observe(el);
  }
}

/* ============================================================
   5. CADASTRO — validação + armazenamento local (LGPD)
   - Consentimento explícito obrigatório (art. 7º, I da LGPD)
   - Dados ficam somente no navegador do titular (localStorage)
   - Descadastro disponível (direito de exclusão, art. 18)
   ============================================================ */
const STORAGE_KEY = "marvelhub_subscribers";

function getSubscribers() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
  } catch {
    return [];
  }
}

function updateSubscribersCount() {
  const el = document.getElementById("subscribers-count");
  // Base de exibição (prova social): soma-se ao total real de cadastros
  // deste navegador. Ajuste o número aqui conforme a base crescer.
  const DISPLAY_BASE = 78;
  const n = DISPLAY_BASE + getSubscribers().length;
  el.innerHTML = `<b>${n}</b> recruta${n === 1 ? "" : "s"} já cadastrado${n === 1 ? "" : "s"} nesta base`;
}

function showToast(message) {
  let toast = document.getElementById("toast");
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(showToast._timer);
  showToast._timer = setTimeout(() => toast.classList.remove("show"), 4000);
}

/* ============================================================
   5b. E-MAIL DE BOAS-VINDAS — prévia no site + envio opcional
   O HTML do e-mail vem de js/email.js. Com EMAIL_CONFIG ativo,
   o envio real acontece via REST do EmailJS (sem SDK, sem backend).
   Desativado: mostramos a prévia e nada sai do navegador.
   ============================================================ */
const emailOverlay = document.getElementById("email-overlay");

const EMAIL_STATUS = {
  sending: { cls: "sending", text: "📡 Enviando seu e-mail de boas-vindas…" },
  sent: { cls: "sent", text: "✅ E-mail de boas-vindas enviado! Confira sua caixa de entrada (e a de spam, vai que o Duende Verde apronta)." },
  demo: { cls: "demo", text: "👀 Prévia do e-mail de boas-vindas que a base preparou para você. O envio real é ativado quando o dono do site configura o serviço de e-mail (EmailJS) — até lá, nada sai do seu navegador." },
  error: { cls: "error", text: "⚠ O envio falhou agora, mas seu cadastro está salvo. Esta é a prévia do e-mail que você receberia." },
};

function setEmailStatus(state) {
  const box = emailOverlay.querySelector(".email-status");
  if (!box) return;
  const s = EMAIL_STATUS[state];
  box.className = `email-status ${s.cls}`;
  box.textContent = s.text;
}

function openEmailPreview(sub, html, state) {
  const heroLabel = MARVEL_EMAIL.HERO_LABELS[sub.hero] || "Multiverso";
  emailOverlay.querySelector(".modal").innerHTML = `
    <button class="modal-close tip-bottom" data-tip="Fechar a prévia (ou aperte Esc)" onclick="closeEmailPreview()" aria-label="Fechar">✕</button>
    <div class="modal-banner" style="background: linear-gradient(150deg, #7a1f1f, #1f4e9c)">
      <h3>Seu e-mail de boas-vindas ✉</h3>
      <div class="meta"><span data-tip="Seu herói escolhido no cadastro">🦸 ${escapeHtml(heroLabel)}</span><span data-tip="A agenda completa de envios está no e-mail e na seção de cadastro">📬 Frequência: boas-vindas na hora + resumo aos domingos</span></div>
    </div>
    <div class="email-status"></div>
    <div class="email-client" data-tip="Assim o e-mail chega na sua caixa de entrada — com sua agenda de envios e tudo">
      <div class="email-client-head">
        <span><b>De:</b> Marvel Hub &lt;base@marvelhub&gt;</span>
        <span><b>Para:</b> ${escapeHtml(sub.name)} &lt;${escapeHtml(sub.email)}&gt;</span>
        <span><b>Assunto:</b> ⚡ Bem-vindo(a) à base, ${escapeHtml(sub.name.split(" ")[0])}! — MARVEL HUB</span>
      </div>
      <div class="email-body-preview"><div>${html}</div></div>
    </div>`;
  setEmailStatus(state);
  emailOverlay.classList.add("open");
  syncScrollLock();
}

function closeEmailPreview() {
  emailOverlay.classList.remove("open");
  syncScrollLock();
}
window.closeEmailPreview = closeEmailPreview;

emailOverlay.addEventListener("click", (e) => {
  if (e.target === emailOverlay) closeEmailPreview();
});

async function deliverWelcomeEmail(sub) {
  const html = MARVEL_EMAIL.buildWelcomeEmailHtml(sub);
  const cfg = EMAIL_CONFIG;
  const enabled = cfg && cfg.enabled && cfg.publicKey && cfg.serviceId && cfg.templateId;

  if (!enabled) {
    openEmailPreview(sub, html, "demo");
    return;
  }

  openEmailPreview(sub, html, "sending");
  try {
    const res = await fetchWithTimeout("https://api.emailjs.com/api/v1.0/email/send", 9000, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        service_id: cfg.serviceId,
        template_id: cfg.templateId,
        user_id: cfg.publicKey,
        template_params: {
          to_email: sub.email,
          to_name: sub.name,
          subject: `⚡ Bem-vindo(a) à base, ${sub.name.split(" ")[0]}! — MARVEL HUB`,
          email_html: html,
        },
      }),
    });
    if (!res) throw new Error("sem resposta do EmailJS");
    setEmailStatus("sent");
    showToast("📧 E-mail de boas-vindas enviado para " + sub.email);
  } catch (err) {
    console.warn("Envio de e-mail falhou:", err.message);
    setEmailStatus("error");
  }
}

/* Bloco "quando você recebe e-mail — e por quê", ao lado do
   formulário: a mesma agenda (SCHEDULE) que vai dentro do e-mail. */
function renderMailSchedule() {
  const box = document.getElementById("mail-schedule");
  if (!box || !MARVEL_EMAIL || !Array.isArray(MARVEL_EMAIL.SCHEDULE)) return;
  box.innerHTML = `
    <h3 data-tip="Transparência total: exatamente quando e por que cada e-mail chega">📬 Quando você recebe e-mail — e por quê</h3>
    <p class="mail-sub">Sem caixa cheia: só o essencial, no dia certo.</p>
    ${MARVEL_EMAIL.SCHEDULE.map(
      (s) => `
      <div class="mail-row" data-tip="${escapeHtml(s.why)}">
        <span class="mail-ico">${s.icon}</span>
        <div><b>${escapeHtml(s.title)}</b><span class="mail-when">${escapeHtml(s.when)}</span><p>${escapeHtml(s.why)}</p></div>
      </div>`
    ).join("")}`;
}

function markError(field, message) {
  field.classList.add("error");
  field.querySelector(".msg").textContent = message;
}

function setupForm() {
  const form = document.getElementById("signup-form");
  const card = document.getElementById("form-card");

  // Fallback para navegadores sem :has() (Opera antigo etc.):
  // a classe .checked replica o destaque visual do chip.
  form.querySelectorAll(".checks input").forEach((input) => {
    const sync = () => input.closest("label").classList.toggle("checked", input.checked);
    input.addEventListener("change", sync);
    sync();
  });

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    let valid = true;

    const nameField = form.querySelector("#f-name").closest(".field");
    const emailField = form.querySelector("#f-email").closest(".field");
    const heroField = form.querySelector("#f-hero").closest(".field");
    const consentField = form.querySelector("#f-consent").closest(".field");

    const name = form.querySelector("#f-name").value.trim();
    const email = form.querySelector("#f-email").value.trim();
    const hero = form.querySelector("#f-hero").value;
    const consent = form.querySelector("#f-consent").checked;

    [nameField, emailField, heroField, consentField].forEach((f) => f.classList.remove("error"));

    if (!validateName(name)) {
      markError(nameField, `Codinome de 2 a ${NAME_MAX_LENGTH} caracteres`);
      valid = false;
    }
    if (!validateEmail(email)) {
      markError(emailField, "E-mail inválido");
      valid = false;
    } else if (getSubscribers().some((s) => s.email.toLowerCase() === email.toLowerCase())) {
      markError(emailField, "Este e-mail já está cadastrado");
      valid = false;
    }
    if (!hero) {
      markError(heroField, "Escolha um herói");
      valid = false;
    }
    if (!consent) {
      markError(consentField, "Consentimento obrigatório (LGPD)");
      valid = false;
    }

    if (!valid) {
      const firstError = form.querySelector(".field.error");
      if (firstError) {
        firstError.classList.add("shake");
        setTimeout(() => firstError.classList.remove("shake"), 500);
        firstError.scrollIntoView({ behavior: "smooth", block: "center" });
        const input = firstError.querySelector("input, select");
        if (input) input.focus({ preventScroll: true });
      }
      showToast("Verifique os campos destacados em vermelho ⚠");
      return;
    }

    const interests = [...form.querySelectorAll('input[name="interests"]:checked')].map((c) => c.value);

    const subscriber = { name, email, hero, interests, consent: true, consentAt: new Date().toISOString() };
    const subscribers = getSubscribers();
    subscribers.push(subscriber);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(subscribers));

    // textContent: entrada do usuário nunca vira HTML (XSS — SECURITY.md §9)
    document.getElementById("success-name").textContent = name.split(" ")[0].toUpperCase();
    card.classList.add("done");
    updateSubscribersCount();
    form.reset();

    // E-mail de boas-vindas: abre a prévia (e envia de verdade
    // quando o EmailJS está configurado em js/data.js).
    setTimeout(() => deliverWelcomeEmail(subscriber), 1200);

    setTimeout(() => card.classList.remove("done"), 6000);
  });

  updateSubscribersCount();
}

/* Descadastro (art. 18 da LGPD — eliminação dos dados).
   Resposta neutra: não confirma se o e-mail existia
   (proteção contra enumeração — SECURITY.md §14). */
function setupUnsubscribe() {
  const form = document.getElementById("unsubscribe-form");
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const email = form.querySelector("#u-email").value.trim();

    if (!validateEmail(email)) {
      showToast("Informe um e-mail válido.");
      return;
    }

    const subscribers = getSubscribers();
    const remaining = subscribers.filter((s) => s.email.toLowerCase() !== email.toLowerCase());
    if (remaining.length !== subscribers.length) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(remaining));
      updateSubscribersCount();
    }

    form.reset();
    showToast("Se o e-mail estava cadastrado, os dados foram removidos deste navegador.");
  });
}

/* ============================================================
   6. UI GERAL — navbar, reveal, marquee, boas-vindas
   ============================================================ */
const WELCOME_KEY = "marvelhub_welcomed";

function setupWelcome() {
  const pop = document.getElementById("welcome-pop");
  if (!pop) return;

  let welcomed = null;
  try {
    welcomed = localStorage.getItem(WELCOME_KEY);
  } catch {
    // localStorage indisponível (modo privado etc.): não insiste
    return;
  }
  if (welcomed) return;

  const dismiss = () => {
    pop.classList.remove("show");
    try {
      localStorage.setItem(WELCOME_KEY, "1");
    } catch {
      // sem persistência: o cartão volta na próxima visita, tudo bem
    }
  };

  setTimeout(() => pop.classList.add("show"), 1200);
  document.getElementById("welcome-ok").addEventListener("click", dismiss);
  document.getElementById("welcome-close").addEventListener("click", dismiss);
}
function setupNav() {
  const nav = document.getElementById("nav");
  const toggle = document.getElementById("menu-toggle");
  const links = document.getElementById("nav-links");
  const backdrop = document.getElementById("nav-backdrop");
  const more = document.getElementById("nav-more");
  const moreBtn = document.getElementById("nav-more-btn");

  window.addEventListener("scroll", () => {
    nav.classList.toggle("scrolled", window.scrollY > 40);
  }, { passive: true });

  const syncToggle = (open) => {
    toggle.setAttribute("aria-expanded", String(open));
    toggle.setAttribute("aria-label", open ? "Fechar menu" : "Abrir menu");
    toggle.textContent = open ? "✕" : "☰";
  };
  const closeDrawer = () => {
    links.classList.remove("open");
    backdrop.classList.remove("show");
    syncToggle(false);
    syncScrollLock();
  };
  const openDrawer = () => {
    links.classList.add("open");
    backdrop.classList.add("show");
    syncToggle(true);
    syncScrollLock();
  };

  toggle.addEventListener("click", () =>
    links.classList.contains("open") ? closeDrawer() : openDrawer()
  );
  backdrop.addEventListener("click", closeDrawer);

  /* Gaveta aberta + janela alargada (rotação do celular, arrastar
     a janela no PC): sem isto, a trava de scroll vazava e a página
     ficava paralisada no desktop. */
  window.addEventListener("resize", () => {
    if (window.innerWidth > 1080 && links.classList.contains("open")) closeDrawer();
  }, { passive: true });
  links.addEventListener("click", (e) => {
    if (e.target.tagName === "A") { closeDrawer(); more.classList.remove("open"); moreBtn.setAttribute("aria-expanded", "false"); }
  });

  /* Dropdown "Mais": clique abre/fecha; fora ou Esc fecha */
  moreBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    const open = more.classList.toggle("open");
    moreBtn.setAttribute("aria-expanded", String(open));
  });
  document.addEventListener("click", (e) => {
    if (!more.contains(e.target)) {
      more.classList.remove("open");
      moreBtn.setAttribute("aria-expanded", "false");
    }
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") { closeDrawer(); more.classList.remove("open"); moreBtn.setAttribute("aria-expanded", "false"); }
  });
}

/* ============================================================
   6b. CONTROLES DAS PARTES DINÂMICAS
   - Pausa/play nos banners (vitrine de cenas + faixa de nomes)
   - Autoplay dos carrosséis de personagens (avança a cada 4,5s;
     suspensa com o mouse em cima; preferência salva no navegador)
   ============================================================ */
function setupAnimControls() {
  document.querySelectorAll("[data-anim-target]").forEach((btn) => {
    const target = document.getElementById(btn.dataset.animTarget);
    if (!target) return;
    const sync = () => {
      const paused = target.classList.contains("paused");
      btn.textContent = paused ? "▶" : "⏸";
      btn.setAttribute("aria-label", paused ? "Retomar animação" : "Pausar animação");
    };
    btn.addEventListener("click", () => {
      target.classList.toggle("paused");
      sync();
    });
    sync();
  });
}

const AUTOPLAY_KEY = "marvelhub_carousel_autoplay";

function setupCarouselAutoplay() {
  const btn = document.getElementById("carousel-autoplay");
  const grid = document.getElementById("character-grid");
  if (!btn || !grid) return;

  let timer = null;
  let hovering = false;
  const label = btn.querySelector("span");

  const advance = () => {
    if (document.hidden || hovering) return;
    grid.querySelectorAll(".carousel .carousel-btn.next").forEach((b) => b.click());
  };
  const syncBtn = () => {
    btn.classList.toggle("active", !!timer);
    label.textContent = timer ? "⏸ Pausar carrossel" : "▶ Rodar sozinho";
  };
  const start = () => {
    if (timer) return;
    timer = setInterval(advance, 4500);
    syncBtn();
    try { localStorage.setItem(AUTOPLAY_KEY, "1"); } catch {}
  };
  const stop = () => {
    clearInterval(timer);
    timer = null;
    syncBtn();
    try { localStorage.setItem(AUTOPLAY_KEY, "0"); } catch {}
  };

  btn.addEventListener("click", () => (timer ? stop() : start()));

  // Mouse em cima de um card segura a cena atual
  grid.addEventListener("mouseenter", () => { hovering = true; });
  grid.addEventListener("mouseleave", () => { hovering = false; });

  // Navegação manual reinicia o relógio (sem brigar com o clique)
  grid.addEventListener("click", (e) => {
    if (timer && e.target.closest(".carousel-btn")) {
      clearInterval(timer);
      timer = setInterval(advance, 4500);
    }
  });

  // Preferência salva da última visita
  let saved = null;
  try { saved = localStorage.getItem(AUTOPLAY_KEY); } catch {}
  if (saved === "1") start();
  syncBtn();
}

let revealObserver;
function observeReveals() {
  if (!revealObserver) {
    revealObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("visible");
            revealObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 }
    );
  }
  document.querySelectorAll(".reveal:not(.visible)").forEach((el) => revealObserver.observe(el));
}

function setupMarquee() {
  const track = document.getElementById("marquee-track");
  const words = ["HOMEM-ARANHA", "VINGADORES", "STAN LEE", "EXCELSIOR", "WAKANDA", "THOR", "DOUTOR ESTRANHO", "GUARDIÕES", "PANTERA NEGRA", "MULTIVERSO"];
  const html = words.map((w) => `<span>✦ ${w}</span>`).join("");
  track.innerHTML = html + html; // duplicado para loop infinito
}

/* Vitrine de mídia: stills oficiais (thumbnails dos trailers do
   YouTube) rolando logo abaixo do hero. */
function renderMediaStrip() {
  const track = document.getElementById("media-track");
  if (!track) return;
  const imgs = FEATURED.map((id) => MOVIES.find((m) => m.id === id))
    .filter((m) => m && m.trailer)
    .map(
      (m) =>
        `<img src="https://i.ytimg.com/vi/${escapeHtml(m.trailer)}/hqdefault.jpg" alt="${escapeHtml(m.title)}" title="${escapeHtml(m.title)}" data-tip="Cena real do trailer de ${escapeHtml(m.title)} — passe o mouse para pausar a vitrine" loading="lazy" />`
    )
    .join("");
  track.innerHTML = imgs + imgs; // duplicado para loop infinito
}

/* Cards com data-film abrem o modal daquele filme: um listener por
   grade (delegação) cobre clique, Enter e Espaço — inclusive após
   re-renderizações (filtros do mapa) e funciona em qualquer browser. */
function setupCardModals(gridId, tab) {
  const grid = document.getElementById(gridId);
  if (!grid) return;
  grid.addEventListener("click", (e) => {
    const card = e.target.closest("[data-film]");
    if (card) openModal(card.dataset.film, tab);
  });
  grid.addEventListener("keydown", (e) => {
    if (e.key !== "Enter" && e.key !== " ") return;
    const card = e.target.closest("[data-film]");
    if (card) {
      e.preventDefault();
      openModal(card.dataset.film, tab);
    }
  });
}

/* ============================================================
   BOOT
   ============================================================ */
// Inline onclick="openModal(...)" precisa de funções globais
window.openModal = openModal;
window.closeModal = closeModal;

document.addEventListener("DOMContentLoaded", () => {
  loadNews();
  setupUniverseFilters();
  renderTimeline();
  renderSeries();
  renderCuriosities();
  renderComics();
  renderSpiderVerse();
  renderVillains();
  renderVillainCases();
  renderCharacters();
  renderCharStrips();
  renderLegendary();
  renderCommunities();
  renderCameos();
  animateCounters();
  setupEpicQuote();
  setupForm();
  setupUnsubscribe();
  renderMailSchedule();
  setupNav();
  setupCardModals("timeline-track", "moments");
  setupCardModals("curiosity-grid", "moments");
  setupCardModals("cameo-grid", "cameo");
  setupMarquee();
  renderMediaStrip();
  setupAnimControls();
  setupCarouselAutoplay();
  setupWelcome();
  observeReveals();
});
})();
