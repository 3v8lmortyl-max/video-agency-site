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
  // Original generated still used for the hero background.
  heroImage: "assets/img/hero-background.webp",
  // PLACEHOLDER / DEMO PRICE: confirm test-edit price and scope.
  testEdit: { inr: 999, usd: 19 },
  // PLACEHOLDER / DEMO PRICING: verify every price and deliverable.
  plans: [
    {
      id: "starter",
      name: "Starter",
      for: "For a consistent weekly publishing rhythm",
      inr: 14999,
      usd: 249,
      items: [
        "8 short-form edits a month, up to 60 seconds",
        "First cut in 48 hours",
        "2 revision rounds per edit",
        "Captions, sound design and colour",
        "Exports for Reels, Shorts and TikTok"
      ]
    },
    {
      id: "growth",
      name: "Growth",
      for: "For creators and brands publishing most days",
      inr: 32999,
      usd: 549,
      featured: true,
      items: [
        "16 short-form edits a month, up to 90 seconds",
        "2 YouTube edits a month, up to 12 minutes",
        "First cut in 48 hours on reels",
        "2 revision rounds per edit",
        "Hook rewrites on every reel"
      ]
    },
    {
      id: "scale",
      name: "Scale",
      for: "For larger content calendars and teams",
      inr: 59999,
      usd: 999,
      items: [
        "30 short-form edits a month, up to 90 seconds",
        "4 YouTube edits a month, up to 20 minutes",
        "4 thumbnails a month",
        "First cut in 24 hours on reels",
        "3 revision rounds per edit"
      ]
    }
  ],
  // Illustrative original demo stills only. Add real client video URLs after approval.
  reels: [
    {
      title: "Talking-head storytelling",
      client: "Creator format",
      category: "Talking head",
      image: "assets/img/portfolio-talking-head.webp"
    },
    {
      title: "Product-led campaign edit",
      client: "Brand format",
      category: "Product ad",
      image: "assets/img/portfolio-product-ad.webp"
    },
    {
      title: "Travel story in motion",
      client: "Travel format",
      category: "Travel reel",
      image: "assets/img/portfolio-travel-reel.webp"
    }
  ]
};

const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
let currency = "inr";

function formatPrice(amount, unit) {
  return unit === "inr"
    ? `₹${Number(amount).toLocaleString("en-IN")}`
    : `$${Number(amount).toLocaleString("en-US")}`;
}

function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, char => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  })[char]);
}

function escapeAttr(value) {
  return escapeHTML(value);
}

function setBrand() {
  $$('[data-brand]').forEach(node => {
    node.textContent = CONFIG.brand.name;
  });
  document.title = `${CONFIG.brand.name} — Video editing, considered.`;
  const heroImage = $(".hero-background");
  if (heroImage && CONFIG.heroImage) heroImage.src = CONFIG.heroImage;
  const year = $("#year");
  if (year) year.textContent = new Date().getFullYear();
}

function renderWork() {
  const grid = $("#workGrid");
  if (!grid) return;

  grid.innerHTML = CONFIG.reels.map((reel, index) => `
    <article class="work-card reveal">
      <div class="work-poster">
        <img src="${escapeAttr(reel.image)}" alt="${escapeAttr(reel.title)} demo still" loading="lazy" decoding="async">
      </div>
      <div class="work-meta">
        <span>${escapeHTML(reel.category)}</span>
        <span>0${index + 1} / 0${CONFIG.reels.length}</span>
      </div>
      <h3>${escapeHTML(reel.title)}</h3>
    </article>
  `).join("");
}

function renderPlans() {
  const grid = $("#plansGrid");
  if (!grid) return;

  grid.innerHTML = CONFIG.plans.map(plan => `
    <article class="plan-card ${plan.featured ? "is-featured" : ""}">
      <p class="plan-kicker">${plan.featured ? "MOST POPULAR · DEMO" : "MONTHLY EDITING"}</p>
      <h3>${escapeHTML(plan.name)}</h3>
      <p class="plan-for">${escapeHTML(plan.for)}</p>
      <p class="plan-price" data-price-inr="${plan.inr}" data-price-usd="${plan.usd}">
        ${formatPrice(plan[currency], currency)} <small>/ month</small>
      </p>
      <ul class="plan-items">
        ${plan.items.map(item => `<li>${escapeHTML(item)}</li>`).join("")}
      </ul>
      <a class="plan-link" href="#contact" data-plan="${escapeAttr(plan.name)}">Discuss this plan <span aria-hidden="true">↗</span></a>
    </article>
  `).join("");
}

function updateCurrency(nextCurrency) {
  if (!Object.prototype.hasOwnProperty.call(CONFIG.testEdit, nextCurrency)) return;
  currency = nextCurrency;

  $$('[data-currency]').forEach(button => {
    const selected = button.dataset.currency === currency;
    button.classList.toggle("is-active", selected);
    button.setAttribute("aria-pressed", String(selected));
  });

  const testPrice = $("#testPrice");
  if (testPrice) testPrice.textContent = formatPrice(CONFIG.testEdit[currency], currency);

  $$('[data-price-inr]').forEach(price => {
    const amount = currency === "inr" ? price.dataset.priceInr : price.dataset.priceUsd;
    const small = price.querySelector("small");
    price.textContent = `${formatPrice(amount, currency)} `;
    if (small) price.append(small);
  });
}

function setupNavigation() {
  const toggle = $(".menu-toggle");
  const nav = $("#primaryNav");
  if (!toggle || !nav) return;

  const closeMenu = () => {
    nav.classList.remove("is-open");
    toggle.setAttribute("aria-expanded", "false");
    toggle.setAttribute("aria-label", "Open navigation");
  };

  toggle.addEventListener("click", () => {
    const open = toggle.getAttribute("aria-expanded") !== "true";
    toggle.setAttribute("aria-expanded", String(open));
    toggle.setAttribute("aria-label", open ? "Close navigation" : "Open navigation");
    nav.classList.toggle("is-open", open);
  });

  nav.addEventListener("click", event => {
    if (event.target.closest("a")) closeMenu();
  });

  document.addEventListener("keydown", event => {
    if (event.key === "Escape") closeMenu();
  });

  window.addEventListener("resize", () => {
    if (window.innerWidth > 680) closeMenu();
  });
}

function setupHeaderScroll() {
  const header = $("#siteHeader");
  if (!header) return;
  const update = () => header.classList.toggle("is-scrolled", window.scrollY > 8);
  update();
  window.addEventListener("scroll", update, { passive: true });
}

function setupContactLinks() {
  const email = $("#emailLink");
  const emailReady = CONFIG.brand.email && !CONFIG.brand.email.startsWith("REPLACE_");
  if (email && emailReady) {
    email.href = `mailto:${CONFIG.brand.email}`;
    email.textContent = `${CONFIG.brand.email} ↗`;
  }

  const whatsappReady = CONFIG.brand.whatsapp && /^\d{8,15}$/.test(CONFIG.brand.whatsapp);
  const floatLink = $("#whatsappFloat");
  if (floatLink) {
    if (whatsappReady) {
      floatLink.href = `https://wa.me/${CONFIG.brand.whatsapp}`;
      floatLink.target = "_blank";
      floatLink.rel = "noopener noreferrer";
      floatLink.setAttribute("aria-label", "Chat with Cutwork on WhatsApp");
    } else {
      // Until the number is configured, the mobile button safely opens the enquiry form.
      floatLink.href = "#contact";
      floatLink.title = "Add the WhatsApp number in CONFIG to enable direct chat.";
    }
  }

  if (whatsappReady) {
    const direct = $(".contact-direct");
    if (direct) {
      const link = document.createElement("a");
      link.href = `https://wa.me/${CONFIG.brand.whatsapp}`;
      link.textContent = "Message on WhatsApp ↗";
      link.target = "_blank";
      link.rel = "noopener noreferrer";
      direct.append(link);
    }
  }
}

function setupDemoPlaceholders() {
  const heroPlay = $("#heroPlay");
  const heroFeedback = $("#heroFeedback");
  heroPlay?.addEventListener("click", () => {
    if (heroFeedback) heroFeedback.textContent = "The showreel video will be added when the final footage is ready.";
  });

  const comparisonFeedback = $("#comparisonFeedback");
  $$('.placeholder-play').forEach(button => {
    button.addEventListener("click", () => {
      if (comparisonFeedback) {
        comparisonFeedback.textContent = "These are still-image placeholders. Replace them with client-supplied raw and final video clips.";
      }
    });
  });
}

function setupPlanLinks() {
  const grid = $("#plansGrid");
  if (!grid) return;

  grid.addEventListener("click", event => {
    const link = event.target.closest("[data-plan]");
    if (!link) return;
    const select = $("#projectType");
    const message = $("#message");
    if (select) select.value = "Monthly editing";
    if (message) message.value = `I'm interested in the ${link.dataset.plan} plan.`;
  });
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

    if (!name || !contact) {
      status.textContent = "Please add your name and an email or WhatsApp number.";
      return;
    }

    const looksLikeEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contact);
    const looksLikePhone = /^\+?[\d\s().-]{8,20}$/.test(contact);
    if (!looksLikeEmail && !looksLikePhone) {
      status.textContent = "Enter a valid email address or WhatsApp number.";
      return;
    }

    if (contentLink) {
      try {
        const parsed = new URL(contentLink);
        if (!["http:", "https:"].includes(parsed.protocol)) throw new Error("Invalid link");
      } catch {
        status.textContent = "Enter a valid content link, or leave that field blank.";
        return;
      }
    }

    const endpoint = CONFIG.brand.formEndpoint;
    if (!endpoint || endpoint.startsWith("REPLACE_")) {
      status.textContent = "The enquiry form is not connected yet. Configure the HTTPS endpoint in CONFIG before launch.";
      return;
    }
    if (!/^https:\/\//i.test(endpoint)) {
      status.textContent = "The form endpoint must use HTTPS.";
      return;
    }

    const submit = form.querySelector('[type="submit"]');
    submit.disabled = true;
    submit.textContent = "Sending…";

    try {
      const response = await fetch(endpoint, {
        method: "POST",
        body: data,
        headers: { Accept: "application/json" }
      });
      if (!response.ok) throw new Error("Submission failed");
      form.reset();
      status.textContent = "Thanks — your enquiry has been sent.";
    } catch {
      status.textContent = "We couldn't send that just now. Please try again or use email.";
    } finally {
      submit.disabled = false;
      submit.innerHTML = 'Send project enquiry <span aria-hidden="true">↗</span>';
    }
  });
}

function setupReveal() {
  const items = $$('.reveal');
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  if (reduceMotion || !("IntersectionObserver" in window)) {
    items.forEach(item => item.classList.add("is-visible"));
    return;
  }

  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add("is-visible");
      observer.unobserve(entry.target);
    });
  }, { threshold: 0.12, rootMargin: "0px 0px -36px 0px" });

  items.forEach(item => observer.observe(item));
}

function init() {
  document.documentElement.classList.add("js-enabled");
  setBrand();
  renderWork();
  renderPlans();
  updateCurrency("inr");
  setupNavigation();
  setupHeaderScroll();
  setupContactLinks();
  setupDemoPlaceholders();
  setupPlanLinks();
  setupForm();
  setupReveal();

  $$('[data-currency]').forEach(button => {
    button.addEventListener("click", () => updateCurrency(button.dataset.currency));
  });
}

document.addEventListener("DOMContentLoaded", init);