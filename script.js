/* ================================================================
   CONTACT SETTINGS: fill these in before going live.
   Leave a value as "" to hide that option.
   whatsapp: country code + number, digits only, e.g. "919876543210"
   ================================================================ */
const CONTACT = {
  whatsapp: "",
  instagram: "",   // handle without @, e.g. "sleek.apps"
  email: ""        // e.g. "hello@yourdomain.com"
};

(function () {
  "use strict";

  // Year in footer
  document.getElementById("year").textContent = new Date().getFullYear();

  // Nav border on scroll
  const nav = document.querySelector(".nav");
  const onScroll = () => nav.classList.toggle("is-scrolled", window.scrollY > 8);
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });

  // Mobile menu
  const toggle = document.querySelector(".nav__toggle");
  const setMenu = (open) => {
    nav.classList.toggle("is-open", open);
    toggle.setAttribute("aria-expanded", String(open));
    toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
  };
  toggle.addEventListener("click", () => setMenu(!nav.classList.contains("is-open")));
  document.querySelectorAll("#nav-links a").forEach((a) => a.addEventListener("click", () => setMenu(false)));
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && nav.classList.contains("is-open")) { setMenu(false); toggle.focus(); } });

  // Reveal on scroll (one subtle motion per card)
  const revealTargets = document.querySelectorAll(".pain, .svc, .case, .step, .why__list li");
  if ("IntersectionObserver" in window && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    revealTargets.forEach((el) => el.classList.add("reveal"));
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-in");
          io.unobserve(entry.target);
        }
      });
    }, { rootMargin: "0px 0px -60px 0px" });
    revealTargets.forEach((el) => io.observe(el));
  }

  // Contact channels
  const icons = {
    whatsapp: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z"/></svg>',
    instagram: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r=".5"/></svg>',
    email: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/></svg>'
  };
  const channels = document.getElementById("channels");
  const links = [];
  if (CONTACT.whatsapp) links.push(`<a href="https://wa.me/${CONTACT.whatsapp}" target="_blank" rel="noopener">${icons.whatsapp}WhatsApp us</a>`);
  if (CONTACT.instagram) links.push(`<a href="https://instagram.com/${CONTACT.instagram}" target="_blank" rel="noopener">${icons.instagram}DM "APP" on Instagram</a>`);
  if (CONTACT.email) links.push(`<a href="mailto:${CONTACT.email}">${icons.email}${CONTACT.email}</a>`);
  channels.innerHTML = links.join("");

  // Lead form → opens WhatsApp (or email) with a ready message
  const form = document.getElementById("lead-form");
  const status = document.getElementById("form-status");
  const btn = document.getElementById("submit-btn");

  const rules = {
    name: (v) => v.trim().length >= 2 || "Please enter your name.",
    biz: (v) => v.trim().length >= 2 || "Tell us what your business does.",
    phone: (v) => /^[6-9]\d{9}$/.test(v.replace(/\D/g, "").replace(/^91(?=\d{10}$)/, "")) || "Enter a valid 10-digit mobile number."
  };

  function validateField(id) {
    const input = document.getElementById(id);
    const result = rules[id](input.value);
    const err = document.getElementById(id + "-err");
    const field = input.closest(".field");
    if (result === true) {
      err.textContent = "";
      field.classList.remove("has-error");
      input.removeAttribute("aria-invalid");
      return true;
    }
    err.textContent = result;
    field.classList.add("has-error");
    input.setAttribute("aria-invalid", "true");
    return false;
  }

  Object.keys(rules).forEach((id) => {
    const input = document.getElementById(id);
    const hint = document.getElementById(id + "-hint");
    input.setAttribute("aria-describedby", (hint ? id + "-hint " : "") + id + "-err");
    input.addEventListener("input", () => {
      if (input.closest(".field").classList.contains("has-error")) validateField(id);
    });
  });

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    status.className = "form__status";
    const ok = Object.keys(rules).map(validateField).every(Boolean);
    if (!ok) {
      const firstBad = form.querySelector('[aria-invalid="true"]');
      if (firstBad) firstBad.focus();
      return;
    }

    const data = new FormData(form);
    const msg =
      `Hi Sleek! I'd like a free demo.\n` +
      `Name: ${data.get("name")}\n` +
      `Business: ${data.get("biz")}\n` +
      `Phone: ${data.get("phone")}\n` +
      `Biggest headache: ${data.get("pain")}`;

    btn.disabled = true;
    btn.textContent = "Opening…";

    let url = "";
    if (CONTACT.whatsapp) url = `https://wa.me/${CONTACT.whatsapp}?text=${encodeURIComponent(msg)}`;
    else if (CONTACT.email) url = `mailto:${CONTACT.email}?subject=${encodeURIComponent("Free demo request")}&body=${encodeURIComponent(msg)}`;

    setTimeout(() => {
      btn.disabled = false;
      btn.textContent = "Book my free demo";
      if (url) {
        window.open(url, "_blank", "noopener");
        status.textContent = "Thanks! Your message is ready to send. We'll get back within one working day.";
        status.classList.add("is-ok");
      } else {
        status.textContent = "Contact details are being set up. Please check back shortly.";
      }
    }, 400);
  });
})();
