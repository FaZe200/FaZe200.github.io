(function () {
  "use strict";

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- Shared: nav, footer, images ---------- */

  function initNav() {
    const toggle = $(".nav-toggle");
    const menu = $(".nav-links");
    if (!toggle || !menu) return;

    const setMenu = (open) => {
      menu.classList.toggle("open", open);
      toggle.setAttribute("aria-expanded", String(open));
      toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    };

    toggle.addEventListener("click", () => setMenu(!menu.classList.contains("open")));
    menu.addEventListener("click", (e) => { if (e.target.closest("a")) setMenu(false); });
    document.addEventListener("keydown", (e) => { if (e.key === "Escape") setMenu(false); });
    document.addEventListener("click", (e) => { if (!e.target.closest(".site-header")) setMenu(false); });
    window.matchMedia("(min-width: 801px)").addEventListener("change", () => setMenu(false));
  }

  // Hide images that haven't been added yet so the CSS placeholder shows through
  function initImageFallbacks() {
    $$("img[data-placeholder]").forEach((img) => {
      const hide = () => { img.hidden = true; };
      img.addEventListener("error", hide);
      if (img.complete && img.naturalWidth === 0) hide();
    });
  }

  function initFooterYear() {
    const year = $("#year");
    if (year) year.textContent = new Date().getFullYear();
  }

  function initBackToTop() {
    const btn = $("#to-top");
    if (!btn) return;
    btn.addEventListener("click", () => {
      window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" });
    });
  }

  function initScrollProgress() {
    const bar = $(".scroll-progress");
    if (!bar) return;
    let ticking = false;
    const update = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      bar.style.transform = `scaleX(${max > 0 ? Math.min(window.scrollY / max, 1) : 0})`;
      ticking = false;
    };
    window.addEventListener("scroll", () => {
      if (!ticking) { ticking = true; requestAnimationFrame(update); }
    }, { passive: true });
    update();
  }

  function initReveal() {
    const items = $$(".reveal, .skill");
    if (!("IntersectionObserver" in window)) {
      items.forEach((el) => el.classList.add("visible"));
      return;
    }
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const delay = Number(entry.target.dataset.delay || 0);
        setTimeout(() => entry.target.classList.add("visible"), delay);
        io.unobserve(entry.target);
      });
    }, { threshold: 0.12 });

    // Light stagger for siblings inside the same grid
    items.forEach((el, i) => {
      const siblings = el.parentElement ? Array.from(el.parentElement.children).filter((c) => c.matches(".reveal, .skill")) : [];
      el.dataset.delay = String(Math.min(Math.max(siblings.indexOf(el), 0), 4) * 90);
      io.observe(el);
    });
  }

  // Soft highlight that follows the cursor inside .glow elements
  function initGlow() {
    $$(".glow").forEach((el) => {
      el.addEventListener("pointermove", (e) => {
        const r = el.getBoundingClientRect();
        el.style.setProperty("--mx", `${e.clientX - r.left}px`);
        el.style.setProperty("--my", `${e.clientY - r.top}px`);
      });
    });
  }

  /* ---------- Home ---------- */

  function initTyped() {
    const el = $("[data-typed]");
    if (!el) return;
    const roles = el.dataset.typed.split("|");
    if (reduceMotion) { el.textContent = roles[0]; return; }

    let role = 0;
    let chars = 0;
    let deleting = false;

    const tick = () => {
      const word = roles[role];
      chars += deleting ? -1 : 1;
      el.textContent = word.slice(0, chars);

      let wait = deleting ? 35 : 75;
      if (!deleting && chars === word.length) { deleting = true; wait = 1600; }
      else if (deleting && chars === 0) { deleting = false; role = (role + 1) % roles.length; wait = 350; }
      setTimeout(tick, wait);
    };
    tick();
  }

  function initCounters() {
    const counters = $$("[data-count]");
    if (!counters.length || reduceMotion || !("IntersectionObserver" in window)) return;

    const run = (el) => {
      const target = Number(el.dataset.count);
      const start = performance.now();
      const step = (now) => {
        const t = Math.min((now - start) / 1000, 1);
        el.textContent = String(Math.round(target * (1 - Math.pow(1 - t, 3))));
        if (t < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    };

    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) { run(entry.target); io.unobserve(entry.target); }
      });
    }, { threshold: 0.6 });
    counters.forEach((el) => { el.textContent = "0"; io.observe(el); });
  }

  /* ---------- Projects ---------- */

  function initProjects() {
    $$(".expand-btn").forEach((btn) => {
      const panel = document.getElementById(btn.getAttribute("aria-controls"));
      if (!panel) return;
      btn.addEventListener("click", () => {
        const open = btn.getAttribute("aria-expanded") !== "true";
        btn.setAttribute("aria-expanded", String(open));
        panel.classList.toggle("open", open);
        btn.firstChild.textContent = open ? "Hide details" : "Technical details";
      });
    });

    const filters = $$("[data-filter]");
    const cards = $$(".card[data-category]");
    filters.forEach((btn) => {
      btn.addEventListener("click", () => {
        filters.forEach((b) => b.setAttribute("aria-pressed", String(b === btn)));
        cards.forEach((card) => {
          card.hidden = !(btn.dataset.filter === "all" || card.dataset.category === btn.dataset.filter);
        });
      });
    });
  }

  /* ---------- About: travel wishlist ---------- */

  function initTravel() {
    const chips = $$(".travel .chip");
    const note = $("#travel-note");
    if (!chips.length || !note) return;

    chips.forEach((chip) => {
      chip.addEventListener("click", () => {
        chips.forEach((c) => c.setAttribute("aria-pressed", String(c === chip)));
        note.textContent = chip.dataset.note;
        note.classList.remove("fade-swap");
        void note.offsetWidth; // restart the animation
        note.classList.add("fade-swap");
      });
    });
  }

  /* ---------- About: Cyber & Engineering Quest Log ---------- */

  const QUESTS = [
    {
      id: 1,
      title: "Caucasus Hackathon Silver Medalist (2022)",
      base: "completed",
      xp: 300,
      badge: { icon: "\u{1F948}", name: "Silver Medalist" },
      summary: "Placed 2nd out of roughly 500 participants in a 15-hour, three-phase hackathon.",
      points: [
        "Led the UI/UX design for a team of four.",
        "We built a cross-platform secure password generator.",
        "Fifteen hours is long enough to learn how your team behaves when it's tired."
      ]
    },
    {
      id: 2,
      title: "Core Foundations",
      base: "completed",
      xp: 150,
      badge: { icon: "\u{1F9F1}", name: "Foundations" },
      summary: "Finished structured courses in HTML and Python.",
      points: [
        "HTML and CSS taught me how to build and style real pages (like this one).",
        "Python was my first step into writing logic that actually does something."
      ]
    },
    {
      id: 3,
      title: "SITE 1101 Hardware, Teaching & Robotics",
      base: "completed",
      xp: 250,
      badge: { icon: "\u{1F527}", name: "Hardware Hands" },
      summary: "Three projects from one course: hardware, teaching and robotics.",
      points: [
        "Built NOT, AND and OR logic gates from transistors on a breadboard.",
        "Led an Hour of AI workshop at School 189\u2013190.",
        "Programmed an autonomous LEGO EV3 line-following robot."
      ]
    },
    {
      id: 4,
      title: "Low-Level & OOP Mastery",
      base: "progress",
      xp: 300,
      badge: { icon: "\u2699\uFE0F", name: "Low-Level Learner" },
      summary: "Currently leveling up in Java and C++.",
      points: [
        "Java for object-oriented design.",
        "C++ to understand what's happening closer to the machine.",
        "Still in progress, so no badge for me yet."
      ]
    },
    {
      id: 5,
      title: "Big Tech Security Engineer",
      base: "target",
      xp: 500,
      badge: { icon: "\u{1F6E1}\uFE0F", name: "Big Tech Bound" },
      summary: "The long-term target: a security or software engineering role at a company like Apple, Microsoft or Amazon.",
      points: [
        "Keep building real projects.",
        "Learn cybersecurity fundamentals properly.",
        "When I set a goal, I push until I get there."
      ]
    }
  ];

  const RANKS = [
    { min: 0, name: "Rookie" },
    { min: 150, name: "Tinkerer" },
    { min: 400, name: "Builder" },
    { min: 1000, name: "Security Engineer" },
    { min: 1500, name: "Legend" }
  ];

  function initQuestLog() {
    const root = $("#quest-log");
    if (!root) return;

    const list = $("#quest-list", root);
    const detail = $("#quest-detail", root);
    const rankName = $("#rank-name", root);
    const xpNow = $("#xp-now", root);
    const xpNext = $("#xp-next", root);
    const xpFill = $("#xp-fill", root);
    const badgeBox = $("#badges", root);
    const banner = $("#sim-banner", root);
    const resetBtn = $("#quest-reset", root);

    const total = QUESTS.reduce((sum, q) => sum + q.xp, 0);
    const real = new Set(QUESTS.filter((q) => q.base === "completed").map((q) => q.id));
    let done = new Set(real);
    let selected = 1;
    let lastRank = null;

    const sameAsReal = () => done.size === real.size && [...done].every((id) => real.has(id));

    function statusOf(q) {
      const isDone = done.has(q.id);
      if (isDone) return real.has(q.id) ? ["COMPLETED", "completed"] : ["SIMULATED", "completed"];
      if (real.has(q.id)) return ["RESET", ""];
      return q.base === "progress" ? ["IN PROGRESS", "progress"] : ["TARGET", ""];
    }

    function buildList() {
      list.innerHTML = "";
      QUESTS.forEach((q) => {
        const li = document.createElement("li");
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "quest";
        btn.dataset.id = String(q.id);
        btn.innerHTML = '<span class="num"></span><span class="q-title"></span><span class="pill"></span>';
        $(".num", btn).textContent = String(q.id).padStart(2, "0");
        $(".q-title", btn).textContent = q.title;
        btn.addEventListener("click", () => { selected = q.id; render(true); });
        li.appendChild(btn);
        list.appendChild(li);
      });

      badgeBox.innerHTML = "";
      QUESTS.forEach((q) => {
        const b = document.createElement("span");
        b.className = "badge";
        b.dataset.id = String(q.id);
        b.textContent = `${q.badge.icon} ${q.badge.name}`;
        badgeBox.appendChild(b);
      });
    }

    function renderDetail(animate) {
      const q = QUESTS.find((item) => item.id === selected);
      const [label, cls] = statusOf(q);
      const isDone = done.has(q.id);
      const actionText = isDone ? "Undo completion" : real.has(q.id) ? "Restore completion" : "Simulate completion";

      detail.innerHTML = "";
      const pill = document.createElement("span");
      pill.className = `pill ${cls}`;
      pill.textContent = label;

      const h = document.createElement("h3");
      h.textContent = `Quest ${String(q.id).padStart(2, "0")}: ${q.title}`;

      const sum = document.createElement("p");
      sum.textContent = q.summary;

      const ul = document.createElement("ul");
      q.points.forEach((text) => {
        const li = document.createElement("li");
        li.textContent = text;
        ul.appendChild(li);
      });

      const reward = document.createElement("p");
      reward.className = "reward";
      reward.textContent = `Reward: +${q.xp} XP and the "${q.badge.name}" badge`;

      const actions = document.createElement("div");
      actions.className = "detail-actions";
      const toggle = document.createElement("button");
      toggle.type = "button";
      toggle.className = isDone ? "btn btn-ghost" : "btn";
      toggle.textContent = actionText;
      toggle.addEventListener("click", () => {
        if (done.has(q.id)) done.delete(q.id); else done.add(q.id);
        render(false);
        $(".detail-actions .btn", detail).focus();
      });
      actions.appendChild(toggle);

      detail.append(pill, h, sum, ul, reward, actions);
      if (animate) {
        detail.classList.remove("fade-swap");
        void detail.offsetWidth;
        detail.classList.add("fade-swap");
      }
    }

    function renderHud() {
      const xp = QUESTS.filter((q) => done.has(q.id)).reduce((sum, q) => sum + q.xp, 0);
      let rankIndex = 0;
      RANKS.forEach((r, i) => { if (xp >= r.min) rankIndex = i; });
      const next = RANKS[rankIndex + 1];

      rankName.textContent = RANKS[rankIndex].name;
      if (lastRank !== null && lastRank !== rankIndex) {
        rankName.classList.remove("pulse");
        void rankName.offsetWidth;
        rankName.classList.add("pulse");
      }
      lastRank = rankIndex;

      xpNow.textContent = `${xp} / ${total} XP`;
      xpNext.textContent = next ? `${next.min - xp} XP to ${next.name}` : "Max rank reached";
      xpFill.style.width = `${(xp / total) * 100}%`;
      xpFill.parentElement.setAttribute("aria-valuenow", String(xp));

      $$(".badge", badgeBox).forEach((b) => {
        const unlocked = done.has(Number(b.dataset.id));
        if (unlocked && !b.classList.contains("unlocked")) b.classList.add("unlocked");
        if (!unlocked) b.classList.remove("unlocked");
      });
    }

    function render(animateDetail = true) {
      $$(".quest", list).forEach((btn) => {
        const q = QUESTS.find((item) => item.id === Number(btn.dataset.id));
        const [label, cls] = statusOf(q);
        const pill = $(".pill", btn);
        pill.textContent = label;
        pill.className = `pill ${cls}`;
        btn.classList.toggle("done", done.has(q.id));
        btn.setAttribute("aria-current", String(q.id === selected));
      });
      renderDetail(animateDetail || false);
      renderHud();
      banner.hidden = sameAsReal();
      resetBtn.hidden = sameAsReal();
    }

    resetBtn.addEventListener("click", () => { done = new Set(real); render(false); });

    buildList();
    render(true);
  }

  /* ---------- Connect: copy buttons, form, toast ---------- */

  let toastTimer;
  function showToast(message, isError = false) {
    const toast = $("#toast");
    if (!toast) return;
    toast.textContent = message;
    toast.classList.toggle("error", isError);
    toast.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove("show"), 4500);
  }

  async function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return;
    }
    // Fallback for file:// and older browsers
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.setAttribute("readonly", "");
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand("copy");
    ta.remove();
    if (!ok) throw new Error("copy failed");
  }

  function initCopyButtons() {
    $$(".copy-btn").forEach((btn) => {
      btn.addEventListener("click", async () => {
        try {
          await copyText(btn.dataset.copy);
          btn.textContent = "Copied \u2713";
          btn.classList.add("copied");
          showToast(`${btn.dataset.label} copied to clipboard.`);
          setTimeout(() => { btn.textContent = "Copy"; btn.classList.remove("copied"); }, 1800);
        } catch (err) {
          showToast("Couldn't copy automatically. Please select it manually.", true);
        }
      });
    });
  }

  const VALIDATORS = {
    name: (v) => (v.length >= 2 ? "" : "Please enter your name (at least 2 characters)."),
    email: (v) => (/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v) ? "" : "Please enter a valid email address."),
    subject: (v) => (v.length >= 3 ? "" : "Add a short subject (at least 3 characters)."),
    message: (v) => (v.length >= 10 ? "" : "Your message needs at least 10 characters.")
  };

  function initContactForm() {
    const form = $("#contact-form");
    if (!form) return;

    const fields = Object.keys(VALIDATORS).map((name) => {
      const input = form.elements[name];
      return { name, input, wrap: input.closest(".field"), error: $(`#${input.id}-err`) };
    });
    const counter = $("#cf-count");

    function check(f, showValid = true) {
      const msg = VALIDATORS[f.name](f.input.value.trim());
      f.error.textContent = msg;
      f.wrap.classList.toggle("invalid", Boolean(msg));
      f.wrap.classList.toggle("valid", !msg && showValid);
      f.input.setAttribute("aria-invalid", String(Boolean(msg)));
      return !msg;
    }

    fields.forEach((f) => {
      f.input.addEventListener("blur", () => { if (f.input.value) check(f); });
      // Once a field has an error, re-check live so it clears as soon as it's fixed
      f.input.addEventListener("input", () => { if (f.wrap.classList.contains("invalid")) check(f); });
    });

    form.elements.message.addEventListener("input", (e) => {
      counter.textContent = `${e.target.value.length} / ${e.target.maxLength}`;
    });

    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const results = fields.map((f) => check(f));
      const firstBad = fields[results.indexOf(false)];
      if (firstBad) {
        firstBad.input.focus();
        showToast("Please fix the highlighted fields.", true);
        return;
      }

      const data = Object.fromEntries(fields.map((f) => [f.name, f.input.value.trim()]));
      const body = `${data.message}\n\n\u2014 ${data.name} (${data.email})`;
      const href = `mailto:valiyev28243@ada.edu.az?subject=${encodeURIComponent(data.subject)}&body=${encodeURIComponent(body)}`;

      showToast(`Thanks, ${data.name.split(" ")[0]}! Your email app should open with the message ready to send.`);
      window.location.href = href;
      form.reset();
      counter.textContent = `0 / ${form.elements.message.maxLength}`;
      fields.forEach((f) => { f.wrap.classList.remove("valid", "invalid"); f.input.removeAttribute("aria-invalid"); });
    });
  }

  /* ---------- Boot ---------- */

  function init() {
    initNav();
    initImageFallbacks();
    initFooterYear();
    initBackToTop();
    initScrollProgress();
    initReveal();
    initGlow();
    initTyped();
    initCounters();
    initProjects();
    initTravel();
    initQuestLog();
    initCopyButtons();
    initContactForm();
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
