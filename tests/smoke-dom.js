/* ============================================================
   MARVEL HUB — Teste de fumaça com DOM real (jsdom)
   Reproduz o que o navegador executa e garante que todas as
   seções dinâmicas renderizam. É o teste de regressão para
   "o site abre sem conteúdo".

   Execução: node tests/smoke-dom.js   (requer `npm install`)
   ============================================================ */

const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { JSDOM } = require("jsdom");

const root = path.join(__dirname, "..");
const html = fs.readFileSync(path.join(root, "index.html"), "utf8");
const read = (f) => fs.readFileSync(path.join(root, f), "utf8");

async function main() {
  const dom = new JSDOM(html, {
    url: "https://localhost/",
    runScripts: "outside-only",
    pretendToBeVisual: true,
  });
  const { window } = dom;

  // Stubs de APIs que o jsdom não implementa
  window.fetch = (url) =>
    String(url).includes("api.emailjs.com")
      ? Promise.resolve({ ok: true, status: 200, text: () => Promise.resolve("OK") })
      : Promise.reject(new Error("offline no teste"));
  window.HTMLElement.prototype.scrollIntoView = window.HTMLElement.prototype.scrollIntoView || function () {};
  window.IntersectionObserver = class {
    constructor(cb) { this.cb = cb; }
    observe(el) { el.classList.add("visible"); } // revela imediatamente
    unobserve() {}
    disconnect() {}
  };

  // Executa os scripts CONCATENADOS em um único eval: reproduz o
  // comportamento do navegador, onde scripts clássicos compartilham
  // o escopo global léxico. É o que detecta colisões de const entre
  // arquivos (bug real que esvaziava o site: "Identifier already
  // declared"). Um eval por arquivo mascara esse erro.
  const bundle = ["js/lib.js", "js/data.js", "js/email.js", "js/app.js"].map(read).join("\n;\n");
  window.eval(bundle);

  // O boot roda no DOMContentLoaded natural do jsdom;
  // "load" garante que ele já aconteceu.
  await new Promise((r) => window.addEventListener("load", r));

  // loadNews é assíncrono: espera a cascata de fallback terminar
  await new Promise((r) => setTimeout(r, 200));

  const $ = (sel) => window.document.querySelector(sel);
  const $$ = (sel) => window.document.querySelectorAll(sel);

  let passed = 0;
  const test = (name, fn) => { fn(); passed++; console.log(`  ok - ${name}`); };

  console.log("\n== Renderização das seções dinâmicas ==");

  test("mapa de filmes renderiza todos os filmes", () => {
    assert.equal($$("#timeline-track .movie-card").length, 51);
  });

  test("cada filme tem botões de momentos, pós-créditos e cameo", () => {
    assert.equal($$("#timeline-track .mini-btn").length, 153);
    assert.equal($$("#timeline-track .mini-btn.credits").length, 51);
  });

  test("todos os pôsteres exibem imagem real (thumbnail do trailer)", () => {
    const imgs = $$("#timeline-track .poster-img");
    assert.equal(imgs.length, 51);
    for (const img of imgs) {
      assert.ok(img.src.startsWith("https://i.ytimg.com/vi/"), `src inválido: ${img.src}`);
      assert.equal(img.getAttribute("loading"), "lazy");
    }
  });

  test("vitrine de mídia rola os destaques (duplicada para loop)", () => {
    assert.equal($$("#media-track img").length, 28);
  });

  test("banners das séries exibem imagem real", () => {
    assert.equal($$("#series-strip .series-img").length, 10);
  });

  test("séries renderizam", () => {
    assert.equal($$("#series-strip .series-card").length, 10);
  });

  test("radar de cameos renderiza um card por filme", () => {
    assert.equal($$("#cameo-grid .cameo-card").length, 51);
  });

  test("notícias nativas renderizam imediatamente (12 itens)", () => {
    assert.equal($$("#news-grid .news-card:not(.skeleton)").length, 12);
    assert.ok(!$("#api-badge").classList.contains("live"));
  });

  test("regressão: selo nunca fica preso em estado de carregamento", () => {
    const text = $("#api-badge").textContent;
    assert.ok(!text.includes("Conectando") && !text.includes("Carregando"), `badge travado: "${text}"`);
    assert.ok(text.length > 0);
  });

  test("curiosidades nativas renderizam (8 cards)", () => {
    assert.equal($$("#curiosity-grid .curiosity-card").length, 8);
  });

  test("guia de HQs essenciais renderiza (6 quadrinhos)", () => {
    assert.equal($$("#comics-strip .comic-card").length, 6);
  });

  test("aranhaverso renderiza os 8 Aranhas", () => {
    assert.equal($$("#spider-grid .spider-card").length, 8);
  });

  test("atalho do aranhaverso filtra o mapa para os 7 filmes do universo", () => {
    window.eval("filterSpiderverse(null)");
    assert.equal($$("#timeline-track .movie-card").length, 7);
    [...$$("#phase-filters .chip")].find((c) => c.dataset.universe === "all").click();
  });

  test("filtros de universo renderizam 5 opções", () => {
    assert.equal($$("#phase-filters .chip").length, 5);
  });

  test("modal mostra localização da cena e nota de minutagem", () => {
    window.eval("openModal('endgame', 'moments')");
    assert.ok($$("#modal-overlay .moment .where").length >= 4, "momentos sem localização");
    assert.ok($("#modal-overlay .time-note"), "nota de minutagem ausente");
    assert.ok($("#modal-overlay .stan-box .where"), "cameo sem localização");
    window.eval("closeModal()");
  });

  test("cenas marcadas como 'no trailer' listam o trailer oficial como fonte", () => {
    window.eval("openModal('avengers', 'moments')");
    const links = [...$$("#modal-overlay .appears-in a")];
    assert.ok(links.length >= 1, "link do trailer ausente nas fontes do momento");
    assert.ok(links.every((a) => a.href.includes("youtube-nocookie.com/watch")), "fonte não aponta para o trailer oficial");
    window.eval("closeModal()");
  });

  test("modal lista as cenas pós-créditos com minutagem h:mm:ss e posição", () => {
    window.eval("openModal('gotg2', 'credits')");
    const pcs = $$("#modal-overlay .post-credit");
    assert.equal(pcs.length, 5, "Guardiões Vol. 2 deveria ter 5 cenas pós-créditos");
    assert.ok(/~\d+:\d{2}:\d{2}/.test($("#modal-overlay .post-credit .t").textContent), "tempo fora do formato h:mm:ss");
    assert.ok($$("#modal-overlay .slot-badge").length >= 5, "selo de posição ausente");
    window.eval("closeModal()");
  });

  test("filme sem pós-créditos exibe explicação", () => {
    window.eval("openModal('logan', 'credits')");
    assert.ok($("#modal-overlay .post-credits-block").textContent.includes("nenhuma"));
    window.eval("closeModal()");
  });

  test("vigia de JS existe mas fica oculto quando o conteúdo carrega", () => {
    const warn = $("#js-warning");
    assert.ok(warn, "aviso #js-warning ausente do HTML");
    assert.ok(!warn.classList.contains("show"), "aviso visível mesmo com conteúdo");
  });

  test("tooltips explicativos cobrem o site (>= 45 elementos)", () => {
    const tips = $$("[data-tip]");
    assert.ok(tips.length >= 45, `poucos tooltips: ${tips.length}`);
  });

  test("imagens reais renderizam em notícias, curiosidades, HQs e aranhas", () => {
    assert.ok($$("#news-grid .news-img img").length >= 10, "notícias sem imagem");
    assert.equal($$("#curiosity-grid .curiosity-img img").length, 8, "curiosidades sem imagem");
    assert.equal($$("#comics-strip .comic-img").length, 6, "HQs sem imagem");
    assert.ok($$("#spider-grid .spider-img").length >= 3, "aranhas sem imagem verificada");
    assert.ok($(".stan-photo"), "foto do Stan Lee ausente");
  });

  test("seção de comunidades renderiza cards do mundo e do Brasil", () => {
    const cards = [...$$("#community-grid .community-card")];
    assert.ok(cards.length >= 8, `poucos cards de comunidade: ${cards.length}`);
    assert.ok(cards.every((a) => a.href.startsWith("https://")), "link de comunidade inseguro");
    assert.ok($$("#community-grid .scope-badge.br").length >= 3, "comunidades BR ausentes");
    assert.ok(cards.every((a) => a.target === "_blank" && a.rel.includes("noopener")), "link externo sem noopener");
  });

  test("seção de vilões renderiza Thanos em destaque + galeria", () => {
    assert.ok($("#thanos-spotlight .thanos-card"), "card do Thanos ausente");
    assert.ok($$("#thanos-spotlight .thanos-facts li").length >= 5, "fatos do Thanos ausentes");
    assert.ok($$("#villain-grid .villain-card").length >= 10, "vilões insuficientes");
    assert.ok($("#villain-grid .villain-card").textContent.length > 0);
  });

  test("contadores do hero mostram os valores reais (nunca 0)", () => {
    assert.equal($("#stat-films").textContent, "51");
    assert.ok(Number($("#stat-moments").textContent) > 150, "momentos zerados");
    assert.ok(Number($("#stat-cameos").textContent) > 30, "cameos zerados");
    assert.ok(Number($("#stat-universes").textContent) >= 4, "universos zerados");
  });

  test("frase épica sorteada aparece no hero e troca ao clicar", () => {
    const first = $("#epic-quote-text").textContent;
    assert.ok(first.length > 5, "frase épica vazia");
    assert.ok($("#epic-quote-who").textContent.includes("—"), "autor/filme ausente");
    const btn = $("#quote-next");
    for (let i = 0; i < 10 && $("#epic-quote-text").textContent === first; i++) btn.click();
    assert.notEqual($("#epic-quote-text").textContent, first, "frase não trocou após 10 cliques");
  });

  test("modal informa onde assistir com link JustWatch", () => {
    window.eval("openModal('endgame', 'moments')");
    const stream = $("#modal-overlay .meta-stream");
    assert.ok(stream && stream.textContent.includes("Disney+"), "streaming ausente no modal");
    assert.ok(stream.querySelector("a").href.includes("justwatch.com/br/busca"), "link JustWatch ausente");
    window.eval("closeModal()");
  });

  test("spotlight do Doutor Destino renderiza com fatos e filmes", () => {
    const doom = $("#thanos-spotlight .doom-card");
    assert.ok(doom, "card do Doom ausente");
    assert.ok(doom.textContent.includes("Latvéria"), "fatos do Doom ausentes");
    assert.ok(doom.textContent.includes("Doomsday"), "filmes do Doom ausentes");
  });

  test("contraditório renderiza defesa e acusação de cada vilão", () => {
    const cards = $$("#villain-cases .case-card");
    assert.ok(cards.length >= 6, `poucos cards: ${cards.length}`);
    assert.equal($$("#villain-cases .case-label.defense").length, cards.length, "defesa ausente");
    assert.equal($$("#villain-cases .case-label.prosecution").length, cards.length, "acusação ausente");
    assert.equal($$("#villain-cases .case-verdict").length, cards.length, "veredito ausente");
  });

  test("seção de personagens renderiza arco completo e multiverso", () => {
    const cards = $$("#character-grid .character-card");
    assert.ok(cards.length >= 15, `poucos personagens: ${cards.length}`);
    assert.equal($$("#character-grid .arc-step").length, cards.length * 3, "arco começo/meio/fim incompleto");
    assert.equal($$("#character-grid .arc-multiverse").length, cards.length, "variantes do multiverso ausentes");
    assert.ok($$("#character-grid .character-tag.villain").length >= 3, "vilões ausentes na seção");
  });

  test("galeria lendária renderiza Doom, Thanos e Aranha preto", () => {
    const cards = $$("#legendary-grid .legendary-card");
    assert.ok(cards.length >= 9, `poucos destaques: ${cards.length}`);
    assert.ok($$("#legendary-grid .legendary-doom").length >= 3, "Doom ausente na galeria");
    assert.ok($$("#legendary-grid .legendary-thanos").length >= 3, "Thanos ausente na galeria");
    assert.ok($$("#legendary-grid .legendary-aranha").length >= 3, "Aranha preto ausente na galeria");
    assert.equal($$("#legendary-grid .legendary-card img").length, cards.length, "card sem imagem");
    assert.ok(cards[0].href.startsWith("http"), "card não abre a imagem em tamanho real");
  });

  test("carrossel de personagens: 2+ cenas por card e navegação funciona", () => {
    const carousels = $$("#character-grid .carousel");
    assert.ok(carousels.length >= 15, `poucos carrosséis: ${carousels.length}`);
    for (const box of carousels) {
      const slides = box.querySelectorAll(".carousel-track img").length;
      assert.ok(slides >= 2, `carrossel com poucas cenas: ${slides}`);
      assert.equal(slides, box.querySelectorAll(".carousel-dots .dot").length, "pontinhos != cenas");
    }
    const first = carousels[0];
    const track = first.querySelector(".carousel-track");
    first.querySelector(".carousel-btn.next").click();
    assert.equal(first.dataset.index, "1", "botão próximo não avançou");
    assert.ok(track.style.transform.includes("-100%"), "trilho não deslizou");
    assert.equal(first.querySelector(".carousel-counter").textContent, `2/${first.dataset.count}`, "contador não atualizou");
    first.querySelector(".carousel-btn.prev").click();
    assert.equal(first.dataset.index, "0", "botão anterior não voltou");
    // wrap-around: anterior na primeira imagem vai para a última
    first.querySelector(".carousel-btn.prev").click();
    assert.equal(first.dataset.index, String(parseInt(first.dataset.count, 10) - 1), "wrap-around falhou");
    first.querySelector(".carousel-btn.next").click();
    assert.equal(first.dataset.index, "0", "wrap-around de volta ao início falhou");
  });

  test("momentos do modal mostram frame real do trailer", () => {
    window.eval("openModal('endgame', 'moments')");
    assert.ok($$("#modal-overlay .moment-img").length >= 4, "momentos sem imagem do trailer");
    window.eval("closeModal()");
  });

  test("tiras de personagens espalhadas renderizam em várias seções", () => {
    const strips = $$(".char-strip");
    assert.ok(strips.length >= 5, `poucas tiras: ${strips.length}`);
    for (const id of ["top", "noticias", "timeline", "curiosidades", "cadastro"]) {
      assert.ok($(`#${id} .char-strip`), `tira ausente na seção #${id}`);
    }
    assert.ok($$("#top .strip-card").length >= 4, "hero sem cards de personagem");
    assert.ok(/i\.ytimg\.com|cdn\.marvel\.com/.test($("#top .strip-card img").src), "card sem imagem real");
    assert.ok($$(".strip-card .character-tag").length >= strips.length, "cards sem selo de alinhamento");
  });

  console.log("\n== Menu e controles dinâmicos ==");

  test("dropdown 'Mais' abre, fecha no clique e pelo Esc", () => {
    const more = $("#nav-more");
    const btn = $("#nav-more-btn");
    assert.ok(!more.classList.contains("open"));
    btn.click();
    assert.ok(more.classList.contains("open"), "dropdown não abriu");
    assert.equal(btn.getAttribute("aria-expanded"), "true");
    window.document.body.click();
    assert.ok(!more.classList.contains("open"), "dropdown não fechou ao clicar fora");
  });

  test("gaveta mobile abre pelo ☰ e fecha pelo backdrop", () => {
    const toggle = $("#menu-toggle");
    assert.equal(toggle.getAttribute("aria-expanded"), "false");
    toggle.click();
    assert.ok($("#nav-links").classList.contains("open"), "gaveta não abriu");
    assert.ok($("#nav-backdrop").classList.contains("show"), "backdrop ausente");
    assert.equal(toggle.getAttribute("aria-expanded"), "true", "aria-expanded não atualizou");
    assert.equal(toggle.textContent, "✕", "ícone não virou ✕");
    assert.equal(window.document.body.style.overflow, "hidden", "scroll não travou");
    $("#nav-backdrop").click();
    assert.ok(!$("#nav-links").classList.contains("open"), "gaveta não fechou");
    assert.equal(toggle.textContent, "☰", "ícone não voltou para ☰");
    assert.equal(toggle.getAttribute("aria-label"), "Abrir menu", "rótulo não voltou");
    assert.equal(window.document.body.style.overflow, "", "scroll não destravou");
  });

  test("regressão: backdrop fica abaixo do menu (gaveta clicável no mobile)", () => {
    const css = read("css/style.css");
    const navZ = css.match(/\.nav \{[^}]*z-index:\s*(\d+)/);
    const backZ = css.match(/\.nav-backdrop \{[^}]*z-index:\s*(\d+)/);
    assert.ok(navZ && backZ, "z-index do menu/backdrop não encontrado");
    assert.ok(Number(backZ[1]) < Number(navZ[1]), "backdrop cobre a gaveta do menu");
  });

  test("banners têm botão de pausa/play que funciona", () => {
    const btns = $$("[data-anim-target]");
    assert.ok(btns.length >= 2, "controles de pausa ausentes");
    const btn = btns[0];
    const track = window.document.getElementById(btn.dataset.animTarget);
    assert.ok(!track.classList.contains("paused"));
    btn.click();
    assert.ok(track.classList.contains("paused"), "animação não pausou");
    assert.equal(btn.textContent, "▶", "ícone não mudou para play");
    btn.click();
    assert.ok(!track.classList.contains("paused"), "animação não retomou");
  });

  test("autoplay do carrossel liga, pausa e salva a preferência", () => {
    const btn = $("#carousel-autoplay");
    assert.ok(btn, "botão de autoplay ausente");
    btn.click();
    assert.ok(btn.classList.contains("active"), "autoplay não ativou");
    assert.equal(window.localStorage.getItem("marvelhub_carousel_autoplay"), "1");
    assert.ok(btn.textContent.includes("Pausar"), "rótulo não mudou");
    btn.click();
    assert.ok(!btn.classList.contains("active"), "autoplay não desativou");
    assert.equal(window.localStorage.getItem("marvelhub_carousel_autoplay"), "0");
  });

  console.log("\n== Responsividade (Bootstrap) ==");

  test("bootstrap 5 vendido localmente e linkado nas páginas", () => {
    assert.ok(html.includes("css/vendor/bootstrap.min.css"), "link ausente no index.html");
    const priv = read("privacidade.html");
    assert.ok(priv.includes("css/vendor/bootstrap.min.css"), "link ausente no privacidade.html");
    assert.ok(read("css/vendor/bootstrap.min.css").includes("Bootstrap  v5"), "vendor não é Bootstrap 5");
  });

  test("grades de cards usam colunas do Bootstrap (row + col-*)", () => {
    for (const id of ["features-grid", "news-grid", "curiosity-grid", "spider-grid", "character-grid", "villain-grid", "villain-cases", "legendary-grid", "cameo-grid", "community-grid"]) {
      const el = window.document.getElementById(id);
      assert.ok(el && el.classList.contains("row"), `#${id} sem .row`);
      assert.ok(el.querySelector('[class*="col-"]'), `#${id} sem colunas renderizadas`);
    }
  });

  test("regressão: .modal e .toast do site sobrescrevem os do Bootstrap", () => {
    /* Bootstrap 5 tem .modal (display:none; position:fixed) e
       .toast:not(.show) (display:none) — sem o reset na folha do site,
       o diálogo ficava invisível atrás do overlay escuro. */
    const css = read("css/style.css");
    const modal = css.match(/\.modal \{([^}]*)\}/);
    assert.ok(modal, "regra .modal ausente");
    assert.ok(/display:\s*block/.test(modal[1]), ".modal sem display: block (Bootstrap esconde)");
    assert.ok(/position:\s*relative/.test(modal[1]), ".modal sem position: relative");
    const toast = css.match(/\.toast \{([^}]*)\}/);
    assert.ok(toast && /display:\s*block/.test(toast[1]), ".toast sem display: block");
  });

  console.log("\n== Profundidade: todo card leva a mais informação ==");

  test("notícias: o card inteiro é um link", () => {
    const cards = $$("#news-grid a.news-card");
    assert.equal(cards.length, 12);
    assert.ok([...cards].every((a) => a.href.length > 0), "notícia sem destino");
  });

  test("curiosidades abrem o modal do filme relacionado", () => {
    $$("#curiosity-grid .curiosity-card")[0].click();
    assert.ok($("#modal-overlay").classList.contains("open"), "modal não abriu");
    assert.ok($$("#modal-overlay .moment").length > 0, "modal sem momentos");
    window.eval("closeModal()");
  });

  test("HQs são links para a ficha completa (nova aba)", () => {
    const cards = [...$$("#comics-strip a.comic-card")];
    assert.equal(cards.length, 6);
    assert.ok(cards.every((a) => a.href.startsWith("https://") && a.target === "_blank" && a.rel.includes("noopener")));
  });

  test("aranhas e vilões linkam para a história completa", () => {
    const spiders = [...$$("#spider-grid a.spider-card")];
    const villains = [...$$("#villain-grid a.villain-card")];
    assert.equal(spiders.length, 8);
    assert.equal(villains.length, 10);
    for (const a of [...spiders, ...villains]) {
      assert.ok(a.href.startsWith("https://"), `card sem link: ${a.textContent.slice(0, 30)}`);
      assert.ok(a.target === "_blank" && a.rel.includes("noopener"), "link externo sem noopener");
    }
  });

  test("cada personagem tem link 'História completa'", () => {
    const cards = $$("#character-grid .character-card");
    const links = [...$$("#character-grid .char-more")];
    assert.equal(links.length, cards.length);
    assert.ok(links.every((a) => a.href.startsWith("https://") && a.target === "_blank"));
  });

  test("contraditório: cada caso tem link para a história do vilão", () => {
    const links = [...$$("#villain-cases .case-link")];
    assert.equal(links.length, $$("#villain-cases .case-card").length);
    assert.ok(links.every((a) => a.href.startsWith("https://")));
  });

  test("cameos: clicar no card abre o filme na cena do Stan", () => {
    $$("#cameo-grid .cameo-card")[0].click();
    assert.ok($("#modal-overlay").classList.contains("open"), "modal não abriu");
    assert.ok($("#modal-overlay .stan-box"), "caixa do cameo ausente");
    window.eval("closeModal()");
  });

  test("séries: banner abre o trailer oficial; pôsteres abrem momentos", () => {
    const banners = [...$$("#series-strip a.series-banner")];
    assert.equal(banners.length, 10);
    assert.ok(banners.every((a) => a.href.includes("youtube-nocookie.com/watch")));
    assert.equal($$("#timeline-track .poster[role='button']").length, 51);
  });

  test("Thanos e Doom em destaque têm link de história completa", () => {
    const links = [...$$("#thanos-spotlight .mini-btn")];
    assert.equal(links.length, 2);
    assert.ok(links.every((a) => a.href.includes("wikipedia.org")));
  });

  test("regressão: blur da navbar não esmaga a gaveta no mobile", () => {
    /* backdrop-filter na .nav vira bloco de contêiner para position:fixed
       e esmagava a gaveta na altura da barra — precisa estar desligado
       dentro da media query mobile. */
    const css = read("css/style.css");
    const mobileBlock = css.match(/@media \(max-width: 1080px\) \{([\s\S]*?)\n\}/);
    assert.ok(mobileBlock, "media query da gaveta ausente");
    assert.ok(
      /\.nav\.scrolled \{[^}]*backdrop-filter:\s*none/.test(mobileBlock[1]),
      "backdrop-filter continua ativo na navbar mobile"
    );
  });

  console.log("\n== Interações ==");

  test("modal abre com momentos, cameo e trailer embutido", () => {
    window.eval("openModal('endgame', 'moments')");
    assert.ok($("#modal-overlay").classList.contains("open"));
    assert.ok($$("#modal-overlay .moment").length >= 4);
    assert.ok($("#modal-overlay .stan-box"));
    const iframe = $("#modal-overlay .trailer-box iframe");
    assert.ok(iframe.src.includes("youtube-nocookie.com/embed/"));
    window.eval("closeModal()");
    assert.ok(!$("#modal-overlay").classList.contains("open"));
  });

  test("filtro por universo reduz a lista", () => {
    const chip = [...$$("#phase-filters .chip")].find((c) => c.dataset.universe === "XMEN");
    chip.click();
    assert.equal($$("#timeline-track .movie-card").length, 5);
    // volta ao estado inicial
    [...$$("#phase-filters .chip")].find((c) => c.dataset.universe === "all").click();
    assert.equal($$("#timeline-track .movie-card").length, 51);
  });

  test("busca por título filtra na hora", () => {
    const search = $("#movie-search");
    search.value = "logan";
    search.dispatchEvent(new window.Event("input", { bubbles: true }));
    assert.equal($$("#timeline-track .movie-card").length, 1);
    search.value = "";
    search.dispatchEvent(new window.Event("input", { bubbles: true }));
  });

  test("busca sem resultado mostra estado vazio", () => {
    const search = $("#movie-search");
    search.value = "xyz-inexistente";
    search.dispatchEvent(new window.Event("input", { bubbles: true }));
    assert.ok($("#timeline-track .empty-state"));
    search.value = "";
    search.dispatchEvent(new window.Event("input", { bubbles: true }));
  });

  console.log("\n== Cadastro (LGPD) ==");

  test("formulário rejeita sem consentimento", () => {
    $("#f-name").value = "Peter Parker";
    $("#f-email").value = "peter@dailybugle.com";
    $("#f-hero").value = "homem-aranha";
    $("#f-consent").checked = false;
    $("#signup-form").dispatchEvent(new window.Event("submit", { bubbles: true, cancelable: true }));
    assert.ok(!$("#form-card").classList.contains("done"));
  });

  test("formulário aceita com consentimento e persiste", () => {
    $("#f-consent").checked = true;
    $("#signup-form").dispatchEvent(new window.Event("submit", { bubbles: true, cancelable: true }));
    assert.ok($("#form-card").classList.contains("done"));
    const saved = JSON.parse(window.localStorage.getItem("marvelhub_subscribers"));
    assert.equal(saved.length, 1);
    assert.equal(saved[0].consent, true);
  });

  // deliverWelcomeEmail abre a prévia 1,2s após o sucesso —
  // espera no fluxo principal (o harness de teste é síncrono).
  await new Promise((r) => setTimeout(r, 1800));

  test("cadastro abre a prévia do e-mail de boas-vindas e confirma envio via EmailJS", () => {
    assert.ok($("#email-overlay").classList.contains("open"), "prévia do e-mail não abriu");
    const body = $("#email-overlay .email-body-preview").textContent;
    assert.ok(body.includes("Bem-vindo(a) ao time"), "saudação ausente na prévia");
    assert.ok(body.includes("Todo domingo"), "agenda de envios ausente na prévia");
    assert.ok($("#email-overlay .email-status.sent"), "selo de envio confirmado ausente (EmailJS não respondeu) ");
    window.eval("closeEmailPreview()");
    assert.ok(!$("#email-overlay").classList.contains("open"), "prévia não fechou");
  });

  test("bloco 'quando você recebe e-mail' renderiza as 4 comunicações", () => {
    const rows = [...$$("#mail-schedule .mail-row")];
    assert.equal(rows.length, 4);
    assert.ok($("#mail-schedule").textContent.includes("Todo domingo"), "resumo semanal ausente");
    assert.ok(rows.every((r) => r.getAttribute("data-tip")), "tooltip ausente na agenda");
  });

  test("descadastro remove os dados", () => {
    $("#u-email").value = "peter@dailybugle.com";
    $("#unsubscribe-form").dispatchEvent(new window.Event("submit", { bubbles: true, cancelable: true }));
    assert.equal(JSON.parse(window.localStorage.getItem("marvelhub_subscribers")).length, 0);
  });

  console.log(`\n${passed} testes de fumaça passaram.\n`);
  window.close();
}

main().catch((err) => {
  console.error("FALHA no teste de fumaça:", err);
  process.exit(1);
});
