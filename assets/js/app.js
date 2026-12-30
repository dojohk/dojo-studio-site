/* DOJO Studio — Pure White Static Engine (Hand-Brushed Ink Logo + Dynamic Pop-up Home + 4-Col Wall + Carousel Detail) */
(function () {
  "use strict";

  let cachedData = null;

  const NAV_LINKS = [
    { href: "index.html", label: "HOME", key: "home" },
    { href: "works.html", label: "WORK", key: "works" },
    { href: "about.html", label: "ABOUT", key: "about" },
  ];

  const STATUS_META = {
    exhibited: { label: "EXHIBITED", cls: "status-exhibited" },
    completed: { label: "COMPLETED", cls: "status-completed" },
    "in-production": { label: "IN PRODUCTION", cls: "status-in-production" },
  };

  function esc(str) {
    if (str == null) return "";
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  async function loadData() {
    if (cachedData) return cachedData;
    const res = await fetch("./data/works.json", { cache: "no-store" });
    if (!res.ok) throw new Error(`Failed to load works.json (${res.status})`);
    cachedData = await res.json();
    return cachedData;
  }

  function extractYouTubeId(url) {
    if (!url) return null;
    try {
      const u = new URL(url);
      if (u.hostname.includes("youtu.be")) return u.pathname.replace("/", "").trim();
      if (u.searchParams.get("v")) return u.searchParams.get("v");
      const m = u.pathname.match(/\/embed\/([^/?]+)/);
      return m ? m[1] : null;
    } catch {
      return null;
    }
  }

  /* ---------- Single-Row Horizontal Pure-White Header (matching index.html proportions) ---------- */
  function renderHeader(activeKey) {
    const slot = document.getElementById("site-header");
    if (!slot) return;

    const linksHtml = NAV_LINKS.map((item) => {
      const isActive = item.key === activeKey;
      return `<a href="${item.href}" class="text-xs sm:text-[13px] font-black uppercase tracking-[0.16em] whitespace-nowrap transition-colors ${
        isActive
          ? "text-black underline underline-offset-[6px] decoration-2"
          : "text-black/55 hover:text-black"
      }">${item.label}</a>`;
    }).join("");

    const igSvg = `
      <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <rect x="2.5" y="2.5" width="19" height="19" rx="5"></rect>
        <circle cx="12" cy="12" r="4.2"></circle>
        <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none"></circle>
      </svg>
    `;

    slot.innerHTML = `
      <header class="sticky top-0 z-50 bg-white/95 backdrop-blur-sm border-b border-[#efefef]">
        <div class="max-w-[1440px] mx-auto px-4 sm:px-8 h-16 sm:h-[72px] grid grid-cols-[auto_1fr_auto] items-center gap-3">
          <div class="flex items-center">
            <a href="index.html" aria-label="DOJO Studio Home" class="inline-flex items-center hover:opacity-70 transition-opacity">
              <img src="assets/images/dojo-ink.png" alt="DOJO" class="h-5 sm:h-7 w-auto object-contain block" />
            </a>
          </div>
          <nav aria-label="Primary" class="flex items-center justify-center gap-5 sm:gap-10">
            ${linksHtml}
          </nav>
          <div class="flex justify-end items-center">
            <a href="https://www.instagram.com/dojo_hk_studio/" target="_blank" rel="noopener noreferrer"
              aria-label="Instagram @dojo_hk_studio" title="@dojo_hk_studio"
              class="inline-flex items-center justify-center w-8 h-8 sm:w-9 sm:h-9 text-black hover:opacity-55 transition-opacity">
              ${igSvg}
            </a>
          </div>
        </div>
      </header>
    `;
  }

  /* ---------- Minimal Bold White Footer ---------- */
  function renderFooter(studio) {
    const slot = document.getElementById("site-footer");
    if (!slot) return;
    const c = studio.contact;

    slot.innerHTML = `
      <footer class="border-t border-[#e5e5e5] bg-white">
        <div class="max-w-[1440px] mx-auto px-5 sm:px-8 py-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div class="space-y-1">
            <div class="text-xs font-black uppercase tracking-[0.14em] text-black">DOJO STUDIO · PAUL CHUNG</div>
            <div class="text-xs font-medium text-[#555555]">${esc(c.address)}</div>
          </div>
          <div class="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs font-bold text-black">
            <a href="mailto:${esc(c.email)}" class="hover:underline underline-offset-4">${esc(c.email)}</a>
            <a href="tel:+85261147916" class="hover:underline underline-offset-4">${esc(c.phone)}</a>
            <a href="${esc(c.instagramUrl)}" target="_blank" rel="noopener noreferrer" class="uppercase tracking-[0.06em] hover:underline underline-offset-4">${esc(c.instagram)} ↗</a>
          </div>
        </div>
      </footer>
    `;
  }

  /* ---------- Studio Swine Dynamic Random Pop-up Collage Homepage (sourced exclusively from _assets_ui -> ui-popups) ---------- */
  async function initHomePopups(data) {
    const stage = document.getElementById("popup-stage");
    if (!stage) return;

    const pool = (data.uiPopups || []).map((item) => ({
      slug: item.slug,
      title: item.title,
      src: item.src,
      width: item.width || 200,
      height: item.height || 130,
    }));

    if (!pool.length) return;

    // 5 safe coordinate zones (strictly bounded inside stage so 0 horizontal overflow on desktop & 390px mobile)
    const DESKTOP_ZONES = [
      { id: "center", style: () => ({ left: "50%", top: "50%", translate: "-50%, -50%" }) },
      { id: "top-left", style: () => ({ left: `${10 + Math.random() * 8}%`, top: `${12 + Math.random() * 8}%` }) },
      { id: "top-right", style: () => ({ right: `${10 + Math.random() * 8}%`, top: `${12 + Math.random() * 8}%` }) },
      { id: "bottom-left", style: () => ({ left: `${10 + Math.random() * 8}%`, bottom: `${12 + Math.random() * 8}%` }) },
      { id: "bottom-right", style: () => ({ right: `${10 + Math.random() * 8}%`, bottom: `${12 + Math.random() * 8}%` }) },
    ];

    const MOBILE_ZONES = [
      { id: "center", style: () => ({ left: "50%", top: "50%", translate: "-50%, -50%" }) },
      { id: "top-left", style: () => ({ left: "6%", top: "10%" }) },
      { id: "top-right", style: () => ({ right: "6%", top: "10%" }) },
      { id: "bottom-left", style: () => ({ left: "6%", bottom: "10%" }) },
      { id: "bottom-right", style: () => ({ right: "6%", bottom: "10%" }) },
    ];

    const activeCards = [];
    let poolCursor = 0;
    let lastZoneId = null;
    let isPaused = false;
    let timerId = null;
    let zCounter = 20;

    function pickNextItem() {
      const item = pool[poolCursor % pool.length];
      poolCursor += 1;
      if (poolCursor > 0 && poolCursor % pool.length === 0) {
        for (let i = pool.length - 1; i > 0; i--) {
          const j = Math.floor(Math.random() * (i + 1));
          [pool[i], pool[j]] = [pool[j], pool[i]];
        }
      }
      return item;
    }

    function spawnCard(forceCenter) {
      const isMobile = window.innerWidth < 640;
      const zones = isMobile ? MOBILE_ZONES : DESKTOP_ZONES;

      let zone;
      if (forceCenter) {
        zone = zones[0];
      } else {
        const candidates = zones.filter((z) => z.id !== lastZoneId);
        zone = candidates[Math.floor(Math.random() * candidates.length)];
      }
      lastZoneId = zone.id;

      const item = pickNextItem();
      const aspect = item.width / item.height;
      const isPortrait = aspect < 0.9;
      let cardPx;
      if (isMobile) {
        const cap = isPortrait ? 160 : 195;
        cardPx = Math.max(130, Math.min(cap, Math.round(item.width * 0.55)));
      } else {
        const cap = isPortrait ? 250 : 320;
        cardPx = Math.max(180, Math.min(cap, Math.round(item.width * 0.85)));
      }

      const pos = zone.style();
      const a = document.createElement("a");
      a.href = `work.html?slug=${encodeURIComponent(item.slug)}`;
      a.className = "popup-card";
      a.setAttribute("aria-label", item.title);
      a.style.width = `${cardPx}px`;
      a.style.maxWidth = isMobile ? "calc(100% - 24px)" : "320px";
      a.style.zIndex = String(++zCounter);
      if (pos.left) a.style.left = pos.left;
      if (pos.right) a.style.right = pos.right;
      if (pos.top) a.style.top = pos.top;
      if (pos.bottom) a.style.bottom = pos.bottom;
      if (pos.translate) a.style.transform = `translate(${pos.translate}) scale(0.95)`;

      a.innerHTML = `
        <img src="${esc(item.src)}" alt="${esc(item.title)}" width="${item.width}" height="${item.height}" />
        <div class="popup-card-label">
          <div class="text-[10px] font-black uppercase tracking-[0.12em] text-white leading-tight">${esc(item.title)}</div>
        </div>
      `;

      a.addEventListener("mouseenter", () => {
        isPaused = true;
      });
      a.addEventListener("mouseleave", () => {
        isPaused = false;
      });

      stage.appendChild(a);
      requestAnimationFrame(() => {
        a.classList.add("is-visible");
        if (pos.translate) a.style.transform = `translate(${pos.translate}) scale(1)`;
      });

      activeCards.push({ el: a, translate: pos.translate || "" });

      const maxVisible = 2;
      while (activeCards.length > maxVisible) {
        const oldest = activeCards.shift();
        if (oldest && oldest.el) {
          oldest.el.classList.remove("is-visible");
          oldest.el.classList.add("is-leaving");
          if (oldest.translate) oldest.el.style.transform = `translate(${oldest.translate}) scale(0.97)`;
          setTimeout(() => oldest.el.remove(), 480);
        }
      }
    }

    function scheduleNext() {
      const delay = 1850 + Math.floor(Math.random() * 550);
      timerId = setTimeout(() => {
        if (!isPaused && !document.hidden) {
          spawnCard(false);
        }
        scheduleNext();
      }, delay);
    }

    spawnCard(true);

    const reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!reduceMotion) {
      scheduleNext();
    }

    window.addEventListener("beforeunload", () => {
      if (timerId) clearTimeout(timerId);
    });
  }

  /* ---------- Curatorial Index Metadata Helpers ---------- */
  const CURATORIAL_VENUE_MAP = {
    "crafting-ecologies": "Ifö Center / SPARK Sweden",
    "illuminated-spirit": "AIR Shiroishi Zao, Japan",
    synchronisation: "Inter-Island Festival, Chi Ma Wan",
    "hz-lab": "PMQ deTour, Hong Kong",
    elder: "PMQ deTour, Hong Kong",
    "dancing-with-the-light": "PMQ deTour, Hong Kong",
    "shek-lei-stool": "Shek Lei Estate, Hong Kong",
    "wood-chip-terrazzo": "Shek Lei Estate, Hong Kong",
    tumbler: "Plastic Wood Studio (100% rPET)",
    whale: "Sculpture Camp HK, Hong Kong",
    "wood-sculpture-01": "DOJO Studio, Hong Kong",
    "ink-art": "Studio Research, Hong Kong",
  };

  function getWorkDiscipline(work) {
    if (work.category === "spatial") return "spatial";
    if (work.category === "sculpture" || work.primarySection === "sculpture") return "sculpture";
    return "objects";
  }

  /* ---------- WORK Page (Curatorial Grouped Index "→ Name @ Venue - Year" + Sticky Hover / Mobile Tap Preview) ---------- */
  async function initWorks(data) {
    const indexRoot = document.getElementById("works-curatorial-index");
    if (!indexRoot) return;

    const filterBar = document.getElementById("works-filter-bar");
    const previewRoot = document.getElementById("works-preview-pane");

    const allVisible = data.works.filter((w) => !w.hiddenInGrid);
    const bySlug = new Map(allVisible.map((w) => [w.slug, w]));

    const makeWorkEntry = (w) => ({
      id: `work-${w.slug}`,
      slug: w.slug,
      title: w.title,
      venue: CURATORIAL_VENUE_MAP[w.slug] || w.location || w.contextBadge || "Hong Kong",
      year: String(w.year || ""),
      coverImage: w.coverImage,
      materials: (w.materials || []).join(" · "),
      note:
        w.slug === "illuminated-spirit"
          ? "Series of 3 sculptures: Breath of the Waterfall · Liquid Soul · Radiant Bond"
          : w.contextBadge || w.location || "",
    });

    const residenciesEntries = [
      {
        id: "res-spark",
        slug: "crafting-ecologies",
        title: "SPARK Architectural Residency",
        venue: "Ifö Center & Malmö, Sweden",
        year: "2026",
      },
      {
        id: "res-shiroishi",
        slug: "illuminated-spirit",
        title: "AIR Shiroishi Zao Residency (ILLUMINATED SPIRIT)",
        venue: "Togatta, Miyagi, Japan",
        year: "2026",
      },
      {
        id: "comm-sheklei",
        slug: "wood-chip-terrazzo",
        title: "Shek Lei Estate Public Furniture Commission",
        venue: "Kwai Chung, Hong Kong",
        year: "2025",
      },
      {
        id: "comm-interisland",
        slug: "synchronisation",
        title: "Inter-Island Festival Land Art Commission",
        venue: "Chi Ma Wan, Hong Kong",
        year: "2023",
      },
    ]
      .map((item) => {
        const w = bySlug.get(item.slug);
        if (!w) return null;
        return {
          ...item,
          coverImage: w.coverImage,
          materials: (w.materials || []).join(" · "),
          note: w.contextBadge || w.location || "",
        };
      })
      .filter(Boolean);

    const GROUPS = [
      {
        key: "spatial",
        heading: "SPATIAL & INSTALLATIONS",
        items: allVisible
          .filter((w) => getWorkDiscipline(w) === "spatial")
          .sort((a, b) => Number(b.year) - Number(a.year))
          .map(makeWorkEntry),
      },
      {
        key: "sculpture",
        heading: "TIMBER & SCULPTURE",
        items: allVisible
          .filter((w) => getWorkDiscipline(w) === "sculpture")
          .sort((a, b) => Number(b.year) - Number(a.year))
          .map(makeWorkEntry),
      },
      {
        key: "objects",
        heading: "FURNITURE & OBJECTS",
        items: allVisible
          .filter((w) => getWorkDiscipline(w) === "objects")
          .sort((a, b) => Number(b.year) - Number(a.year))
          .map(makeWorkEntry),
      },
      {
        key: "residencies",
        heading: "RESIDENCIES / COMMISSIONS",
        items: residenciesEntries,
      },
    ];

    const FILTERS = [
      { key: "all", label: "ALL" },
      { key: "spatial", label: "SPATIAL" },
      { key: "sculpture", label: "SCULPTURE" },
      { key: "objects", label: "OBJECTS" },
      { key: "residencies", label: "RESIDENCIES / COMMISSIONS" },
    ];

    const params = new URLSearchParams(window.location.search);
    const rawFilter = (params.get("filter") || "all").toLowerCase();
    let activeFilter = FILTERS.some((f) => f.key === rawFilter) ? rawFilter : "all";
    let activePreviewId = null;
    let mobileOpenId = null;

    function updateDesktopPreview(entry) {
      if (!previewRoot || !entry) return;
      activePreviewId = entry.id;

      indexRoot.querySelectorAll(".curatorial-row").forEach((row) => {
        row.classList.toggle("is-active", row.getAttribute("data-entry-id") === entry.id);
      });

      previewRoot.innerHTML = `
        <a href="work.html?slug=${encodeURIComponent(entry.slug)}" class="block group space-y-3.5" aria-label="${esc(entry.title)}">
          <div class="curatorial-preview-frame">
            <img src="${esc(entry.coverImage)}" alt="${esc(entry.title)}" class="curatorial-preview-img group-hover:scale-[1.02] transition-transform duration-500" />
          </div>
          <div class="space-y-1">
            <div class="text-[13px] font-bold text-black leading-snug group-hover:underline underline-offset-4">${esc(entry.title)}</div>
            <div class="text-[12px] text-[#555555] leading-snug">${esc(entry.venue)} — ${esc(entry.year)}</div>
            ${entry.materials ? `<div class="text-[11px] text-[#777777] leading-snug">${esc(entry.materials)}</div>` : ""}
            ${entry.note ? `<div class="text-[11px] text-[#555555] pt-0.5 leading-snug">${esc(entry.note)}</div>` : ""}
            <div class="pt-1.5 text-[11px] font-bold uppercase tracking-[0.12em] text-black">VIEW PROJECT →</div>
          </div>
        </a>
      `;
    }

    function renderIndex() {
      const activeGroups =
        activeFilter === "all" ? GROUPS : GROUPS.filter((g) => g.key === activeFilter);
      const entryMap = new Map();
      activeGroups.forEach((g) => g.items.forEach((item) => entryMap.set(item.id, item)));

      indexRoot.innerHTML = activeGroups
        .map(
          (g) => `
          <section aria-label="${esc(g.heading)}" class="space-y-0">
            <h2 class="curatorial-section-heading">${esc(g.heading)}</h2>
            <ul class="list-none m-0 p-0 space-y-1">
              ${g.items
                .map(
                  (item) => `
                  <li class="m-0 p-0">
                    <div class="curatorial-row" data-entry-id="${esc(item.id)}">
                      <a href="work.html?slug=${encodeURIComponent(item.slug)}" data-preview-id="${esc(item.id)}" class="curatorial-link">
                        <span class="curatorial-arrow" aria-hidden="true">→</span>
                        <span class="min-w-0 break-words">${esc(item.title)} <span class="text-[#555555]">@ ${esc(item.venue)} - ${esc(item.year)}</span></span>
                      </a>
                      <button type="button" data-mobile-preview="${esc(item.id)}" aria-expanded="${mobileOpenId === item.id ? "true" : "false"}"
                        class="lg:hidden shrink-0 text-[11px] font-bold uppercase tracking-[0.08em] text-[#666666] hover:text-black px-1.5 py-0.5">
                        ${mobileOpenId === item.id ? "CLOSE" : "PREVIEW"}
                      </button>
                    </div>
                    <div data-mobile-panel="${esc(item.id)}" class="${mobileOpenId === item.id ? "block" : "hidden"} lg:hidden pt-2 pb-4 pl-5">
                      <a href="work.html?slug=${encodeURIComponent(item.slug)}" class="block space-y-2">
                        <div class="curatorial-preview-frame max-w-[320px]">
                          <img src="${esc(item.coverImage)}" alt="${esc(item.title)}" loading="lazy" class="curatorial-preview-img" />
                        </div>
                        <div class="text-xs text-[#555555]">${esc(item.materials || item.note)}</div>
                        <div class="text-[11px] font-bold uppercase tracking-[0.1em] text-black">OPEN PROJECT →</div>
                      </a>
                    </div>
                  </li>
                `
                )
                .join("")}
            </ul>
          </section>
        `
        )
        .join("");

      if (filterBar) {
        filterBar.innerHTML = FILTERS.map((f, i) => {
          const isActive = f.key === activeFilter;
          const href = f.key === "all" ? "works.html" : `works.html?filter=${f.key}`;
          const sep = i > 0 ? `<span class="text-[#cccccc] select-none" aria-hidden="true">/</span>` : "";
          return `${sep}<a href="${href}" data-filter="${f.key}" class="text-[11px] font-black uppercase tracking-[0.12em] transition-colors ${
            isActive
              ? "text-black underline underline-offset-[5px] decoration-2"
              : "text-[#777777] hover:text-black"
          }">${f.label}</a>`;
        }).join("");

        filterBar.querySelectorAll("a[data-filter]").forEach((link) => {
          link.addEventListener("click", (e) => {
            e.preventDefault();
            const next = link.getAttribute("data-filter") || "all";
            activeFilter = next;
            mobileOpenId = null;
            const nextUrl = next === "all" ? "works.html" : `works.html?filter=${next}`;
            window.history.replaceState(null, "", nextUrl);
            renderIndex();
          });
        });
      }

      indexRoot.querySelectorAll("a[data-preview-id]").forEach((a) => {
        const id = a.getAttribute("data-preview-id");
        const entry = entryMap.get(id);
        if (!entry) return;
        a.addEventListener("mouseenter", () => updateDesktopPreview(entry));
        a.addEventListener("focus", () => updateDesktopPreview(entry));
      });

      indexRoot.querySelectorAll("button[data-mobile-preview]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const id = btn.getAttribute("data-mobile-preview");
          mobileOpenId = mobileOpenId === id ? null : id;
          renderIndex();
        });
      });

      const defaultEntry =
        (activePreviewId && entryMap.get(activePreviewId)) ||
        (activeGroups[0] && activeGroups[0].items[0]);
      if (defaultEntry) {
        updateDesktopPreview(defaultEntry);
      }
    }

    renderIndex();
  }

  /* ---------- ABOUT Page (Naveed Farro Rhythm: Bio + Double-Line Index Left, Grouped "→" Curatorial CV Right) ---------- */
  async function initAbout(data) {
    const cvRoot = document.getElementById("about-curatorial-cv");
    if (!cvRoot) return;

    const items = data.studio.exhibitionsAndAwards || [];
    const residencies = [];
    const awards = [];
    const exhibitions = [];

    items.forEach((ev) => {
      const t = (ev.title || "").toLowerCase();
      if (t.includes("residency") || t.includes("air ")) {
        residencies.push(ev);
      } else if (
        t.includes("award") ||
        t.includes("prize") ||
        t.includes("medal") ||
        t.includes("merit")
      ) {
        awards.push(ev);
      } else {
        exhibitions.push(ev);
      }
    });

    const groups = [
      { heading: "RESIDENCIES", rows: residencies },
      { heading: "AWARDS", rows: awards },
      { heading: "EXHIBITIONS", rows: exhibitions },
    ].filter((g) => g.rows.length > 0);

    cvRoot.innerHTML = groups
      .map(
        (g) => `
        <section aria-label="${esc(g.heading)}" class="space-y-0">
          <h2 class="curatorial-section-heading">${esc(g.heading)}</h2>
          <ul class="list-none m-0 p-0 space-y-1">
            ${g.rows
              .map((ev) => {
                const label = `${esc(ev.title)} <span class="text-[#555555]">@ ${esc(ev.location)} - ${esc(ev.year)}</span>`;
                if (ev.workSlug) {
                  return `
                    <li class="m-0 p-0">
                      <a href="work.html?slug=${encodeURIComponent(ev.workSlug)}" class="curatorial-link">
                        <span class="curatorial-arrow" aria-hidden="true">→</span>
                        <span class="min-w-0 break-words">${label}</span>
                      </a>
                    </li>
                  `;
                }
                return `
                  <li class="m-0 p-0">
                    <div class="curatorial-link">
                      <span class="curatorial-arrow" aria-hidden="true">→</span>
                      <span class="min-w-0 break-words">${label}</span>
                    </div>
                  </li>
                `;
              })
              .join("")}
          </ul>
        </section>
      `
      )
      .join("");
  }

  /* ---------- Joris Laarman Work Detail Page (White Archival Top Full-Bleed Carousel + Bottom Left-Media / Right-Text) ---------- */
  async function initWorkDetail(data) {
    const container = document.getElementById("work-detail-root");
    if (!container) return;

    const params = new URLSearchParams(window.location.search);
    const slug = params.get("slug") || data.works[0]?.slug;
    const idx = data.works.findIndex((w) => w.slug === slug);
    const work = idx >= 0 ? data.works[idx] : null;

    if (!work) {
      container.innerHTML = `
        <div class="max-w-3xl mx-auto px-5 py-24 text-center space-y-5">
          <div class="text-xs font-extrabold uppercase tracking-[0.14em] text-[#666666]">404 · WORK NOT FOUND</div>
          <h1 class="text-2xl font-black uppercase tracking-[0.06em] text-black">PROJECT ENTRY NOT FOUND</h1>
          <a href="works.html" class="inline-block text-xs font-black uppercase tracking-[0.12em] px-6 py-3 bg-black text-white">BACK TO WORK</a>
        </div>
      `;
      return;
    }

    document.title = `${work.title} — DOJO Studio · Paul Chung`;
    const st = STATUS_META[work.status] || { label: work.status, cls: "status-completed" };
    const ytId = extractYouTubeId(work.youtubeUrl);

    const navPool = work.hiddenInGrid && work.series
      ? data.works.filter((w) => w.series === work.series)
      : data.works.filter((w) => !w.hiddenInGrid);
    const navIdx = Math.max(0, navPool.findIndex((w) => w.slug === work.slug));
    const prevWork = navIdx > 0 ? navPool[navIdx - 1] : navPool[navPool.length - 1];
    const nextWork = navIdx < navPool.length - 1 ? navPool[navIdx + 1] : navPool[0];

    const galleryItems =
      work.gallery && work.gallery.length
        ? work.gallery
        : [{ src: work.coverImage, caption: work.title }];

    const hasMulti = galleryItems.length > 1;

    // Layer 2 Left Column: YouTube 16:9 if available, otherwise large uncropped representative plate
    const leftMediaHtml = ytId
      ? `
        <div class="space-y-3">
          <div class="aspect-video w-full bg-black border border-[#e5e5e5]">
            <iframe class="w-full h-full" src="https://www.youtube-nocookie.com/embed/${esc(ytId)}"
              title="${esc(work.title)} — Video Documentation"
              frameborder="0"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowfullscreen loading="lazy"></iframe>
          </div>
          <div class="flex items-center justify-between text-[11px] font-bold uppercase tracking-[0.08em] text-[#666666]">
            <span>FILM DOCUMENTATION</span>
            <a href="${esc(work.youtubeUrl)}" target="_blank" rel="noopener noreferrer" class="text-black hover:underline underline-offset-4">OPEN ON YOUTUBE ↗</a>
          </div>
        </div>
      `
      : `
        <div class="space-y-3">
          <div id="feature-plate-trigger" role="button" tabindex="0" aria-label="Enlarge representative image"
            class="w-full bg-[#f5f5f5] border border-[#e5e5e5] p-4 sm:p-6 flex items-center justify-center cursor-zoom-in hover:border-black transition-colors">
            <img src="${esc(work.coverImage)}" alt="${esc(work.title)}" class="max-w-full max-h-[64vh] w-auto h-auto object-contain block" />
          </div>
          <div class="text-[11px] font-bold uppercase tracking-[0.08em] text-[#666666]">REPRESENTATIVE PLATE · CLICK TO ENLARGE</div>
        </div>
      `;

    // Restrained bottom metadata rows in Right Column
    const wm = work.woodMeta || {};
    const woodEntries = [];
    if (wm.species) woodEntries.push(`Species: ${wm.species}`);
    if (wm.origin) woodEntries.push(`Origin: ${wm.origin}`);
    if (wm.joinery) woodEntries.push(`Craft / Joinery: ${wm.joinery}`);
    if (wm.sustainability) woodEntries.push(`Circularity: ${wm.sustainability}`);

    const specsEntries = Object.entries(work.specs || {})
      .map(
        ([k, v]) => `
        <div class="py-2.5 border-b border-[#e5e5e5] grid grid-cols-12 gap-3 text-xs">
          <dt class="col-span-4 font-extrabold uppercase tracking-[0.08em] text-[#666666]">${esc(k.replace(/([A-Z])/g, " $1"))}</dt>
          <dd class="col-span-8 text-black font-medium">${esc(v)}</dd>
        </div>
      `
      )
      .join("");

    const nfc = work.notesForCalls || {};
    const callsHtml = nfc.curatorialFit
      ? `
        <details class="pt-2">
          <summary class="cursor-pointer text-[11px] font-black uppercase tracking-[0.12em] text-[#555555] hover:text-black">
            CURATORIAL &amp; OPEN CALL NOTES +
          </summary>
          <div class="mt-3 pt-3 border-t border-[#e5e5e5] space-y-2 text-xs text-[#555555] leading-relaxed">
            <p><strong class="font-bold text-black">Context Fit:</strong> ${esc(nfc.curatorialFit)}</p>
            ${nfc.touringAdaptability ? `<p><strong class="font-bold text-black">Adaptability:</strong> ${esc(nfc.touringAdaptability)}</p>` : ""}
          </div>
        </details>
      `
      : "";

    // Series parent & sibling links (e.g., ILLUMINATED SPIRIT 3-work series)
    const seriesParent = work.series ? data.works.find((w) => w.slug === work.series) : null;
    const seriesSiblings = work.series
      ? data.works.filter((w) => w.series === work.series && w.slug !== work.slug)
      : [];
    const seriesRowHtml = work.series
      ? `
        <div class="py-2.5 border-b border-[#e5e5e5] grid grid-cols-12 gap-3 text-xs">
          <dt class="col-span-4 font-extrabold uppercase tracking-[0.08em] text-[#666666]">SERIES</dt>
          <dd class="col-span-8 text-black font-semibold space-y-1.5">
            <div>${
              seriesParent
                ? `<a href="work.html?slug=${encodeURIComponent(seriesParent.slug)}" class="uppercase underline underline-offset-4 decoration-black/35 hover:decoration-black">${esc(seriesParent.title)} ↑</a>`
                : `<span class="uppercase">${esc(work.series.replace(/-/g, " "))}</span>`
            }</div>
            ${
              seriesSiblings.length
                ? `<div class="flex flex-wrap gap-2 pt-0.5">${seriesSiblings
                    .map(
                      (s) =>
                        `<a href="work.html?slug=${encodeURIComponent(s.slug)}" class="text-[10px] font-bold uppercase tracking-[0.08em] px-2 py-0.5 border border-[#cccccc] text-black hover:border-black hover:bg-black hover:text-white transition-colors">${esc(s.title)} ↗</a>`
                    )
                    .join("")}</div>`
                : ""
            }
          </dd>
        </div>
      `
      : "";

    // 3-Column Sub-Works Selector (for series hubs like ILLUMINATED SPIRIT)
    const childWorkObjs = (work.childWorks || [])
      .map((cSlug) => data.works.find((w) => w.slug === cSlug))
      .filter(Boolean);
    const childWorksHtml = childWorkObjs.length
      ? `
        <section aria-label="Works in Series" class="max-w-6xl mx-auto px-5 sm:px-8 pb-14">
          <div class="border-t border-[#e5e5e5] pt-10 space-y-6">
            <div class="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
              <h2 class="text-sm sm:text-base font-black uppercase tracking-[0.14em] text-black">WORKS IN THIS SERIES (${childWorkObjs.length})</h2>
              <span class="text-[11px] font-bold uppercase tracking-[0.08em] text-[#666666]">SELECT ANY SCULPTURE FOR FULL DOCUMENTATION</span>
            </div>
            <div class="grid grid-cols-1 sm:grid-cols-3 gap-5 sm:gap-6">
              ${childWorkObjs
                .map(
                  (cw, ci) => `
                  <a href="work.html?slug=${encodeURIComponent(cw.slug)}" class="group block space-y-3" aria-label="${esc(cw.title)}">
                    <div class="work-tile">
                      <img src="${esc(cw.coverImage)}" alt="${esc(cw.title)}" loading="lazy" class="work-tile-img" />
                    </div>
                    <div class="space-y-1">
                      <div class="text-[10px] font-bold uppercase tracking-[0.14em] text-[#666666]">0${ci + 1} · ${esc(cw.contextBadge || cw.year)}</div>
                      <h3 class="text-sm font-black uppercase tracking-[0.08em] text-black group-hover:underline underline-offset-4 leading-snug">${esc(cw.title)}</h3>
                      ${cw.specs && cw.specs.dimensions ? `<div class="text-[11px] font-medium text-[#666666]">${esc(cw.specs.dimensions)}</div>` : ""}
                    </div>
                  </a>
                `
                )
                .join("")}
            </div>
          </div>
        </section>
      `
      : "";

    // Optional Six Micro-Habitats restrained index (crafting-ecologies)
    const habitatsHtml =
      work.microHabitats && work.microHabitats.length
        ? `
        <section aria-label="Six Micro-Habitats" class="max-w-6xl mx-auto px-5 sm:px-8 pb-12">
          <div class="border-t border-[#e5e5e5] pt-10 space-y-6">
            <div class="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
              <h2 class="text-sm sm:text-base font-black uppercase tracking-[0.14em] text-black">SIX MICRO-HABITATS</h2>
              <span class="text-[11px] font-bold uppercase tracking-[0.08em] text-[#666666]">CLICK ANY CLUSTER TO JUMP TO CAROUSEL SLIDE</span>
            </div>
            <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 border-t border-l border-[#e5e5e5]">
              ${work.microHabitats
                .map(
                  (h) => `
                  <button type="button" data-jump-slide="${h.slideIndex}"
                    class="text-left p-5 border-r border-b border-[#e5e5e5] bg-white hover:bg-[#fafafa] transition-colors space-y-2">
                    <div class="flex items-baseline justify-between gap-2">
                      <span class="text-xs font-black uppercase tracking-[0.1em] text-black">${esc(h.code)} · ${esc(h.name)}</span>
                      <span class="text-[10px] font-bold uppercase text-[#666666]">SLIDE ${esc(h.code)} ↗</span>
                    </div>
                    <div class="text-xs text-[#222222]"><strong class="text-[#666666] uppercase text-[10px] tracking-[0.08em]">Location:</strong> ${esc(h.location)}</div>
                    <div class="text-xs text-[#555555] leading-relaxed"><strong class="text-[#666666] uppercase text-[10px] tracking-[0.08em]">Materials:</strong> ${esc(h.materials)}</div>
                  </button>
                `
                )
                .join("")}
            </div>
          </div>
        </section>
      `
        : "";

    // Optional Material Schedule restrained monochrome hairline block (collage image + 3 structured groups)
    const ms = work.materialSchedule;
    const sampleById = {};
    if (ms && ms.materialTest && ms.materialTest.samples) {
      ms.materialTest.samples.forEach((s) => {
        sampleById[s.sample] = s;
      });
    }
    const matrixHtml = ms
      ? `
        <section aria-label="Material Schedule" class="max-w-6xl mx-auto px-5 sm:px-8 pb-14">
          <div class="border-t border-[#e5e5e5] pt-10 space-y-10">
            <div class="space-y-1.5">
              <h2 class="text-sm sm:text-base font-black uppercase tracking-[0.14em] text-black">MATERIAL SCHEDULE</h2>
              <p class="text-xs text-[#555555] max-w-3xl leading-relaxed">${esc(ms.note || "")}</p>
            </div>

            <!-- Material Schedule Collage Plate (Click to Enlarge) -->
            ${
              ms.image
                ? `
              <div class="space-y-2.5">
                <div id="material-schedule-trigger" role="button" tabindex="0" aria-label="Enlarge Material Schedule collage"
                  class="w-full bg-[#f5f5f5] border border-[#e5e5e5] p-3 sm:p-6 flex items-center justify-center cursor-zoom-in hover:border-black transition-colors">
                  <img src="${esc(ms.image)}" alt="Material Schedule — Organic Waste, Waste Location, and Material Test 1-17" loading="lazy"
                    class="max-w-full max-h-[82vh] w-auto h-auto object-contain block" />
                </div>
                <div class="flex items-center justify-between text-[10px] font-bold uppercase tracking-[0.08em] text-[#666666]">
                  <span>ORGANIC WASTE · WASTE LOCATION · MATERIAL TEST (1–17)</span>
                  <span>CLICK PLATE TO ENLARGE ↗</span>
                </div>
              </div>`
                : ""
            }

            <!-- Group 1: Organic Waste (8) -->
            <div class="space-y-3">
              <div class="flex items-baseline justify-between gap-2">
                <h3 class="text-xs font-black uppercase tracking-[0.12em] text-black">01 · ORGANIC WASTE</h3>
                <span class="text-[11px] font-bold text-[#666666]">${(ms.organicWaste || []).length} ITEMS</span>
              </div>
              <div class="grid grid-cols-2 sm:grid-cols-4 border-t border-l border-[#e5e5e5]">
                ${(ms.organicWaste || [])
                  .map(
                    (o) => `
                    <div class="p-3.5 sm:p-4 border-r border-b border-[#e5e5e5] space-y-1 bg-white">
                      <div class="text-[10px] font-black tracking-[0.1em] text-[#666666]">${esc(o.code)}</div>
                      <div class="text-xs font-black uppercase tracking-[0.05em] text-black">${esc(o.name)}</div>
                      <div class="text-[11px] text-[#555555] leading-snug">${esc(o.note)}</div>
                    </div>
                  `
                  )
                  .join("")}
              </div>
            </div>

            <!-- Group 2: Waste Location (5) -->
            <div class="space-y-3">
              <div class="flex items-baseline justify-between gap-2">
                <h3 class="text-xs font-black uppercase tracking-[0.12em] text-black">02 · WASTE LOCATION</h3>
                <span class="text-[11px] font-bold text-[#666666]">${(ms.wasteLocation || []).length} SITES</span>
              </div>
              <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 border-t border-l border-[#e5e5e5]">
                ${(ms.wasteLocation || [])
                  .map(
                    (loc) => `
                    <div class="p-3.5 sm:p-4 border-r border-b border-[#e5e5e5] space-y-1 bg-white">
                      <div class="text-[10px] font-black tracking-[0.1em] text-[#666666]">${esc(loc.code)}</div>
                      <div class="text-xs font-black uppercase tracking-[0.05em] text-black">${esc(loc.name)}</div>
                      <div class="text-[11px] text-[#555555] leading-snug">${esc(loc.note)}</div>
                    </div>
                  `
                  )
                  .join("")}
              </div>
            </div>

            <!-- Group 3: Material Test (5x3 Matrix matching print layout + full 1-17 notes) -->
            <div class="space-y-4">
              <div class="flex items-baseline justify-between gap-2 flex-wrap">
                <h3 class="text-xs font-black uppercase tracking-[0.12em] text-black">03 · MATERIAL TEST (SAMPLES 1–17)</h3>
                <span class="text-[11px] font-bold text-[#666666]">MATRIX ORDER: 9,14,10,6,1 / 13,15,11,7,3 / 17,16,12,8,2</span>
              </div>

              <div class="grid grid-cols-3 sm:grid-cols-5 border-t border-l border-[#e5e5e5]">
                ${(ms.materialTest?.matrixOrder || [])
                  .flat()
                  .map((num) => {
                    const s = sampleById[num] || { sample: num, family: "", note: "" };
                    return `
                      <div class="p-3 border-r border-b border-[#e5e5e5] space-y-1 bg-white">
                        <div class="text-xs font-black text-black">#${String(num).padStart(2, "0")}</div>
                        <div class="text-[10px] font-bold uppercase tracking-[0.05em] text-[#666666]">${esc(s.family)}</div>
                        <div class="text-[11px] text-[#444444] leading-snug">${esc(s.note)}</div>
                      </div>
                    `;
                  })
                  .join("")}
              </div>

              <div class="text-[11px] text-[#666666] space-y-1 pt-1">
                ${(ms.materialTest?.samples || [])
                  .filter((s) => s.matrixCell === "Archive")
                  .map((s) => `<div><strong class="text-black font-bold">#${String(s.sample).padStart(2, "0")}</strong> (${esc(s.family)}) — ${esc(s.note)}</div>`)
                  .join("")}
              </div>
            </div>
          </div>
        </section>
      `
      : "";

    const seqHtml =
      work.sequenceFrames && work.sequenceFrames.length
        ? `
        <section class="max-w-6xl mx-auto px-5 sm:px-8 pb-10">
          <details class="border-t border-[#e5e5e5] pt-5 group">
            <summary class="cursor-pointer list-none flex items-center justify-between text-xs font-black uppercase tracking-[0.12em] text-black">
              <span>PNEUMATIC MOTION SEQUENCE STUDY (${work.sequenceFrames.length} FRAMES)</span>
              <span class="group-open:rotate-45 transition-transform text-base">+</span>
            </summary>
            <div class="mt-4 grid grid-cols-3 sm:grid-cols-5 md:grid-cols-6 gap-2 bg-black p-3 border border-[#e5e5e5]">
              ${work.sequenceFrames
                .map(
                  (src, i) =>
                    `<div class="bg-black flex items-center justify-center p-1"><img src="${esc(src)}" alt="Motion frame ${i + 1}" loading="lazy" class="w-full h-auto object-contain" /></div>`
                )
                .join("")}
            </div>
          </details>
        </section>
      `
        : "";

    const dotsHtml = hasMulti
      ? galleryItems
          .map(
            (_, i) =>
              `<button type="button" class="carousel-dot ${i === 0 ? "is-active" : ""}" data-slide-to="${i}" aria-label="Slide ${i + 1}"></button>`
          )
          .join("")
      : "";

    container.innerHTML = `
      <!-- LAYER 1: Joris Laarman Full-Bleed Top Gallery Carousel -->
      <section aria-label="Gallery Carousel" class="w-full bg-[#f5f5f5]">
        <div id="carousel-stage" class="carousel-stage px-12 sm:px-20 py-6 sm:py-10">
          <img id="carousel-active-img" class="carousel-img" src="${esc(galleryItems[0].src)}" alt="${esc(galleryItems[0].caption || work.title)}" />

          ${
            hasMulti
              ? `
            <button id="carousel-prev" type="button" class="carousel-btn left-3 sm:left-6" aria-label="Previous image">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><polyline points="15 18 9 12 15 6"></polyline></svg>
            </button>
            <button id="carousel-next" type="button" class="carousel-btn right-3 sm:right-6" aria-label="Next image">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><polyline points="9 18 15 12 9 6"></polyline></svg>
            </button>
          `
              : ""
          }
        </div>

        <!-- Subtle Carousel Info Bar (Counter · Caption · Related Link · Dots) -->
        <div class="border-b border-[#e5e5e5] bg-white">
          <div class="max-w-[1440px] mx-auto px-5 sm:px-8 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
            <div class="flex flex-wrap items-baseline gap-x-3 gap-y-1 text-xs">
              <span id="carousel-counter" class="font-black tracking-[0.12em] text-black shrink-0">01 / ${String(galleryItems.length).padStart(2, "0")}</span>
              <span id="carousel-section" class="font-extrabold uppercase tracking-[0.08em] text-[#555555]"></span>
              <span id="carousel-caption" class="text-[#333333]"></span>
              <span id="carousel-related"></span>
            </div>
            ${hasMulti ? `<div id="carousel-dots" class="flex items-center gap-2 shrink-0">${dotsHtml}</div>` : ""}
          </div>
        </div>
      </section>

      <!-- LAYER 2: Two-Column Detail (Left: 16:9 YouTube or Representative Plate · Right: Bold Title, Year, Narrative & Metadata) -->
      <section class="max-w-6xl mx-auto px-5 sm:px-8 py-12 sm:py-16 bg-white">
        <div class="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
          <!-- Left Column -->
          <div class="lg:col-span-6">
            ${leftMediaHtml}
          </div>

          <!-- Right Column -->
          <div class="lg:col-span-6 space-y-7">
            <header class="space-y-3">
              <div class="flex flex-wrap items-center gap-2.5">
                <span class="text-xs font-black tracking-[0.12em] text-black">${esc(work.year)}</span>
                <span class="text-[10px] font-extrabold px-2 py-0.5 uppercase tracking-[0.08em] ${st.cls}">${esc(st.label)}</span>
              </div>
              <h1 class="text-3xl sm:text-4xl lg:text-[42px] font-black uppercase tracking-[0.03em] leading-[1.06] text-black">
                ${esc(work.title)}
              </h1>
              <p class="text-sm sm:text-base font-bold text-[#555555]">${esc(work.subtitle)}</p>
            </header>

            <div class="space-y-4 text-[15px] leading-[1.85] text-[#1a1a1a]">
              ${(work.description || []).map((p) => `<p>${esc(p)}</p>`).join("")}
            </div>

            <!-- Restrained Metadata Footer inside Right Column -->
            <dl class="pt-4 border-t border-[#e5e5e5]">
              <div class="py-2.5 border-b border-[#e5e5e5] grid grid-cols-12 gap-3 text-xs">
                <dt class="col-span-4 font-extrabold uppercase tracking-[0.08em] text-[#666666]">LOCATION</dt>
                <dd class="col-span-8 text-black font-medium">${esc(work.location)}</dd>
              </div>
              <div class="py-2.5 border-b border-[#e5e5e5] grid grid-cols-12 gap-3 text-xs">
                <dt class="col-span-4 font-extrabold uppercase tracking-[0.08em] text-[#666666]">MATERIALS</dt>
                <dd class="col-span-8 text-black font-medium">${esc((work.materials || []).join(" · "))}</dd>
              </div>
              ${seriesRowHtml}
              ${
                work.contextBadge
                  ? `
                <div class="py-2.5 border-b border-[#e5e5e5] grid grid-cols-12 gap-3 text-xs">
                  <dt class="col-span-4 font-extrabold uppercase tracking-[0.08em] text-[#666666]">RESIDENCY / CONTEXT</dt>
                  <dd class="col-span-8 text-black font-semibold">${esc(work.contextBadge)}</dd>
                </div>`
                  : ""
              }
              ${
                work.awards && work.awards.length
                  ? `
                <div class="py-2.5 border-b border-[#e5e5e5] grid grid-cols-12 gap-3 text-xs">
                  <dt class="col-span-4 font-extrabold uppercase tracking-[0.08em] text-[#666666]">AWARDS</dt>
                  <dd class="col-span-8 text-black font-medium space-y-1">${work.awards.map((a) => `<div>${esc(a)}</div>`).join("")}</dd>
                </div>`
                  : ""
              }
              ${specsEntries}
              ${
                woodEntries.length
                  ? `
                <div class="py-2.5 border-b border-[#e5e5e5] grid grid-cols-12 gap-3 text-xs">
                  <dt class="col-span-4 font-extrabold uppercase tracking-[0.08em] text-[#666666]">WOODCRAFT / META</dt>
                  <dd class="col-span-8 text-[#333333] font-medium space-y-1">${woodEntries.map((line) => `<div>${esc(line)}</div>`).join("")}</dd>
                </div>`
                  : ""
              }
            </dl>

            ${callsHtml}
          </div>
        </div>
      </section>

      ${childWorksHtml}

      ${habitatsHtml}

      ${matrixHtml}

      ${seqHtml}

      <!-- Prev / Next Work Strip -->
      <nav aria-label="Project Navigation" class="max-w-6xl mx-auto px-5 sm:px-8 pb-16 pt-4 border-t border-[#e5e5e5] grid grid-cols-1 sm:grid-cols-2 gap-4">
        <a href="work.html?slug=${encodeURIComponent(prevWork.slug)}" class="p-5 border border-[#e5e5e5] hover:border-black transition-colors">
          <div class="text-[11px] font-bold uppercase tracking-[0.1em] text-[#666666]">← PREVIOUS WORK</div>
          <div class="text-base font-black uppercase tracking-[0.06em] mt-1 text-black">${esc(prevWork.title)}</div>
        </a>
        <a href="work.html?slug=${encodeURIComponent(nextWork.slug)}" class="p-5 border border-[#e5e5e5] hover:border-black transition-colors sm:text-right">
          <div class="text-[11px] font-bold uppercase tracking-[0.1em] text-[#666666]">NEXT WORK →</div>
          <div class="text-base font-black uppercase tracking-[0.06em] mt-1 text-black">${esc(nextWork.title)}</div>
        </a>
      </nav>

      <!-- Fullscreen Lightbox Modal -->
      <div id="lightbox" class="lightbox-backdrop" role="dialog" aria-modal="true" aria-label="Image Lightbox">
        <div class="flex items-center justify-between text-white text-xs font-bold uppercase tracking-[0.1em]">
          <span id="lb-counter"></span>
          <button id="lb-close" type="button" class="px-3 py-1 border border-white/40 hover:bg-white/10">CLOSE (ESC)</button>
        </div>
        <img id="lb-img" class="lightbox-img" src="" alt="" />
        <div class="flex items-center justify-between gap-4 text-white">
          <button id="lb-prev" type="button" class="text-xs font-bold uppercase tracking-[0.1em] px-3 py-1.5 border border-white/40 hover:bg-white/10 shrink-0">← PREV</button>
          <p id="lb-caption" class="text-xs sm:text-sm text-center text-white/85 line-clamp-2"></p>
          <button id="lb-next" type="button" class="text-xs font-bold uppercase tracking-[0.1em] px-3 py-1.5 border border-white/40 hover:bg-white/10 shrink-0">NEXT →</button>
        </div>
      </div>
    `;

    // Carousel + Lightbox State Controller
    let currentSlide = 0;
    const cImg = document.getElementById("carousel-active-img");
    const cCounter = document.getElementById("carousel-counter");
    const cSection = document.getElementById("carousel-section");
    const cCaption = document.getElementById("carousel-caption");
    const cRelated = document.getElementById("carousel-related");
    const cDots = container.querySelectorAll("[data-slide-to]");

    function renderSlide(index) {
      currentSlide = (index + galleryItems.length) % galleryItems.length;
      const item = galleryItems[currentSlide];
      if (cImg) {
        cImg.src = item.src;
        cImg.alt = item.caption || work.title;
      }
      if (cCounter) {
        cCounter.textContent = `${String(currentSlide + 1).padStart(2, "0")} / ${String(galleryItems.length).padStart(2, "0")}`;
      }
      if (cSection) {
        cSection.textContent = item.section ? `${item.section} ·` : "";
      }
      if (cCaption) {
        cCaption.textContent = item.caption || "";
      }
      if (cRelated) {
        cRelated.innerHTML = (item.related || [])
          .map(
            (rSlug) =>
              `<a href="work.html?slug=${encodeURIComponent(rSlug)}" class="inline-block text-[10px] font-black uppercase tracking-[0.08em] px-2 py-0.5 border border-black text-black hover:bg-black hover:text-white transition-colors">RELATED: ${esc(rSlug)} ↗</a>`
          )
          .join(" ");
      }
      cDots.forEach((dot, di) => dot.classList.toggle("is-active", di === currentSlide));
    }

    renderSlide(0);

    document.getElementById("carousel-prev")?.addEventListener("click", () => renderSlide(currentSlide - 1));
    document.getElementById("carousel-next")?.addEventListener("click", () => renderSlide(currentSlide + 1));
    cDots.forEach((dot) =>
      dot.addEventListener("click", () => renderSlide(Number(dot.dataset.slideTo)))
    );
    container.querySelectorAll("[data-jump-slide]").forEach((btn) =>
      btn.addEventListener("click", () => {
        renderSlide(Number(btn.dataset.jumpSlide));
        window.scrollTo({ top: 0, behavior: "smooth" });
      })
    );

    const stageEl = document.getElementById("carousel-stage");
    let touchStartX = null;
    stageEl?.addEventListener("touchstart", (e) => {
      touchStartX = e.changedTouches[0]?.clientX ?? null;
    }, { passive: true });
    stageEl?.addEventListener("touchend", (e) => {
      if (touchStartX === null || !hasMulti) return;
      const dx = (e.changedTouches[0]?.clientX ?? touchStartX) - touchStartX;
      if (Math.abs(dx) > 40) {
        renderSlide(dx < 0 ? currentSlide + 1 : currentSlide - 1);
      }
      touchStartX = null;
    }, { passive: true });

    const lb = document.getElementById("lightbox");
    const lbImg = document.getElementById("lb-img");
    const lbCap = document.getElementById("lb-caption");
    const lbCount = document.getElementById("lb-counter");
    let lbIdx = 0;

    function openLb(i) {
      lbIdx = (i + galleryItems.length) % galleryItems.length;
      const item = galleryItems[lbIdx];
      lbImg.src = item.src;
      lbImg.alt = item.caption || work.title;
      lbCap.textContent = item.caption || "";
      lbCount.textContent = `${lbIdx + 1} / ${galleryItems.length}`;
      lb.classList.add("is-open");
      document.body.style.overflow = "hidden";
    }

    function closeLb() {
      lb.classList.remove("is-open");
      document.body.style.overflow = "";
    }

    cImg?.addEventListener("click", () => openLb(currentSlide));
    document.getElementById("feature-plate-trigger")?.addEventListener("click", () => openLb(0));
    document.getElementById("material-schedule-trigger")?.addEventListener("click", () => {
      if (!ms || !ms.image) return;
      lbImg.src = ms.image;
      lbImg.alt = ms.title || "Material Schedule";
      lbCap.textContent = "MATERIAL SCHEDULE — Organic Waste (8), Waste Location (5), and Material Test Matrix (1–17).";
      lbCount.textContent = "MATERIAL SCHEDULE";
      lb.classList.add("is-open");
      document.body.style.overflow = "hidden";
    });
    document.getElementById("lb-close")?.addEventListener("click", closeLb);
    document.getElementById("lb-prev")?.addEventListener("click", () => openLb(lbIdx - 1));
    document.getElementById("lb-next")?.addEventListener("click", () => openLb(lbIdx + 1));
    lb?.addEventListener("click", (e) => {
      if (e.target === lb) closeLb();
    });

    document.addEventListener("keydown", (e) => {
      if (lb?.classList.contains("is-open")) {
        if (e.key === "Escape") closeLb();
        if (e.key === "ArrowLeft") openLb(lbIdx - 1);
        if (e.key === "ArrowRight") openLb(lbIdx + 1);
      } else if (hasMulti) {
        if (e.key === "ArrowLeft") renderSlide(currentSlide - 1);
        if (e.key === "ArrowRight") renderSlide(currentSlide + 1);
      }
    });
  }

  /* ---------- Bootstrap ---------- */
  document.addEventListener("DOMContentLoaded", async () => {
    const page = document.body.dataset.page || "home";
    try {
      const data = await loadData();
      if (page === "home") {
        await initHomePopups(data);
        return;
      }

      renderHeader(page);
      renderFooter(data.studio);

      if (page === "works") await initWorks(data);
      else if (page === "about") await initAbout(data);
      else if (page === "work") await initWorkDetail(data);
    } catch (err) {
      console.error(err);
      const main = document.querySelector("main");
      if (main) {
        main.innerHTML = `<div class="max-w-3xl mx-auto px-5 py-20 text-center text-sm font-bold text-black">Unable to load studio data: ${esc(err.message)}</div>`;
      }
    }
  });
})();
