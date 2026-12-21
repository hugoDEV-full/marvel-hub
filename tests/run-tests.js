/* ============================================================
   MARVEL HUB — Testes (zero dependências, roda com `node`)
   Execução: npm test  (ou: node tests/run-tests.js)

   Cobre (TDD.md §9):
   - happy path e casos de borda das funções de validação
   - sanitização contra XSS (TDD.md §11)
   - integridade do catálogo de filmes (regressão)
   ============================================================ */

const assert = require("node:assert/strict");

// data.js escreve em window (browser); em Node, simulamos o global.
global.window = {};

const lib = require("../js/lib.js");
require("../js/data.js");

const { MOVIES, SERIES, UNIVERSES, POST_CREDITS } = global.window.MARVEL_DATA;
let passed = 0;

function test(name, fn) {
  fn();
  passed++;
  console.log(`  ok - ${name}`);
}

console.log("\n== escapeHtml (prevenção a XSS) ==");

test("escapa tags de script", () => {
  assert.equal(
    lib.escapeHtml('<script>alert("xss")</script>'),
    "&lt;script&gt;alert(&quot;xss&quot;)&lt;/script&gt;"
  );
});

test("escapa atributos com aspas e apóstrofo", () => {
  assert.equal(lib.escapeHtml(`" onload="x'`), "&quot; onload=&quot;x&#39;");
});

test("escapa e comercial", () => {
  assert.equal(lib.escapeHtml("Tom & Jerry"), "Tom &amp; Jerry");
});

test("não altera texto seguro", () => {
  assert.equal(lib.escapeHtml("Vingadores: Ultimato"), "Vingadores: Ultimato");
});

test("converte null/undefined para string vazia", () => {
  assert.equal(lib.escapeHtml(null), "");
  assert.equal(lib.escapeHtml(undefined), "");
});

console.log("\n== validateEmail ==");

test("aceita e-mails válidos", () => {
  assert.equal(lib.validateEmail("peter@oscorp.com"), true);
  assert.equal(lib.validateEmail("mj.watson@daily-bugle.net"), true);
});

test("rejeita e-mails inválidos", () => {
  assert.equal(lib.validateEmail(""), false);
  assert.equal(lib.validateEmail("sem-arroba.com"), false);
  assert.equal(lib.validateEmail("a@b"), false);
  assert.equal(lib.validateEmail("@dominio.com"), false);
  assert.equal(lib.validateEmail(null), false);
  assert.equal(lib.validateEmail(42), false);
});

test("rejeita e-mail acima do tamanho máximo", () => {
  assert.equal(lib.validateEmail("a".repeat(250) + "@x.com"), false);
});

console.log("\n== validateName ==");

test("aceita nomes e codinomes válidos", () => {
  assert.equal(lib.validateName("Hugo Leonardo"), true);
  assert.equal(lib.validateName("Spidey"), true);
});

test("rejeita nome vazio ou curto demais", () => {
  assert.equal(lib.validateName(""), false);
  assert.equal(lib.validateName("   "), false);
  assert.equal(lib.validateName("A"), false);
  assert.equal(lib.validateName(null), false);
});

test("rejeita nome acima do tamanho máximo", () => {
  assert.equal(lib.validateName("x".repeat(lib.NAME_MAX_LENGTH + 1)), false);
  assert.equal(lib.validateName("x".repeat(lib.NAME_MAX_LENGTH)), true);
});

console.log("\n== stripHtml ==");

test("remove tags mantendo o texto", () => {
  assert.equal(lib.stripHtml('<a href="https://x.com">Marvel anuncia filme</a>'), "Marvel anuncia filme");
  assert.equal(lib.stripHtml("<p>Olá <b>mundo</b></p>"), "Olá mundo");
});

test("lida com entrada vazia e nula", () => {
  assert.equal(lib.stripHtml(""), "");
  assert.equal(lib.stripHtml(null), "");
});

console.log("\n== truncate ==");

test("corta texto longo com reticências", () => {
  const long = "a".repeat(300);
  const out = lib.truncate(long, 100);
  assert.equal(out.length, 101); // 100 + "…"
  assert.ok(out.endsWith("…"));
});

test("mantém texto curto intacto", () => {
  assert.equal(lib.truncate("curto", 100), "curto");
});

test("não corta palavra no meio quando possível", () => {
  const out = lib.truncate("homem aranha de volta ao lar", 12);
  assert.ok(!out.endsWith("an…"), "cortou no meio da palavra");
});

console.log("\n== safeUrl (defesa contra javascript: e afins) ==");

test("aceita apenas http/https", () => {
  assert.equal(lib.safeUrl("https://site.com/noticia"), "https://site.com/noticia");
  assert.equal(lib.safeUrl("http://site.com"), "http://site.com");
});

test("bloqueia protocolos perigosos", () => {
  assert.equal(lib.safeUrl("javascript:alert(1)"), "");
  assert.equal(lib.safeUrl("data:text/html,<script>"), "");
  assert.equal(lib.safeUrl("vbscript:x"), "");
  assert.equal(lib.safeUrl(null), "");
});

console.log("\n== Integridade do catálogo (regressão) ==");

test("catálogo cobre o multiverso (51 filmes)", () => {
  assert.ok(MOVIES.length >= 50, `esperava >= 50, veio ${MOVIES.length}`);
});

test("todos os universos declarados existem no mapa", () => {
  for (const m of MOVIES) {
    assert.ok(UNIVERSES[m.universe], `universo desconhecido em ${m.id}: ${m.universe}`);
  }
});

test("cada universo tem pelo menos 2 filmes", () => {
  for (const key of Object.keys(UNIVERSES)) {
    const n = MOVIES.filter((m) => m.universe === key).length;
    assert.ok(n >= 2, `universo ${key} com apenas ${n} filme(s)`);
  }
});

test("ids de filmes são únicos", () => {
  const ids = MOVIES.map((m) => m.id);
  assert.equal(new Set(ids).size, ids.length);
});

test("todo momento tem minutagem E localização da cena", () => {
  for (const m of MOVIES) {
    assert.ok(Array.isArray(m.moments) && m.moments.length > 0, `sem momentos: ${m.id}`);
    for (const mo of m.moments) {
      assert.ok(mo.time && mo.title && mo.desc, `momento incompleto em ${m.id}`);
      assert.ok(mo.where && mo.where.length > 3, `momento sem localização em ${m.id}: ${mo.title}`);
    }
  }
});

test("todo cameo tem minutagem E localização", () => {
  for (const m of MOVIES.filter((x) => x.cameo)) {
    assert.ok(m.cameo.time && m.cameo.where && m.cameo.desc, `cameo incompleto em ${m.id}`);
  }
});

test("todo filme tem cameo ou nota de tributo", () => {
  for (const m of MOVIES) {
    assert.ok(m.cameo || m.cameoNote, `sem cameo/tributo: ${m.id}`);
  }
});

test("todo filme tem registro de pós-créditos (mesmo que vazio)", () => {
  for (const m of MOVIES) {
    assert.ok(Object.prototype.hasOwnProperty.call(POST_CREDITS, m.id), `sem registro de pós-créditos: ${m.id}`);
  }
});

test("cenas pós-créditos têm posição, minutagem h:mm:ss, local e descrição", () => {
  let total = 0;
  for (const [id, scenes] of Object.entries(POST_CREDITS)) {
    for (const pc of scenes) {
      total++;
      assert.ok(pc.slot && pc.slot.length > 3, `pós-créditos sem posição: ${id}`);
      assert.ok(/^\d+:\d{2}:\d{2}$/.test(pc.time), `pós-créditos sem tempo h:mm:ss em ${id}: ${pc.time}`);
      assert.ok(pc.where && pc.where.length > 3, `pós-créditos sem local em ${id}`);
      assert.ok(pc.desc && pc.desc.length > 10, `pós-créditos sem descrição em ${id}`);
    }
  }
  assert.ok(total >= 40, `poucas cenas pós-créditos catalogadas: ${total}`);
});

test("trailers são IDs válidos do YouTube (11 caracteres)", () => {
  const withTrailer = MOVIES.filter((m) => m.trailer);
  assert.ok(withTrailer.length >= 45, "trailers demais ausentes");
  for (const m of withTrailer) {
    assert.match(m.trailer, /^[A-Za-z0-9_-]{11}$/, `ID inválido em ${m.id}`);
  }
});

test("séries têm título, tagline e trailer válido", () => {
  assert.ok(SERIES.length >= 10, `esperava >= 10 séries, veio ${SERIES.length}`);
  const ids = SERIES.map((s) => s.id);
  assert.equal(new Set(ids).size, ids.length, "ids de séries duplicados");
  for (const s of SERIES) {
    assert.ok(s.title && s.tagline && s.years, `série incompleta: ${s.id}`);
    assert.match(s.trailer, /^[A-Za-z0-9_-]{11}$/, `trailer inválido em ${s.id}`);
  }
});

test("aranhas do multiverso completos", () => {
  const sp = global.window.MARVEL_DATA.SPIDER_PEOPLE;
  assert.ok(sp.length >= 8, `esperava >= 8 aranhas, veio ${sp.length}`);
  for (const s of sp) {
    assert.ok(s.name && s.alias && s.desc && s.symbol, `aranha incompleto: ${s.name}`);
  }
});

test("conteúdo nativo: notícias, curiosidades e HQs completos", () => {
  assert.ok(global.window.MARVEL_DATA.CURIOSITIES.length >= 8, "curiosidades insuficientes");
  assert.ok(global.window.MARVEL_DATA.COMICS.length >= 6, "HQs insuficientes");
  for (const n of global.window.MARVEL_DATA.NEWS_CURATED) {
    assert.ok(n.title && n.summary && n.tag, "notícia incompleta");
  }
  for (const c of global.window.MARVEL_DATA.COMICS) {
    assert.ok(c.title && c.year && c.creators && c.why, `HQ incompleta: ${c.title}`);
  }
});

test("aranhas, HQs, curiosidades e notícias têm imagem real (frame de trailer)", () => {
  const d = global.window.MARVEL_DATA;
  // Só Aranhas com frame verificado visualmente têm imagem — os demais
  // usam o card em gradiente (imagem errada é pior que nenhuma).
  const aranhasComImg = d.SPIDER_PEOPLE.filter((s) => s.img);
  assert.ok(aranhasComImg.length >= 3, `poucas aranhas com imagem: ${aranhasComImg.length}`);
  for (const s of aranhasComImg) assert.ok(s.img.includes("i.ytimg.com"), `imagem de aranha inválida: ${s.name}`);
  for (const c of d.COMICS) assert.ok(c.img && c.img.includes("i.ytimg.com"), `HQ sem imagem: ${c.title}`);
  for (const c of d.CURIOSITIES) assert.ok(c.img && c.img.includes("i.ytimg.com"), `curiosidade sem imagem: ${c.title}`);
  for (const n of d.NEWS_CURATED) assert.ok(n.img && n.img.includes("i.ytimg.com"), `notícia sem imagem: ${n.title}`);
  assert.ok(d.STAN_LEE.photo.includes("upload.wikimedia.org"), "foto do Stan Lee ausente");
});

test("comunidades de fãs têm nome, plataforma, escopo, link e descrição", () => {
  const d = global.window.MARVEL_DATA;
  assert.ok(d.COMMUNITIES.length >= 8, "poucas comunidades catalogadas");
  const scopes = new Set(d.COMMUNITIES.map((c) => c.scope));
  assert.ok(scopes.has("MUNDO") && scopes.has("BR"), "faltam comunidades do mundo ou do Brasil");
  for (const c of d.COMMUNITIES) {
    assert.ok(c.name && c.platform && c.members && c.desc, `comunidade incompleta: ${c.name}`);
    assert.ok(/^https:\/\//.test(c.url), `link inválido: ${c.name}`);
  }
});

test("Thanos em destaque e vilões completos com imagem", () => {
  const d = global.window.MARVEL_DATA;
  assert.ok(d.THANOS.name === "Thanos" && d.THANOS.facts.length >= 5, "Thanos incompleto");
  assert.ok(/i\.ytimg\.com|cdn\.marvel\.com/.test(d.THANOS.img), "Thanos sem imagem");
  assert.ok(d.VILLAINS.length >= 10, "poucos vilões catalogados");
  for (const v of d.VILLAINS) {
    assert.ok(v.name && v.alias && v.film && v.desc, `vilão incompleto: ${v.name}`);
    assert.ok(v.img && /i\.ytimg\.com|cdn\.marvel\.com/.test(v.img), `vilão sem imagem: ${v.name}`);
  }
});

test("frases épicas têm citação, autor, filme e minutagem", () => {
  const d = global.window.MARVEL_DATA;
  assert.ok(d.EPIC_QUOTES.length >= 12, "poucas frases épicas");
  for (const q of d.EPIC_QUOTES) {
    assert.ok(q.quote && q.who && q.film && q.time, `frase incompleta: ${q.quote}`);
  }
});

test("todo filme e série informa onde assistir + link JustWatch", () => {
  const d = global.window.MARVEL_DATA;
  for (const m of d.MOVIES) {
    assert.ok(m.streaming && m.streaming.length > 2, `sem streaming: ${m.id}`);
    assert.ok(m.justwatch.startsWith("https://www.justwatch.com/br/busca"), `sem link JustWatch: ${m.id}`);
  }
  for (const s of d.SERIES) {
    assert.ok(s.streaming === "Disney+", `série sem Disney+: ${s.id}`);
    assert.ok(s.justwatch.startsWith("https://www.justwatch.com/br/busca"), `série sem JustWatch: ${s.id}`);
  }
});

test("Doutor Destino tem spotlight completo", () => {
  const d = global.window.MARVEL_DATA;
  assert.ok(d.DOOM.name && d.DOOM.alias && d.DOOM.quote, "Doom incompleto");
  assert.ok(d.DOOM.facts.length >= 5, "poucos fatos do Doom");
  assert.ok(d.DOOM.movies.length >= 3, "filmes do Doom ausentes");
  assert.ok(/i.ytimg.com|cdn.marvel.com/.test(d.DOOM.img), "Doom sem imagem");
});

test("contraditório dos vilões: defesa, acusação e veredito", () => {
  const d = global.window.MARVEL_DATA;
  assert.ok(d.VILLAIN_CASES.length >= 6, "poucos casos no contraditório");
  for (const c of d.VILLAIN_CASES) {
    assert.ok(c.name && c.side && c.truth && c.verdict, `caso incompleto: ${c.name}`);
  }
});

test("personagens têm arco completo (começo/meio/fim), multiverso e imagem HD", () => {
  const d = global.window.MARVEL_DATA;
  assert.ok(d.CHARACTERS.length >= 15, "poucos personagens");
  const names = d.CHARACTERS.map((c) => c.name);
  for (const must of ["Thanos", "Victor Von Doom", "Peter Parker", "Miles Morales", "Erik Lehnsherr", "Charles Xavier"]) {
    assert.ok(names.includes(must), `personagem obrigatório ausente: ${must}`);
  }
  for (const c of d.CHARACTERS) {
    assert.ok(c.arc.inicio && c.arc.meio && c.arc.fim, `arco incompleto: ${c.name}`);
    assert.ok(c.multiverse, `sem multiverso: ${c.name}`);
    assert.ok(/i\.ytimg\.com\/vi\/.+\/(maxresdefault|hqdefault|hq1|hq2|hq3)\.jpg$/.test(c.img) || c.img.startsWith("https://cdn.marvel.com/content/"), `imagem principal inválida: ${c.name}`);
  }
  // Quase todas as imagens principais são 1280x720; exceções pontuais
  // usam frame 480x360 ou arte oficial quando é o que mostra o personagem.
  const emHD = d.CHARACTERS.filter((c) => c.img.includes("maxresdefault") || c.img.includes("cdn.marvel.com")).length;
  assert.ok(emHD >= 15, `poucas imagens principais em HD: ${emHD}`);
});

test("tiras de personagens espalhadas: seções válidas e nomes resolvíveis", () => {
  const d = global.window.MARVEL_DATA;
  assert.ok(Array.isArray(d.CHAR_STRIPS) && d.CHAR_STRIPS.length >= 5, "poucas tiras de personagens");
  const sections = d.CHAR_STRIPS.map((s) => s.section);
  assert.ok(new Set(sections).size === sections.length, "seção com tira duplicada");
  for (const must of ["top", "timeline", "noticias"]) {
    assert.ok(sections.includes(must), `tira obrigatória ausente na seção: ${must}`);
  }
  for (const strip of d.CHAR_STRIPS) {
    assert.ok(strip.title && strip.tip, `tira sem título/tooltip: ${strip.section}`);
    for (const n of strip.names) {
      const c =
        d.CHARACTERS.find((x) => x.name === n) ||
        d.SPIDER_PEOPLE.find((x) => x.name === n);
      assert.ok(c, `nome não resolvido na tira ${strip.section}: ${n}`);
      assert.ok(c.img, `personagem sem imagem na tira ${strip.section}: ${n}`);
    }
  }
});

test("todo personagem tem galeria de carrossel com cenas reais verificadas", () => {
  let com3ouMais = 0;
  for (const c of global.window.MARVEL_DATA.CHARACTERS) {
    assert.ok(Array.isArray(c.gallery), `sem galeria: ${c.name}`);
    assert.ok(c.gallery.length >= 2, `galeria pequena demais (${c.gallery.length}): ${c.name}`);
    if (c.gallery.length >= 3) com3ouMais++;
    for (const g of c.gallery) {
      const deTrailer = g.startsWith("https://i.ytimg.com/vi/") && /\/(maxresdefault|hqdefault|hq1|hq2|hq3)\.jpg$/.test(g);
      const deArteMarvel = g.startsWith("https://cdn.marvel.com/content/");
      assert.ok(deTrailer || deArteMarvel, `imagem fora das fontes oficiais: ${c.name}`);
    }
    assert.ok(new Set(c.gallery).size === c.gallery.length, `galeria com imagem duplicada: ${c.name}`);
  }
  // Thanos é a única exceção com 2 (trailers mal o mostram nos frames
  // automáticos) — todos os outros têm 3 ou mais frames verificados.
  assert.ok(com3ouMais >= 17, `poucos personagens com 3+ frames: ${com3ouMais}`);
});

test("galeria lendária: Doom, Thanos e Aranha preto com imagens oficiais", () => {
  const g = global.window.MARVEL_DATA.LEGENDARY_GALLERY;
  assert.ok(Array.isArray(g) && g.length >= 9, "galeria lendária pequena");
  const tags = g.reduce((acc, x) => ({ ...acc, [x.tag]: (acc[x.tag] || 0) + 1 }), {});
  for (const t of ["Doom", "Thanos", "Aranha"]) {
    assert.ok(tags[t] >= 3, `núcleo ${t} com poucas imagens: ${tags[t] || 0}`);
  }
  for (const x of g) {
    assert.ok(x.title && x.sub, `item sem título/fonte: ${x.title}`);
    const valida = x.img.startsWith("https://i.ytimg.com/vi/") || x.img.startsWith("https://cdn.marvel.com/content/");
    assert.ok(valida, `imagem fora das fontes oficiais: ${x.title}`);
  }
});

test("todo conteúdo tem destino de aprofundamento (link externo ou filme)", () => {
  const d = global.window.MARVEL_DATA;
  const ids = new Set(d.MOVIES.map((m) => m.id));
  const checkLink = (x, label) => assert.ok(/^https:\/\//.test(x.link), `link inválido em ${label}`);
  d.CHARACTERS.forEach((c) => checkLink(c, c.name));
  d.VILLAINS.forEach((v) => checkLink(v, v.name));
  d.SPIDER_PEOPLE.forEach((s) => checkLink(s, s.name));
  d.COMICS.forEach((c) => checkLink(c, c.title));
  d.VILLAIN_CASES.forEach((c) => checkLink(c, c.name));
  checkLink(d.THANOS, "THANOS");
  checkLink(d.DOOM, "DOOM");
  for (const n of d.NEWS_CURATED) {
    assert.ok(n.link === "#hqs" || /^https:\/\//.test(n.link), `notícia sem link: ${n.title}`);
  }
  for (const c of d.CURIOSITIES) {
    assert.ok(ids.has(c.film), `curiosidade sem filme válido: ${c.title}`);
  }
});

test("nenhuma chave privada é exposta no frontend", () => {
  const keys = Object.keys(global.window.MARVEL_DATA.API_CONFIG);
  assert.ok(!keys.some((k) => k.toLowerCase().includes("private")), "chave privada no frontend!");
});

console.log("\n== E-mail de boas-vindas ==");

const email = require("../js/email.js");

test("configuração de envio existe, ativada e sem chave privada no frontend", () => {
  const cfg = global.window.MARVEL_DATA.EMAIL_CONFIG;
  assert.equal(typeof cfg.enabled, "boolean");
  assert.equal(cfg.enabled, true); // ativa: credenciais EmailJS configuradas
  for (const key of ["publicKey", "serviceId", "templateId"]) {
    assert.ok(Object.prototype.hasOwnProperty.call(cfg, key), `chave ausente: ${key}`);
    assert.ok(String(cfg[key]).length > 0, `chave vazia: ${key}`);
  }
  assert.ok(!Object.keys(cfg).some((k) => k.toLowerCase().includes("private")), "chave privada no frontend!");
});

test("agenda de envios tem 4 comunicações com quando e por quê", () => {
  assert.equal(email.SCHEDULE.length, 4);
  for (const s of email.SCHEDULE) {
    assert.ok(s.icon && s.when && s.title && s.why, `item incompleto: ${s.title}`);
  }
  assert.ok(email.SCHEDULE.some((s) => s.when.includes("domingo")), "resumo semanal ausente");
});

test("template do e-mail personaliza nome e herói, com agenda e CTA", () => {
  const html = email.buildWelcomeEmailHtml({ name: "Peter Parker", email: "peter@dailybugle.com", hero: "homem-aranha" });
  assert.ok(html.includes("Peter"), "nome ausente");
  assert.ok(html.includes("Homem-Aranha"), "herói ausente");
  assert.ok(html.includes("Todo domingo"), "agenda ausente");
  assert.ok(html.includes(email.SITE_URL), "CTA para o site ausente");
  assert.ok(html.includes("LGPD"), "nota de consentimento ausente");
  assert.ok(html.includes("Hugo Leonardo"), "crédito do criador ausente");
});

test("template escapa entradas do usuário (XSS)", () => {
  const html = email.buildWelcomeEmailHtml({ name: '<script>alert("x")</script>', email: "a@b.com", hero: "thor" });
  assert.ok(!html.includes("<script>alert"), "nome não escapado no e-mail");
});

console.log(`\n${passed} testes passaram.\n`);
