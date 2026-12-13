/* ============================================================
   MARVEL HUB — Funções puras compartilhadas
   Usado pelo navegador (window.MARVEL_LIB) e pelos testes
   em Node (module.exports). Sem dependências.
   ============================================================ */
(function (root, factory) {
  const lib = factory();
  if (typeof module !== "undefined" && module.exports) module.exports = lib;
  else root.MARVEL_LIB = lib;
})(typeof self !== "undefined" ? self : this, function () {
  const NAME_MAX_LENGTH = 80;
  const EMAIL_MAX_LENGTH = 254; // RFC 5321

  /* Sanitiza texto antes de inserir no HTML (SECURITY.md §9 — XSS).
     Aplicado a TODO dado vindo de API externa. */
  function escapeHtml(value) {
    if (value === null || value === undefined) return "";
    return String(value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  /* Validação de entrada (SECURITY.md §6): formato + tamanho. */
  function validateEmail(email) {
    if (typeof email !== "string") return false;
    const trimmed = email.trim();
    if (trimmed.length === 0 || trimmed.length > EMAIL_MAX_LENGTH) return false;
    return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(trimmed);
  }

  function validateName(name) {
    if (typeof name !== "string") return false;
    const trimmed = name.trim();
    return trimmed.length >= 2 && trimmed.length <= NAME_MAX_LENGTH;
  }

  return { escapeHtml, validateEmail, validateName, NAME_MAX_LENGTH, EMAIL_MAX_LENGTH };
});
