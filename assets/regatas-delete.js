/* Exclusão de conta do Regatas CBM pelo site.
   API: endereço do serviço no Cloud Run, sem barra no fim. Enquanto estiver
   vazio, a página mostra o aviso "soon" e não envia nada. */
var API = "https://vento-facil-api-c35awc6uaa-uc.a.run.app";

(function () {
  var form = document.getElementById("delete-form");
  if (!form) return;
  var msg = JSON.parse(form.getAttribute("data-msg"));
  var input = document.getElementById("code");
  var box = document.getElementById("confirm");
  var status = document.getElementById("form-status");
  var button = form.querySelector("button");
  var VALID = /^[ABCDEFGHJKMNPQRSTUVWXYZ23456789]{12}$/;

  function show(text, kind) { status.textContent = text; status.className = "form-status " + (kind || ""); }

  input.addEventListener("input", function () {
    var raw = input.value.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 12);
    input.value = raw.replace(/(.{4})(?=.)/g, "$1-");
  });

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var code = input.value.toUpperCase().replace(/[^A-Z0-9]/g, "");
    if (!VALID.test(code)) { show(msg.format, "warn"); input.focus(); return; }
    if (!box.checked) { show(msg.confirm, "warn"); box.focus(); return; }
    if (!API) { show(msg.soon, "warn"); return; }
    button.disabled = true;
    fetch(API + "/public/account-deletion", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ code: code.replace(/(.{4})(?=.)/g, "$1-") })
    }).then(function (r) {
      if (r.status === 200) { show(msg.ok, "ok"); form.reset(); }
      else if (r.status === 429) { show(msg.limit, "warn"); }
      else { show(msg.error, "warn"); }
    }).catch(function () { show(msg.error, "warn"); })
      .then(function () { button.disabled = false; });
  });
})();
