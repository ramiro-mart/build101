// build 101 — inscripciones
//
// ▸ CONFIGURACIÓN: pegá acá la URL de tu endpoint (ver SETUP.md)
//   - google apps script:  https://script.google.com/macros/s/XXXX/exec
//   - formspree:           https://formspree.io/f/XXXX
const FORM_ENDPOINT = "";

// ── tema claro/oscuro ──────────────────────────────────
// el tema inicial lo aplica el script inline del <head>;
// acá solo manejamos el toggle y persistimos la elección.
document.getElementById("theme-toggle").addEventListener("click", () => {
  const next = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
  document.documentElement.dataset.theme = next;
  localStorage.setItem("theme", next);
});

// ── formulario ─────────────────────────────────────────
const form = document.getElementById("apply-form");
const statusEl = document.getElementById("form-status");
const submitBtn = document.getElementById("submit-btn");

function setInvalid(name, invalid) {
  const input = form.elements[name];
  input.closest(".field").classList.toggle("invalid", invalid);
}

function validate() {
  const data = Object.fromEntries(new FormData(form));
  let ok = true;

  const checks = {
    nombre: data.nombre.trim().length >= 2,
    email: /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email.trim()),
    rol: !!data.rol,
    link: !data.link.trim() || /^https?:\/\/.+\..+/.test(data.link.trim()),
  };

  for (const [name, valid] of Object.entries(checks)) {
    setInvalid(name, !valid);
    if (!valid) ok = false;
  }
  return ok ? data : null;
}

// limpiar el estado de error al corregir
form.addEventListener("input", (e) => {
  const field = e.target.closest(".field");
  if (field) field.classList.remove("invalid");
});

form.addEventListener("submit", async (e) => {
  e.preventDefault();
  statusEl.textContent = "";

  const data = validate();
  if (!data) {
    statusEl.textContent = "revisá los campos marcados.";
    return;
  }

  if (!FORM_ENDPOINT) {
    statusEl.textContent =
      "el formulario todavía no está conectado — falta configurar FORM_ENDPOINT en script.js (ver SETUP.md).";
    return;
  }

  submitBtn.disabled = true;
  submitBtn.textContent = "enviando...";

  try {
    if (FORM_ENDPOINT.includes("formspree.io")) {
      // formspree: json + respuesta legible
      const res = await fetch(FORM_ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error("formspree " + res.status);
    } else {
      // google apps script: form-data + no-cors (la respuesta es opaca,
      // si el fetch no tira error asumimos éxito)
      const body = new FormData(form);
      await fetch(FORM_ENDPOINT, { method: "POST", mode: "no-cors", body });
    }

    form.reset();
    submitBtn.textContent = "listo ✓";
    statusEl.textContent = "inscripción recibida. te llega un mail cuando confirmemos cupos.";
  } catch (err) {
    submitBtn.disabled = false;
    submitBtn.textContent = "apply";
    statusEl.textContent = "algo falló al enviar. probá de nuevo o escribinos.";
  }
});
