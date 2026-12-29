(function () {
  "use strict";

  /* Option C marquee pause control */
  var mq = document.querySelector("[data-marquee]");
  if (mq) {
    var btn = mq.querySelector(".mq__pause");
    var label = btn.querySelector(".mq__pause-text");
    btn.addEventListener("click", function () {
      var paused = mq.classList.toggle("is-paused");
      btn.setAttribute("aria-pressed", paused ? "true" : "false");
      label.textContent = paused ? "Play logos" : "Pause logos";
    });
  }

  /* Review controls */
  var names = { A: "Option A: Logo Wall", B: "Option B: Split Explainer", C: "Option C: Moving Logo Band" };
  var picked = null;
  var picks = Array.prototype.slice.call(document.querySelectorAll(".pick-btn"));
  picks.forEach(function (b) {
    b.addEventListener("click", function () {
      var id = b.getAttribute("data-pick");
      picked = picked === id ? null : id;
      picks.forEach(function (o) {
        var on = o.getAttribute("data-pick") === picked;
        o.setAttribute("aria-pressed", on ? "true" : "false");
        o.textContent = on ? "Picked" : "Pick this one";
        o.closest(".review").classList.toggle("is-picked", on);
      });
    });
  });

  var copyBtn = document.getElementById("copy-pick");
  var status = document.getElementById("copy-status");
  var fallback = document.getElementById("copy-fallback");

  function buildText() {
    var lines = ["Insurance section options for Elite Integrated Health"];
    lines.push("Pick: " + (picked ? names[picked] : "No option picked yet"));
    ["A", "B", "C"].forEach(function (id) {
      var t = document.getElementById("notes-" + id);
      var v = t && t.value.trim();
      lines.push("Notes on Option " + id + ": " + (v ? v : "(none)"));
    });
    return lines.join("\n");
  }

  function legacyCopy(text) {
    var ta = document.createElement("textarea");
    ta.value = text;
    ta.setAttribute("readonly", "");
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    var ok = false;
    try { ok = document.execCommand("copy"); } catch (e) { ok = false; }
    document.body.removeChild(ta);
    return ok;
  }

  if (copyBtn) {
    copyBtn.addEventListener("click", function () {
      var text = buildText();
      var done = function () {
        fallback.hidden = true;
        status.textContent = "Copied. Paste it into your reply.";
      };
      var fail = function () {
        if (legacyCopy(text)) { done(); return; }
        fallback.hidden = false;
        fallback.value = text;
        fallback.focus();
        fallback.select();
        status.textContent = "Copying was blocked. The text is selected below, so you can copy it manually.";
      };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(done, fail);
      } else {
        fail();
      }
    });
  }
})();
