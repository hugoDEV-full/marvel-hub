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

const { MOVIES } = global.window.MARVEL_DATA;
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

console.log("\n== Integridade do catálogo (regressão) ==");

test("catálogo não está vazio", () => {
  assert.ok(MOVIES.length >= 20);
});

test("ids de filmes são únicos", () => {
  const ids = MOVIES.map((m) => m.id);
  assert.equal(new Set(ids).size, ids.length);
});

test("todo filme tem momentos épicos", () => {
  for (const m of MOVIES) {
    assert.ok(Array.isArray(m.moments) && m.moments.length > 0, `sem momentos: ${m.id}`);
    for (const mo of m.moments) {
      assert.ok(mo.time && mo.title && mo.desc, `momento incompleto em ${m.id}`);
    }
  }
});

test("todo filme tem cameo ou nota de tributo", () => {
  for (const m of MOVIES) {
    assert.ok(m.cameo || m.cameoNote, `sem cameo/tributo: ${m.id}`);
  }
});

test("nenhuma chave privada é exposta no frontend", () => {
  const keys = Object.keys(global.window.MARVEL_DATA.API_CONFIG);
  assert.ok(!keys.some((k) => k.toLowerCase().includes("private")), "chave privada no frontend!");
});

console.log(`\n${passed} testes passaram.\n`);
