/* Shared UI logic: header, stack cycler, carousels and data rendering. */

const esc = (value) =>
  String(value ?? "").replace(/[&<>"']/g, (ch) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;",
  }[ch]));

const prefersReducedMotion = () =>
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const categoryById = (id) => CATEGORIES.find((c) => c.id === id);
const projectById = (id) => PROJECTS.find((p) => p.id === id);

const rerenders = [];
const onRerender = (fn) => rerenders.push(fn);

/* ---------- shared markup ---------- */

const SERVICE_ICONS = {
  web: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 9h18M7 6.5h.01"/>',
  backend: '<rect x="3" y="4" width="18" height="6" rx="1.5"/><rect x="3" y="14" width="18" height="6" rx="1.5"/><path d="M7 7h.01M7 17h.01"/>',
  games: '<rect x="2" y="7" width="20" height="11" rx="5"/><path d="M7 10.5v4M5 12.5h4M16 11.5h.01M18.5 14h.01"/>',
  edu: '<path d="M12 6.5C10 5 7.8 4.4 4 4.4V19c3.8 0 6 .6 8 2.1 2-1.5 4.2-2.1 8-2.1V4.4c-3.8 0-6 .6-8 2.1Z"/><path d="M12 6.5V21"/>',
};

function projectCard(project, categoryId) {
  const cat = categoryById(categoryId || project.categories[0]);
  const status = t(`card.status.${project.status}`);
  const role = t(`card.${project.role}`);

  const badges = [
    `<span class="badge badge--${project.status}">${esc(status)}</span>`,
    project.role === "contributor" ? `<span class="badge badge--role">${esc(role)}</span>` : "",
  ].filter(Boolean).join("");

  const links = [
    project.demo
      ? `<a class="btn btn--sm btn--primary" href="${project.demo}" target="_blank" rel="noopener">${esc(t("card.demo"))}</a>`
      : "",
    `<a class="btn btn--sm btn--ghost" href="${project.repo}" target="_blank" rel="noopener">${esc(t("card.repo"))}</a>`,
  ].join("");

  return `
    <article class="project-card" style="--cat:${cat.color}">
      <div class="project-cover">
        <img src="${project.cover}" alt="${esc(project.title)}" width="1280" height="640" loading="lazy" decoding="async" />
        <div class="project-badges">${badges}</div>
      </div>
      <div class="project-body">
        <div class="project-kicker">
          <span class="project-cat">${esc(pick(cat.label))}</span>
          ${project.featured ? `<span class="chip chip--gold">${esc(t("card.featured"))}</span>` : ""}
        </div>
        <h3 class="project-title">${esc(project.title)}</h3>
        <p class="project-desc">${esc(pick(project.desc))}</p>
        <div class="project-tech">${project.tech.map((tech) => `<span class="chip">${esc(tech)}</span>`).join("")}</div>
        <div class="project-links">${links}</div>
      </div>
    </article>`;
}

/* ---------- header ---------- */

function initHeader() {
  const menuBtn = document.querySelector(".menu-btn");
  const nav = document.getElementById("site-nav");
  if (!menuBtn || !nav) return;

  const setLabel = () => {
    const open = menuBtn.getAttribute("aria-expanded") === "true";
    menuBtn.setAttribute("aria-label", t(open ? "nav.close" : "nav.menu"));
  };

  const close = () => {
    menuBtn.setAttribute("aria-expanded", "false");
    nav.classList.remove("is-open");
    setLabel();
  };

  menuBtn.addEventListener("click", () => {
    const open = menuBtn.getAttribute("aria-expanded") !== "true";
    menuBtn.setAttribute("aria-expanded", String(open));
    nav.classList.toggle("is-open", open);
    setLabel();
  });

  nav.addEventListener("click", (event) => {
    if (event.target.closest("a")) close();
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && nav.classList.contains("is-open")) {
      close();
      menuBtn.focus();
    }
  });

  document.addEventListener("click", (event) => {
    if (!nav.classList.contains("is-open")) return;
    if (nav.contains(event.target) || menuBtn.contains(event.target)) return;
    close();
  });

  window.addEventListener("resize", () => {
    if (window.innerWidth >= 900) close();
  });

  document.addEventListener("langchange", setLabel);
  setLabel();
}

/* Re-render everything that is data driven when the language changes. */
document.addEventListener("langchange", () => rerenders.forEach((fn) => fn()));

/* ---------- stack cycler ---------- */

function initStack() {
  const panel = document.getElementById("stack-panel");
  const tabsEl = document.getElementById("stack-tabs");
  const stage = document.getElementById("stack-stage");
  const bg = document.getElementById("stack-bg");
  const caption = document.getElementById("stack-caption");
  const hint = document.querySelector(".stack-hint");
  if (!panel || !tabsEl || !stage || !bg) return;

  let index = 0;
  let userPicked = false;
  let visible = false;
  let hovered = false;
  let focused = false;

  const renderChrome = () => {
    tabsEl.innerHTML = STACK_GROUPS.map(
      (group, i) => `
        <button class="stack-tab" type="button" role="tab" id="stack-tab-${group.id}"
          aria-controls="stack-stage" aria-selected="${i === index}" tabindex="${i === index ? 0 : -1}"
          data-index="${i}">${esc(pick(group.label))}</button>`
    ).join("");

    bg.innerHTML = STACK_GROUPS.map(
      (group, i) =>
        `<span data-index="${i}" style="--layer:${group.color}" class="${i === index ? "is-active" : ""}"></span>`
    ).join("");
  };

  const paint = () => {
    const group = STACK_GROUPS[index];

    tabsEl.querySelectorAll(".stack-tab").forEach((tab, i) => {
      tab.setAttribute("aria-selected", String(i === index));
      tab.tabIndex = i === index ? 0 : -1;
    });

    bg.querySelectorAll("span").forEach((layer, i) => {
      layer.classList.toggle("is-active", i === index);
    });

    panel.style.setProperty("--cat", group.color);
    stage.setAttribute("aria-labelledby", `stack-tab-${group.id}`);
    stage.innerHTML = `<div class="stack-icons">${group.items
      .map((name, i) => {
        const path = STACK_ICONS[name];
        return `
          <div class="stack-chip" style="--i:${i}">
            <svg viewBox="0 0 24 24" aria-hidden="true">${path ? `<path d="${path}"/>` : ""}</svg>
            <span>${esc(name)}</span>
          </div>`;
      })
      .join("")}</div>`;

    if (caption) {
      caption.textContent = `${pick(group.label)} · ${t("stack.caption", { count: group.items.length })}`;
    }
  };

  const select = (next, byUser) => {
    index = (next + STACK_GROUPS.length) % STACK_GROUPS.length;
    if (byUser) {
      userPicked = true;
      if (hint) hint.hidden = true;
    }
    paint();
  };

  renderChrome();
  paint();

  tabsEl.addEventListener("click", (event) => {
    const tab = event.target.closest(".stack-tab");
    if (!tab) return;
    select(Number(tab.dataset.index), true);
  });

  tabsEl.addEventListener("keydown", (event) => {
    const keys = ["ArrowRight", "ArrowLeft", "Home", "End"];
    if (!keys.includes(event.key)) return;
    event.preventDefault();
    let next = index;
    if (event.key === "ArrowRight") next = index + 1;
    if (event.key === "ArrowLeft") next = index - 1;
    if (event.key === "Home") next = 0;
    if (event.key === "End") next = STACK_GROUPS.length - 1;
    select(next, true);
    tabsEl.querySelector(`[data-index="${index}"]`)?.focus();
  });

  panel.addEventListener("pointerenter", () => { hovered = true; });
  panel.addEventListener("pointerleave", () => { hovered = false; });
  panel.addEventListener("focusin", () => { focused = true; });
  panel.addEventListener("focusout", () => { focused = false; });

  new IntersectionObserver(
    ([entry]) => {
      visible = entry.isIntersecting;
      panel.classList.toggle("is-live", visible && !prefersReducedMotion());
    },
    { threshold: 0.2 }
  ).observe(panel);

  window.setInterval(() => {
    if (userPicked || !visible || hovered || focused || document.hidden) return;
    if (prefersReducedMotion()) return;
    select(index + 1, false);
  }, 5200);

  onRerender(() => {
    renderChrome();
    paint();
  });
}

/* ---------- services rail ---------- */

function initServices() {
  const rail = document.getElementById("services-rail");
  const dots = document.getElementById("rail-dots");
  const prev = document.getElementById("rail-prev");
  const next = document.getElementById("rail-next");
  if (!rail) return;

  let frame = 0;

  const render = () => {
    rail.innerHTML = SERVICES.map((service) => {
      const example = projectById(service.example);
      const href = example ? `work.html?c=${example.categories[0]}` : "work.html";
      return `
        <article class="service-card">
          <span class="service-icon" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"
              stroke-linecap="round" stroke-linejoin="round">${SERVICE_ICONS[service.id] || ""}</svg>
          </span>
          <h3>${esc(pick(service.title))}</h3>
          <p>${esc(pick(service.desc))}</p>
          ${example ? `<a class="service-example" href="${href}">${esc(t("services.example"))}: <b>${esc(example.title)}</b></a>` : ""}
        </article>`;
    }).join("");

    if (dots) {
      dots.innerHTML = SERVICES.map(
        (_, i) =>
          `<button class="rail-dot" type="button" data-index="${i}" aria-label="${esc(t("services.slide", { n: i + 1 }))}"></button>`
      ).join("");
    }
    update();
  };

  const cards = () => Array.from(rail.querySelectorAll(".service-card"));

  const step = () => {
    const [first, second] = cards();
    if (!first) return rail.clientWidth;
    return second ? second.offsetLeft - first.offsetLeft : first.offsetWidth;
  };

  const goTo = (i) => {
    const card = cards()[i];
    if (!card) return;
    rail.scrollTo({ left: card.offsetLeft - rail.offsetLeft, behavior: prefersReducedMotion() ? "auto" : "smooth" });
  };

  const update = () => {
    const maxScroll = rail.scrollWidth - rail.clientWidth - 2;
    if (prev) prev.disabled = rail.scrollLeft <= 2;
    if (next) next.disabled = rail.scrollLeft >= maxScroll;

    if (!dots) return;
    const activeIndex = Math.min(cards().length - 1, Math.round(rail.scrollLeft / step()));
    dots.querySelectorAll(".rail-dot").forEach((dot, i) => {
      dot.classList.toggle("is-active", i === activeIndex);
    });
  };

  const onScroll = () => {
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(update);
  };

  prev?.addEventListener("click", () => rail.scrollBy({ left: -step(), behavior: "smooth" }));
  next?.addEventListener("click", () => rail.scrollBy({ left: step(), behavior: "smooth" }));

  dots?.addEventListener("click", (event) => {
    const dot = event.target.closest(".rail-dot");
    if (dot) goTo(Number(dot.dataset.index));
  });

  rail.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll);
  onRerender(render);

  render();
}

/* ---------- education ---------- */

function initEducation() {
  const grid = document.getElementById("edu-grid");
  const note = document.getElementById("edu-note");
  if (!grid) return;

  const render = () => {
    grid.innerHTML = EDUCATION.map(
      (item) => `
      <article class="edu-card">
        <div class="edu-top">
          <div>
            <span class="edu-period">${esc(pick(item.period))}</span>
            <h3>${esc(pick(item.title))}</h3>
            <p class="edu-place">${esc(item.place)}</p>
          </div>
          <img class="edu-logo" src="${item.logo}" alt="${esc(item.logoAlt)}" width="120" height="36" loading="lazy" />
        </div>
        <p class="edu-desc">${esc(pick(item.desc))}</p>
      </article>`
    ).join("");

    if (note) {
      const creds = CERTIFICATIONS.length === 1 ? t("certs.groupOne") : t("certs.group", { count: CERTIFICATIONS.length });
      const events =
        EVENTS.length === 1 ? t("certs.eventsCountOne") : t("certs.eventsCount", { count: EVENTS.length });
      note.textContent = `${creds} · ${events}`;
    }
  };

  onRerender(render);
  render();
}

/* ---------- home: featured projects ---------- */

function initFeatured() {
  const grid = document.getElementById("featured-grid");
  if (!grid) return;

  const render = () => {
    grid.innerHTML = CATEGORIES.map((cat) => {
      const project = PROJECTS.find((p) => p.featured && p.categories.includes(cat.id));
      if (!project) return "";
      return `
        <div class="cat-block" style="--cat:${cat.color}">
          <div class="cat-head">
            <h3>${esc(pick(cat.label))}</h3>
            <a class="link-arrow" href="work.html?c=${cat.id}">${esc(t("work.viewAll", { cat: pick(cat.label) }))}</a>
          </div>
          ${projectCard(project, cat.id)}
        </div>`;
    }).join("");
  };

  onRerender(render);
  render();
}

/* ---------- work page ---------- */

function sortedFor(categoryId) {
  return PROJECTS.filter((p) => p.categories.includes(categoryId)).sort(
    (a, b) => (a.rank?.[categoryId] ?? 99) - (b.rank?.[categoryId] ?? 99) || a.title.localeCompare(b.title)
  );
}

function initWorkPage() {
  const root = document.getElementById("work-root");
  const filters = document.getElementById("work-filters");
  const count = document.getElementById("work-count");
  if (!root || !filters) return;

  const params = new URLSearchParams(window.location.search);
  const requested = params.get("c") || "all";
  let active = requested === "all" || categoryById(requested) ? requested : "all";

  const renderFilters = () => {
    const options = [{ id: "all", label: t("workpage.all") }].concat(
      CATEGORIES.map((cat) => ({ id: cat.id, label: pick(cat.label) }))
    );
    filters.innerHTML = options
      .map(
        (option) =>
          `<button class="filter-btn" type="button" data-filter="${option.id}"
            aria-pressed="${option.id === active}">${esc(option.label)}</button>`
      )
      .join("");
  };

  const section = (cat) => {
    const list = sortedFor(cat.id);
    return `
      <section class="work-section" style="--cat:${cat.color}">
        <div class="work-section-head">
          <span class="dot" aria-hidden="true"></span>
          <h2>${esc(pick(cat.label))}</h2>
          <p>${esc(pick(cat.blurb))}</p>
        </div>
        <div class="work-grid">
          ${list.map((project) => projectCard(project, cat.id)).join("")}
        </div>
      </section>`;
  };

  const render = () => {
    renderFilters();

    const total = active === "all" ? PROJECTS.length : sortedFor(active).length;
    if (count) {
      count.textContent = total === 1 ? t("workpage.countOne") : t("workpage.count", { count: total });
    }

    root.innerHTML =
      active === "all" ? CATEGORIES.map(section).join("") : section(categoryById(active));
  };

  filters.addEventListener("click", (event) => {
    const btn = event.target.closest(".filter-btn");
    if (!btn) return;
    const value = btn.dataset.filter;
    if (value === active) return;
    active = value;
    const url = value === "all" ? "work.html" : `work.html?c=${value}`;
    window.history.replaceState({}, "", url);
    render();
    filters.scrollIntoView({ block: "start", behavior: prefersReducedMotion() ? "auto" : "smooth" });
  });

  onRerender(render);
  render();
}

/* ---------- certifications page ---------- */

function initCertsPage() {
  const groupsEl = document.getElementById("cert-groups");
  const eventsEl = document.getElementById("event-grid");
  if (!groupsEl && !eventsEl) return;

  const render = () => {
    if (groupsEl) {
      const groups = [];
      CERTIFICATIONS.forEach((cert) => {
        let group = groups.find((g) => g.issuer === cert.issuer);
        if (!group) {
          group = { issuer: cert.issuer, items: [] };
          groups.push(group);
        }
        group.items.push(cert);
      });

      groupsEl.innerHTML = groups.length
        ? groups.map((group) => `
            <section class="cert-group">
              <div class="cert-group-head">
                <h2>${esc(group.issuer)}</h2>
                <span class="cert-count">${esc(
                  group.items.length === 1 ? t("certs.groupOne") : t("certs.group", { count: group.items.length })
                )}</span>
              </div>
              <div class="cert-list">
                ${group.items.map((cert) => `
                  <div class="cert-item">
                    <span class="cert-name">${esc(pick(cert.name))}</span>
                    <span class="cert-meta">
                      ${cert.date ? `<span class="cert-date">${esc(pick(cert.date))}</span>` : `<span class="cert-date is-pending">${esc(t("certs.pending"))}</span>`}
                      ${cert.url ? `<a class="link-arrow" href="${cert.url}" target="_blank" rel="noopener">${esc(t("certs.credential"))}</a>` : ""}
                    </span>
                  </div>`).join("")}
              </div>
            </section>`).join("")
        : `<p class="empty">${esc(t("certs.empty"))}</p>`;
    }

    if (eventsEl) {
      eventsEl.innerHTML = EVENTS.map((event) => `
        <article class="event-card">
          <div class="event-cover">
            <img src="${event.image}" alt="${esc(event.name)}" width="1280" height="640" loading="lazy" decoding="async" />
          </div>
          <div class="event-body">
            <h3>${esc(event.name)}</h3>
            <div class="event-meta">
              <span class="chip chip--gold">${esc(event.year)}</span>
              <span class="chip">${esc(t("events.role"))}: ${esc(pick(event.role))}</span>
            </div>
            <p>${esc(pick(event.desc))}</p>
          </div>
        </article>`).join("");
    }
  };

  onRerender(render);
  render();
}

/* ---------- boot ---------- */

document.addEventListener("DOMContentLoaded", () => {
  const yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  initHeader();
  initStack();
  initServices();
  initEducation();
  initFeatured();
  initWorkPage();
  initCertsPage();
});
