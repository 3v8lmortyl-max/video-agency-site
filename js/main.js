// All business-specific details live here.
// PLACEHOLDER: confirm prices, deliverables, contact details and plan terms before launch.
const CONFIG = {
  brand: {
    name: "Cutwork",
    // PLACEHOLDER: replace with the real monitored inbox.
    email: "REPLACE_EMAIL",
    // PLACEHOLDER: international format, digits only, no + or spaces.
    whatsapp: "REPLACE_WHATSAPP_NUMBER",
    // PLACEHOLDER: connect a real HTTPS form endpoint before accepting submissions.
    formEndpoint: "REPLACE_FORM_ENDPOINT"
  },
  // PLACEHOLDER / DEMO PRICE: confirm test-edit price and scope.
  testEdit: { inr: 999, usd: 19 },
  // PLACEHOLDER / DEMO PRICING: verify every price and deliverable.
  plans: [
    { id: "starter", name: "Starter", for: "For a consistent weekly publishing rhythm", inr: 14999, usd: 249,
      items: ["8 short-form edits a month, up to 60 seconds", "First cut in 48 hours", "2 revision rounds per edit", "Captions, sound design and colour", "Exports for Reels, Shorts and TikTok"] },
    { id: "growth", name: "Growth", for: "For creators and brands publishing most days", inr: 32999, usd: 549, featured: true,
      items: ["16 short-form edits a month, up to 90 seconds", "2 YouTube edits a month, up to 12 minutes", "First cut in 48 hours on reels", "2 revision rounds per edit", "Hook rewrites on every reel"] },
    { id: "scale", name: "Scale", for: "For larger content calendars and teams", inr: 59999, usd: 999,
      items: ["30 short-form edits a month, up to 90 seconds", "4 YouTube edits a month, up to 20 minutes", "4 thumbnails a month", "First cut in 24 hours on reels", "3 revision rounds per edit"] }
  ],
  // Existing repository portfolio assets. Confirm usage rights and final titles.
  reels: [
    { title: "Robotic bariatric surgery, a metabolic reset", client: "Amicus Speciality Clinics", category: "Healthcare / Explainer", src: "assets/reels/amicus-metabolic-reset.mp4", poster: "assets/reels/amicus-metabolic-reset.jpg" },
    { title: "Hair loss after bariatric surgery", client: "Amicus Speciality Clinics", category: "Healthcare / Explainer", src: "assets/reels/amicus-hair-loss.mp4", poster: "assets/reels/amicus-hair-loss.jpg" },
    { title: "Fever cases on the rise in Hyderabad", client: "AVS Hospitals", category: "Healthcare / Explainer", src: "assets/reels/avs-fever-season.mp4", poster: "assets/reels/avs-fever-season.jpg" }
  ],
  heroVideo: "assets/reels/amicus-metabolic-reset.mp4"
};

const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
let currency = "inr";
let activeVideo = null;

function formatPrice(amount, unit) {
  return unit === "inr" ? \`₹\${Number(amount).toLocaleString("en-IN")}\` : \`$\${Number(amount).toLocaleString("en-US")}\`;
}
function setBrand() {
  $$("[data-brand]").forEach(node => { node.textContent = CONFIG.brand.name; });
  document.title = \`\${CONFIG.brand.name} — Video editing, considered.\`;
  $("#year").textContent = new Date().getFullYear();
}
function renderWork() {
  const grid = $("#workGrid");
  if (!grid) return;
  grid.innerHTML = CONFIG.reels.map((reel, index) => \`
    <article class="work-card">
      <button class="work-open" type="button" data-reel="\${index}" aria-label="Play \${escapeHTML(reel.title)}">
        <span class="work-poster">
          <img src="\${escapeAttr(reel.poster)}" alt="\${escapeAttr(reel.title)}" loading="lazy" decoding="async">
          <span class="play-mark" aria-hidden="true">↗</span>
        </span>
      </button>
      <div class="work-meta"><span>\${escapeHTML(reel.category)}</span><span>0\${index + 1} / 0\${CONFIG.reels.length}</span></div>
      <h3>\${escapeHTML(reel.title)}</h3>
    </article>
  \`).join("");
  grid.addEventListener("click", event => {
    const button = event.target.closest("[data-reel]");
    if (!button) return;
    openVideo(Number(button.dataset.reel));
  });
}
function renderPlans() {
  const grid = $("#plansGrid");
  if (!grid) return;
  grid.innerHTML = CONFIG.plans.map(plan => \`
    <article class="plan-card \${plan.featured ? "is-featured" : ""}">
      <p class="plan-kicker">\${plan.featured ? "MOST POPULAR · PLACEHOLDER" : "MONTHLY EDITING"}</p>
      <h3>\${escapeHTML(plan.name)}</h3>
      <p class="plan-for">\${escapeHTML(plan.for)}</p>
      <p class="plan-price" data-price-inr="\${plan.inr}" data-price-usd="\${plan.usd}">\${formatPrice(plan[currency], currency)} <small>/ month</small></p>
      <ul class="plan-items">\${plan.items.map(item => \`<li>\${escapeHTML(item)}</li>\`).join("")}</ul>
      <a class="plan-link" href="#contact" data-plan="\${escapeAttr(plan.name)}">Discuss this plan <span aria-hidden="true">↗</span></a>
    </article>
  \`).join("");
  grid.addEventListener("click", event => {
    const link = event.target.closest("[data-plan]");
    if (!link) return;
    const select = $("#projectType");
    const message = $("#message");
    if (select) select.value = "Monthly editing";
    if (message) message.value = \`I'm interested in the \${link.dataset.plan} plan.\`;
  });
}
function updateCurrency(nextCurrency) {
  currency = nextCurrency;
  $$("[data-currency]").forEach(button => {
    const selected = button.dataset.currency === currency;
    button.classList.toggle("is-active", selected);
    button.setAttribute("aria-pressed", String(selected));
  });
  const testPrice = $("#testPrice");
  if (testPrice) testPrice.textContent = formatPrice(CONFIG.testEdit[currency], currency);
  $$("[data-price-inr]").forEach(price => {
    const amount = currency === "inr" ? price.dataset.priceInr : price.dataset.priceUsd;
    price.firstChild.textContent = \`\${formatPrice(amount, currency)} \`;
  });
}
function openVideo(index) {
  const reel = CONFIG.reels[index];
  if (!reel) return;
  const dialog = $("#videoDialog");
  const video = $("#dialogVideo");
  if (!dialog || !video) return;
  activeVideo = reel;
  $("#dialogTitle").textContent = reel.title;
  video.src = reel.src;
  video.poster = reel.poster;
  video.load();
  if (typeof dialog.showModal === "function") dialog.showModal();
  else dialog.setAttribute("open", "");
  video.play().catch(() => {});
}
function closeVideo() {
  const dialog = $("#videoDialog");
  const video = $("#dialogVideo");
  if (!dialog || !video) return;
  video.pause();
  video.removeAttribute("src");
  video.load();
  if (dialog.open) dialog.close();
  else dialog.removeAttribute("open");
  activeVideo = null;
}
function setupHeroVideo() {
  const video = $("#heroVideo");
  if (!video || !CONFIG.heroVideo) return;
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  if (reducedMotion.matches) return;
  const loadHero = () => {
    if (video.dataset.loaded) return;
    video.src = CONFIG.heroVideo;
    video.dataset.loaded = "true";
    video.load();
    video.play().catch(() => {});
  };
  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(entries => {
      if (entries.some(entry => entry.isIntersecting)) { loadHero(); observer.disconnect(); }
    }, { rootMargin: "180px" });
    observer.observe(video);
  } else loadHero();
  $("#heroPlay")?.addEventListener("click", () => {
    loadHero();
    video.muted = false;
    video.controls = true;
    video.play().catch(() => { video.controls = true; });
  });
}
function setupNavigation() {
  const toggle = $(".menu-toggle");
  const nav = $("#primary-nav");
  if (!toggle || !nav) return;
  toggle.addEventListener("click", () => {
    const open = toggle.getAttribute("aria-expanded") !== "true";
    toggle.setAttribute("aria-expanded", String(open));
    toggle.setAttribute("aria-label", open ? "Close navigation" : "Open navigation");
    nav.classList.toggle("is-open", open);
  });
  nav.addEventListener("click", event => {
    if (event.target.closest("a")) {
      nav.classList.remove("is-open");
      toggle.setAttribute("aria-expanded", "false");
      toggle.setAttribute("aria-label", "Open navigation");
    }
  });
  document.addEventListener("keydown", event => {
    if (event.key === "Escape") {
      nav.classList.remove("is-open");
      toggle.setAttribute("aria-expanded", "false");
    }
  });
}
function setupContactLinks() {
  const email = $("#emailLink");
  const emailReady = CONFIG.brand.email && !CONFIG.brand.email.startsWith("REPLACE_");
  if (email && emailReady) { email.href = \`mailto:\${CONFIG.brand.email}\`; email.textContent = \`\${CONFIG.brand.email} ↗\`; }
  const whatsappReady = CONFIG.brand.whatsapp && /^\d{8,15}$/.test(CONFIG.brand.whatsapp);
  if (whatsappReady) {
    const link = document.createElement("a");
    link.href = \`https://wa.me/\${CONFIG.brand.whatsapp}\`;
    link.textContent = "WhatsApp ↗";
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    link.className = "contact-whatsapp";
    $(".contact-direct")?.append(link);
  }
}
function setupForm() {
  const form = $("#contactForm");
  const status = $("#formStatus");
  if (!form || !status) return;
  form.addEventListener("submit", async event => {
    event.preventDefault();
    status.textContent = "";
    const data = new FormData(form);
    const name = String(data.get("name") || "").trim();
    const contact = String(data.get("contact") || "").trim();
    const contentLink = String(data.get("contentLink") || "").trim();
    if (!name || !contact) { status.textContent = "Please add your name and an email or WhatsApp number."; return; }
    const looksLikeEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contact);
    const looksLikePhone = /^\+?[\d\s().-]{8,20}$/.test(contact);
    if (!looksLikeEmail && !looksLikePhone) { status.textContent = "Enter a valid email address or WhatsApp number."; return; }
    if (contentLink) {
      try {
        const parsed = new URL(contentLink);
        if (!["http:", "https:"].includes(parsed.protocol)) throw new Error("Invalid");
      } catch { status.textContent = "Enter a valid content link, or leave that field blank."; return; }
    }
    const endpoint = CONFIG.brand.formEndpoint;
    if (!endpoint || endpoint.startsWith("REPLACE_")) {
      status.textContent = "The enquiry form is not connected yet. Please use the email contact once configured.";
      return;
    }
    if (!/^https:\/\//i.test(endpoint)) { status.textContent = "The form endpoint must use HTTPS."; return; }
    const submit = form.querySelector('[type="submit"]');
    submit.disabled = true;
    submit.textContent = "Sending…";
    try {
      const response = await fetch(endpoint, { method: "POST", body: data, headers: { Accept: "application/json" } });
      if (!response.ok) throw new Error("Submission failed");
      form.reset();
      status.textContent = "Thanks — your enquiry has been sent.";
    } catch { status.textContent = "We couldn't send that just now. Please try again or use email."; }
    finally { submit.disabled = false; submit.innerHTML = 'Send project enquiry <span>↗</span>'; }
  });
}
function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, char => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char]);
}
function escapeAttr(value) { return escapeHTML(value); }
function init() {
  setBrand();
  renderWork();
  renderPlans();
  updateCurrency("inr");
  setupHeroVideo();
  setupNavigation();
  setupContactLinks();
  setupForm();
  $$("[data-currency]").forEach(button => button.addEventListener("click", () => updateCurrency(button.dataset.currency)));
  $("#dialogClose")?.addEventListener("click", closeVideo);
  $("#videoDialog")?.addEventListener("click", event => { if (event.target === $("#videoDialog")) closeVideo(); });
  $("#videoDialog")?.addEventListener("close", () => {
    const video = $("#dialogVideo");
    if (video && !$("#videoDialog").open) { video.pause(); video.removeAttribute("src"); video.load(); }
    activeVideo = null;
  });
}
document.addEventListener("DOMContentLoaded", init);