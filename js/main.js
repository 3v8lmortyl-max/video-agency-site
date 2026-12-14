// Cutwork site configuration. Keep prices, plan scope and contact details here.
// Replace the contact placeholders before the site goes live.
const CONFIG = {
  brand: {
    name: "Cutwork",
    email: "REPLACE_EMAIL",
    whatsapp: "REPLACE_WHATSAPP_NUMBER", // digits only, international format
    formEndpoint: "REPLACE_FORM_ENDPOINT" // HTTPS endpoint only
  },
  testEdit: { inr: 999, usd: 19 },
  plans: [
    {
      id: "starter",
      name: "Starter",
      summary: "For a consistent weekly publishing rhythm",
      inr: 14999,
      usd: 249,
      inclusions: [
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
      summary: "For creators and brands publishing most days",
      inr: 32999,
      usd: 549,
      featured: true,
      inclusions: [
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
      summary: "For larger content calendars and teams",
      inr: 59999,
      usd: 999,
      inclusions: [
        "30 short-form edits a month, up to 90 seconds",
        "4 YouTube edits a month, up to 20 minutes",
        "4 thumbnails a month",
        "First cut in 24 hours on reels",
        "3 revision rounds per edit"
      ]
    }
  ]
};

const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];

function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, char => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  })[char]);
}

function formatPrice(amount, currency) {
  return currency === "inr"
    ? `₹${Number(amount).toLocaleString("en-IN")}`
    : `$${Number(amount).toLocaleString("en-US")}`;
}

function renderPlans() {
  const table = $("#plansTable");
  if (!table) return;

  table.innerHTML = CONFIG.plans.map((plan, index) => `
    <article class="plan-row${plan.featured ? " is-featured" : ""}">
      <div class="plan-name-block">
        <span class="plan-index">0${index + 1}</span>
        <div>
          <h3>${escapeHTML(plan.name)}</h3>
          <p>${escapeHTML(plan.summary)}</p>
          ${plan.featured ? '<span class="plan-featured-label">MOST POPULAR</span>' : ""}
        </div>
      </div>
      <ul class="plan-inclusions">
        ${plan.inclusions.map(item => `<li>${escapeHTML(item)}</li>`).join("")}
      </ul>
      <div class="plan-price-block">
        <strong>${formatPrice(plan.inr, "inr")}</strong>
        <span>${formatPrice(plan.usd, "usd")} / MONTH</span>
        <a class="plan-link" href="#contact" data-plan="${escapeHTML(plan.name)}">Ask about this plan ↗</a>
      </div>
    </article>
  `).join("");
}

function setupPlanLinks() {
  const table = $("#plansTable");
  if (!table) return;

  table.addEventListener("click", event => {
    const link = event.target.closest("[data-plan]");
    if (!link) return;
    const projectType = $("#projectType");
    const message = $("#message");
    if (projectType) projectType.value = "Monthly editing";
    if (message) message.value = `I'd like to discuss the ${link.dataset.plan} plan.`;
  });
}

// Interaction 1: the raw/finished comparison behaves like a timeline playhead.
function setupGradeScrubber() {
  const range = $("#gradeScrubber");
  const windowElement = $("#gradeWindow");
  const readout = $("#gradeReadout");
  if (!range || !windowElement) return;

  const update = () => {
    const value = Math.max(0, Math.min(100, Number(range.value)));
    windowElement.style.setProperty("--cut", `${value}%`);
    range.setAttribute("aria-valuetext", `${value}% raw footage visible from the left`);
    if (readout) readout.textContent = `PLAYHEAD ${String(value).padStart(2, "0")}%`;
  };

  range.addEventListener("input", update);
  update();
}

// Interaction 2: a frame counter advances only while a marked frame is hovered/focused.
function setupTimecodeHover() {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  const timers = new WeakMap();

  function parseTimecode(value) {
    const match = /^(\d{2}):(\d{2}):(\d{2}):(\d{2})$/.exec(value || "");
    if (!match) return null;
    return match.slice(1).map(Number);
  }

  function formatTimecode(parts) {
    return parts.map(value => String(value).padStart(2, "0")).join(":");
  }

  function start(node) {
    if (timers.has(node)) return;
    const initial = parseTimecode(node.dataset.timecode);
    if (!initial) return;
    const parts = [...initial];
    const timer = window.setInterval(() => {
      parts[3] += 3; // 30fps counter, refreshed ten times a second.
      if (parts[3] >= 30) {
        parts[3] -= 30;
        parts[2] += 1;
      }
      if (parts[2] >= 60) {
        parts[2] = 0;
        parts[1] += 1;
      }
      if (parts[1] >= 60) {
        parts[1] = 0;
        parts[0] = (parts[0] + 1) % 100;
      }
      node.textContent = formatTimecode(parts);
    }, 100);
    timers.set(node, timer);
  }

  function stop(node) {
    const timer = timers.get(node);
    if (timer) window.clearInterval(timer);
    timers.delete(node);
    node.textContent = node.dataset.timecode || node.textContent;
  }

  $$('[data-timecode]').forEach(node => {
    node.addEventListener("pointerenter", () => start(node));
    node.addEventListener("pointerleave", () => stop(node));
    node.addEventListener("focus", () => start(node));
    node.addEventListener("blur", () => stop(node));
  });
}

function setupContactLinks() {
  const email = $("#emailLink");
  const emailReady = CONFIG.brand.email && !CONFIG.brand.email.startsWith("REPLACE_");
  const directLine = $(".contact-direct");
  if (directLine) directLine.hidden = true;
  if (email && emailReady) {
    email.href = `mailto:${CONFIG.brand.email}`;
    email.textContent = CONFIG.brand.email;
    if (directLine) directLine.hidden = false;
  }

  const whatsapp = $("#whatsappFloat");
  const whatsappReady = /^\d{8,15}$/.test(CONFIG.brand.whatsapp || "");
  if (whatsapp && whatsappReady) {
    whatsapp.href = `https://wa.me/${CONFIG.brand.whatsapp}`;
    whatsapp.target = "_blank";
    whatsapp.rel = "noopener noreferrer";
    whatsapp.setAttribute("aria-label", "Contact Cutwork on WhatsApp");
  }
}

// The WhatsApp shortcut stays out of the way while the opening frame or intake is visible.
function setupWhatsAppVisibility() {
  const shortcut = $("#whatsappFloat");
  const hero = $(".hero");
  const contact = $("#contact");
  if (!shortcut || !hero || !contact) return;

  const sectionIsVisible = element => {
    const rect = element.getBoundingClientRect();
    return rect.bottom > 0 && rect.top < window.innerHeight && rect.right > 0 && rect.left < window.innerWidth;
  };
  const update = () => {
    shortcut.classList.toggle("is-obscured", sectionIsVisible(hero) || sectionIsVisible(contact));
  };

  update();
  window.addEventListener("scroll", update, { passive: true });
  window.addEventListener("resize", update);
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
    const link = String(data.get("contentLink") || "").trim();

    if (!name || !contact) {
      status.textContent = "Add your name and an email address or WhatsApp number.";
      return;
    }

    const validEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contact);
    const validPhone = /^\+?[\d\s().-]{8,20}$/.test(contact);
    if (!validEmail && !validPhone) {
      status.textContent = "That contact detail doesn't look quite right. Check it and try again.";
      return;
    }

    if (link) {
      try {
        const parsed = new URL(link);
        if (!["http:", "https:"].includes(parsed.protocol)) throw new Error("Unsupported protocol");
      } catch {
        status.textContent = "Use a complete https:// or http:// link, or leave that field empty.";
        return;
      }
    }

    const endpoint = CONFIG.brand.formEndpoint;
    if (!endpoint || endpoint.startsWith("REPLACE_")) {
      status.textContent = "The enquiry form is not connected yet. Please use the direct email once it has been configured.";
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
      if (!response.ok) throw new Error("Enquiry not accepted");
      form.reset();
      status.textContent = "Thanks. Your project brief has been sent.";
    } catch {
      status.textContent = "That didn't send. Try again or use the direct email.";
    } finally {
      submit.disabled = false;
      submit.innerHTML = 'Send project enquiry <span aria-hidden="true">↗</span>';
    }
  });
}

function init() {
  const year = $("#year");
  if (year) year.textContent = new Date().getFullYear();
  renderPlans();
  setupPlanLinks();
  setupGradeScrubber();
  setupTimecodeHover();
  setupContactLinks();
  setupWhatsAppVisibility();
  setupForm();
}

document.addEventListener("DOMContentLoaded", init);