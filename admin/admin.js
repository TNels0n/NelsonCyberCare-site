const state = {
  draft: null,
  published: null,
  publishedVersion: 0,
  currentView: "content",
  saving: false,
  dirty: false,
  previewViewport: "desktop",
  previewReady: false
};

const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => [...document.querySelectorAll(selector)];

const DEFAULT_FALLBACKS = {
  announcement: { enabled: false, text: "", linkText: "Book now", linkUrl: "#booking", style: "brand" },
  links: {
    googleReviewsUrl: "https://maps.app.goo.gl/NhV2Me6V85GHrkZT8",
    feedbackFormUrl: "https://forms.gle/6MKmevFv3E2GywS38",
    testimonialsCsvUrl: "https://docs.google.com/spreadsheets/d/e/2PACX-1vSdbQp44z4FfVTm049Bg4V-ahqQ6YAfiYQG9lyUrYpYyuITVHDGU3U6kg6qX-pQg14y2UInTFd9U0Kc/pub?gid=589918529&single=true&output=csv",
    facebookUrl: ""
  },
  homeExtras: {
    trustBar: "Marine Corps Reserve  |  Flat prices  |  I never ask for your passwords",
    seoTitle: "Nelson Cyber Care | Home network and computer security in Lincoln, CA",
    seoDescription: "Home network, computer, phone, and smart device security by Tyler Nelson. Serving Lincoln, CA and nearby Placer County. Flat pricing, plain language.",
    steps: [
      { title: "Pick a time", text: "Choose a time online, or just call or text." },
      { title: "I visit you", text: "I come to your home, explain each change, and you type your own passwords." },
      { title: "You’re protected", text: "You get a simple checklist, and questions about the work are free for 14 days." }
    ],
    expectItems: [
      "I will never ask you for your passwords. You type them in yourself.",
      "I explain every change in plain language, and I leave you a simple checklist.",
      "I back up your important files before I change anything.",
      "You’ll get a written agreement before I start, so you know exactly what’s included.",
      "If something is beyond what I can safely do, I’ll tell you instead of guessing."
    ]
  },
  footer: {
    copyright: "© 2026 Nelson Cyber Care. Tyler Nelson. Lincoln, CA.",
    disclaimer: "Nelson Cyber Care is an independent business and is not affiliated with or endorsed by the U.S. Marine Corps or the Department of Defense."
  }
};

function ensureDraftShape(draft) {
  if (!draft.business) draft.business = {};
  if (!draft.theme) draft.theme = {};
  if (!draft.pages) draft.pages = {};
  if (!draft.pages.home) draft.pages.home = {};
  if (!draft.pages.homeTech) draft.pages.homeTech = {};
  if (!draft.pages.doorbell) draft.pages.doorbell = {};
  if (!draft.pricing) draft.pricing = {};
  if (!Array.isArray(draft.pricing.packages)) draft.pricing.packages = [];
  if (!Array.isArray(draft.pricing.services)) draft.pricing.services = [];
  if (!Array.isArray(draft.pricing.addOns)) draft.pricing.addOns = [];
  if (!draft.pricing.doorbell) draft.pricing.doorbell = {};
  if (!draft.faqs) draft.faqs = { home: [], homeTech: [], doorbell: [] };
  if (!draft.testimonials) draft.testimonials = { source: "Google Sheets", mode: "sheets", managedItems: [] };
  if (!draft.testimonials.mode) draft.testimonials.mode = "sheets";
  if (!Array.isArray(draft.testimonials.managedItems)) draft.testimonials.managedItems = [];
  if (!Array.isArray(draft.customPages)) draft.customPages = [];

  draft.announcement = { ...DEFAULT_FALLBACKS.announcement, ...(draft.announcement || {}) };
  draft.links = { ...DEFAULT_FALLBACKS.links, ...(draft.links || {}) };
  draft.footer = { ...DEFAULT_FALLBACKS.footer, ...(draft.footer || {}) };
  draft.pages.home.trustBar = draft.pages.home.trustBar ?? DEFAULT_FALLBACKS.homeExtras.trustBar;
  draft.pages.home.seoTitle = draft.pages.home.seoTitle ?? DEFAULT_FALLBACKS.homeExtras.seoTitle;
  draft.pages.home.seoDescription = draft.pages.home.seoDescription ?? DEFAULT_FALLBACKS.homeExtras.seoDescription;
  if (!Array.isArray(draft.pages.home.steps) || !draft.pages.home.steps.length) {
    draft.pages.home.steps = structuredClone(DEFAULT_FALLBACKS.homeExtras.steps);
  }
  if (!Array.isArray(draft.pages.home.expectItems) || !draft.pages.home.expectItems.length) {
    draft.pages.home.expectItems = [...DEFAULT_FALLBACKS.homeExtras.expectItems];
  }
  if (draft.theme.showTerminal === undefined) draft.theme.showTerminal = true;
  if (draft.theme.cyberAnimations === undefined) draft.theme.cyberAnimations = true;

  const pkgDefaults = {
    basic: {
      bestFor: "Wi‑Fi only",
      typicalVisit: "about 1 to 1½ hours",
      featured: false,
      badgeText: "",
      bullets: ["Lock down your home Wi‑Fi", "A separate Wi‑Fi for guests and smart devices"],
      details: [
        "Change the router’s password so only you can control it",
        "Update the router so known security problems are fixed",
        "Set the strongest Wi‑Fi protection and a strong Wi‑Fi password",
        "Switch off router settings that hackers like to use to get in",
        "Set up a separate guest Wi‑Fi, so visitors and smart devices stay away from your computers",
        "Turn on a safety filter that blocks known dangerous websites",
        "Check every device connected to your Wi‑Fi and remove any you don’t recognize"
      ]
    },
    regular: {
      bestFor: "Wi‑Fi plus your computers",
      typicalVisit: "about 2 to 3 hours",
      featured: true,
      badgeText: "Most popular",
      bullets: ["Everything in Basic", "Up to 2 computers protected and updated", "Files locked so no one can read them if a computer is lost or stolen"],
      details: [
        "Install all updates, and set them to install on their own from now on",
        "Make sure the built-in virus protection is turned on and working",
        "Set up a separate everyday account, so a virus can’t take over the whole computer",
        "Set the screen to lock when you step away",
        "Scramble the hard drive so no one can read your files if the computer is lost or stolen",
        "Turn on “Find my device,” so you can locate or lock a lost computer",
        "Turn off ways for others to take control of your computer from far away",
        "Remove programs you don’t use or that look suspicious",
        "Move passwords saved in your web browser into a safer password manager"
      ]
    },
    premium: {
      bestFor: "your whole household",
      typicalVisit: "about 3 to 4 hours",
      featured: false,
      badgeText: "",
      bullets: ["Everything in Regular", "Up to 4 phones or tablets and 8 smart devices", "An extra login step on your most important accounts"],
      details: [
        "Update your phones and tablets and set a strong lock",
        "Check which apps can see your camera, microphone, and location, and turn off any that shouldn’t",
        "Remove apps or settings you don’t recognize",
        "Move smart devices (cameras, TVs, speakers) onto the guest Wi‑Fi, so they can’t reach your computers",
        "Change factory passwords on smart devices and turn off features you don’t use",
        "Add an extra login step (a code sent to your phone) on your most important accounts, like email and banking"
      ]
    }
  };

  draft.pricing.packages.forEach((pkg) => {
    const def = pkgDefaults[pkg.key];
    if (!def) return;
    if (pkg.bestFor === undefined) pkg.bestFor = def.bestFor;
    if (pkg.typicalVisit === undefined) pkg.typicalVisit = def.typicalVisit;
    if (pkg.featured === undefined) pkg.featured = def.featured;
    if (pkg.badgeText === undefined) pkg.badgeText = def.badgeText;
    if (!Array.isArray(pkg.bullets)) pkg.bullets = [...def.bullets];
    if (!Array.isArray(pkg.details)) pkg.details = [...def.details];
  });
}

const FIELD_GROUPS = {
  content: [
    {
      title: "Business & Contact Details",
      fields: [
        { path: "business.name", label: "Business name" },
        { path: "business.phone", label: "Public phone number" },
        { path: "business.email", label: "Public email", type: "email" },
        { path: "business.serviceArea", label: "Service area", full: true },
        { path: "business.bookingUrl", label: "Google Calendar Booking URL", type: "url", full: true },
        { path: "business.contactFormEndpoint", label: "Formspree endpoint URL", type: "url", full: true },
        { path: "links.googleReviewsUrl", label: "Google Reviews URL", type: "url", full: true },
        { path: "links.feedbackFormUrl", label: "Feedback Google Form URL", type: "url", full: true },
        { path: "links.testimonialsCsvUrl", label: "Google Sheets Testimonials CSV URL", type: "url", full: true },
        { path: "links.facebookUrl", label: "Facebook Page URL (optional)", type: "url", full: true }
      ]
    },
    {
      title: "Site-Wide Announcement Banner",
      fields: [
        { path: "announcement.enabled", label: "Show announcement banner across site", type: "checkbox", full: true },
        { path: "announcement.text", label: "Banner message", full: true, help: "Great for seasonal promos, holiday hours, or service area updates." },
        { path: "announcement.linkText", label: "Button / link text (optional)" },
        { path: "announcement.linkUrl", label: "Button / link target (e.g. #booking)" },
        { path: "announcement.style", label: "Banner style", type: "select", options: ["brand", "accent", "alert"] }
      ]
    },
    {
      title: "Homepage Wording & Trust",
      fields: [
        { path: "pages.home.heroTitle", label: "Hero heading", type: "textarea", full: true },
        { path: "pages.home.heroLead", label: "Hero introduction", type: "textarea", full: true },
        { path: "pages.home.trustBar", label: "Trust bar line under buttons", full: true },
        { path: "pages.home.aboutHeading", label: "About heading" },
        { path: "pages.home.aboutCopy", label: "About text (separate paragraphs with blank line)", type: "textarea", full: true },
        { path: "pages.home.bookingIntro", label: "Booking introduction", type: "textarea", full: true }
      ]
    },
    {
      title: "Service Pages & Footer",
      fields: [
        { path: "pages.homeTech.title", label: "Home Tech Help heading" },
        { path: "pages.homeTech.intro", label: "Home Tech Help introduction", type: "textarea", full: true },
        { path: "pages.doorbell.title", label: "Doorbell page heading" },
        { path: "pages.doorbell.intro", label: "Doorbell page introduction", type: "textarea", full: true },
        { path: "footer.copyright", label: "Footer copyright line", full: true },
        { path: "footer.disclaimer", label: "Footer legal disclaimer", type: "textarea", full: true }
      ]
    },
    {
      title: "Homepage SEO & Search Snippet",
      seoPreview: true,
      fields: [
        { path: "pages.home.seoTitle", label: "Browser / Google <title>", full: true },
        { path: "pages.home.seoDescription", label: "Meta description", type: "textarea", full: true }
      ]
    }
  ],
  appearance: [
    {
      title: "Theme Palette & Typography",
      presets: true,
      contrastChecker: true,
      fields: [
        { path: "theme.background", label: "Page background", type: "color" },
        { path: "theme.surface", label: "Surface / card background", type: "color" },
        { path: "theme.ink", label: "Main text", type: "color" },
        { path: "theme.muted", label: "Muted text", type: "color" },
        { path: "theme.brand", label: "Brand color", type: "color" },
        { path: "theme.accent", label: "Accent button color", type: "color" },
        {
          path: "theme.fontFamily",
          label: "Font family",
          type: "select",
          options: ["Atkinson Hyperlegible", "Verdana", "Arial", "Tahoma"]
        },
        { path: "theme.cyberAnimations", label: "Enable cyber animations", type: "checkbox" },
        { path: "theme.showTerminal", label: "Show terminal widget in Hero", type: "checkbox" }
      ]
    }
  ]
};

const THEME_PRESETS = [
  { name: "Nelson Cyber Default", values: { background: "#f5f8fa", surface: "#ffffff", ink: "#14232f", muted: "#455a69", brand: "#17496b", accent: "#1d6b4a" } },
  { name: "Warm High-Contrast", values: { background: "#faf8f4", surface: "#ffffff", ink: "#1b1d1f", muted: "#4a4f55", brand: "#16425b", accent: "#186a3b" } },
  { name: "Deep Slate & Teal", values: { background: "#f1f5f9", surface: "#ffffff", ink: "#0f172a", muted: "#475569", brand: "#0f4c5c", accent: "#0d7377" } }
];

function getPath(object, path) {
  return path.split(".").reduce((value, key) => value?.[key], object);
}

function setPath(object, path, value) {
  const keys = path.split(".");
  const last = keys.pop();
  const parent = keys.reduce((node, key) => {
    if (!node[key] || typeof node[key] !== "object") node[key] = {};
    return node[key];
  }, object);
  parent[last] = value;
}

function escapeText(value) {
  return String(value ?? "");
}

function markDirty(isDirty = true) {
  state.dirty = isDirty;
  const status = $("#save-status");
  const discard = $("#discard-draft");
  if (status) {
    status.classList.toggle("dirty", isDirty);
    if (isDirty) status.textContent = "● Unsaved changes";
  }
  if (discard) discard.hidden = !isDirty;
  pushPreview();
}

function notify(message, isError = false) {
  const box = $("#notice");
  if (!box) return;
  box.textContent = message;
  box.className = isError ? "notice show error" : "notice show";
}

function clearNotice() {
  const box = $("#notice");
  if (!box) return;
  box.textContent = "";
  box.className = "notice";
}

function setBusy(isBusy, label = "Saving…") {
  state.saving = isBusy;
  ["#save-draft", "#publish", "#discard-draft"].forEach((sel) => {
    const el = $(sel);
    if (el) el.disabled = isBusy;
  });
  if (isBusy && $("#save-status")) $("#save-status").textContent = label;
}

async function api(path, options = {}) {
  const response = await fetch(path, {
    credentials: "same-origin",
    headers: { accept: "application/json", ...(options.headers || {}) },
    ...options
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.error || `Request failed (${response.status})`);
  return data;
}

function hexToLuminance(hex) {
  const m = /^#?([0-9a-f]{6})$/i.exec(hex || "");
  if (!m) return 1;
  const rgb = [0, 2, 4].map((i) => {
    const c = parseInt(m[1].slice(i, i + 2), 16) / 255;
    return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * rgb[0] + 0.7152 * rgb[1] + 0.0722 * rgb[2];
}

function contrastRatio(hexA, hexB) {
  const l1 = hexToLuminance(hexA);
  const l2 = hexToLuminance(hexB);
  return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
}

function renderContrastChecks(container) {
  if (!container || !state.draft?.theme) return;
  const t = state.draft.theme;
  const pairs = [
    ["Text on Background", t.ink, t.background],
    ["Text on Cards", t.ink, t.surface],
    ["Brand on Cards", t.brand, t.surface],
    ["White on Accent Button", "#ffffff", t.accent]
  ];
  container.replaceChildren();
  pairs.forEach(([label, fg, bg]) => {
    const ratio = contrastRatio(fg, bg);
    const pass = ratio >= 4.5;
    const pill = document.createElement("div");
    pill.className = `contrast-pill ${pass ? "pass" : "warn"}`;
    const name = document.createElement("span");
    name.textContent = label;
    const badge = document.createElement("span");
    badge.className = "ratio";
    badge.textContent = `${ratio.toFixed(1)}:1 ${ratio >= 7 ? "AAA" : (pass ? "AA" : "Low")}`;
    pill.append(name, badge);
    container.append(pill);
  });
}

function updateSeoPreview(container) {
  if (!container || !state.draft?.pages?.home) return;
  const home = state.draft.pages.home;
  container.replaceChildren();
  const url = document.createElement("div");
  url.className = "seo-url";
  url.textContent = "https://nelsoncybercare.com";
  const title = document.createElement("div");
  title.className = "seo-title";
  title.textContent = home.seoTitle || "Nelson Cyber Care";
  const desc = document.createElement("p");
  desc.className = "seo-desc";
  desc.textContent = home.seoDescription || "";
  container.append(url, title, desc);
}

function createField(field, onExtraUpdate) {
  const wrapper = document.createElement("div");
  wrapper.className = `field${field.full ? " full" : ""}`;
  const id = `field-${field.path.replaceAll(".", "-")}`;

  if (field.type === "checkbox") {
    wrapper.classList.add("check-field");
    const input = document.createElement("input");
    input.type = "checkbox";
    input.id = id;
    input.checked = Boolean(getPath(state.draft, field.path));
    input.addEventListener("change", () => {
      setPath(state.draft, field.path, input.checked);
      markDirty(true);
      if (onExtraUpdate) onExtraUpdate();
    });
    const label = document.createElement("label");
    label.htmlFor = id;
    label.textContent = field.label;
    wrapper.append(input, label);
    return wrapper;
  }

  const label = document.createElement("label");
  label.htmlFor = id;
  label.textContent = field.label;

  let input;
  if (field.type === "textarea") {
    input = document.createElement("textarea");
  } else if (field.type === "select") {
    input = document.createElement("select");
    for (const optionText of field.options || []) {
      const option = document.createElement("option");
      option.value = optionText;
      option.textContent = optionText;
      input.append(option);
    }
  } else {
    input = document.createElement("input");
    input.type = field.type || "text";
  }

  input.id = id;
  input.value = escapeText(getPath(state.draft, field.path));
  input.addEventListener("input", () => {
    let value = input.value;
    if (field.type === "number") value = Number(value);
    setPath(state.draft, field.path, value);
    markDirty(true);
    if (onExtraUpdate) onExtraUpdate();
  });

  wrapper.append(label, input);
  if (field.help) {
    const help = document.createElement("p");
    help.className = "field-help";
    help.textContent = field.help;
    wrapper.append(help);
  }
  return wrapper;
}

function createStringListEditor(titleText, itemsArray, addLabel, onChange) {
  const wrap = document.createElement("div");
  wrap.className = "field full";
  const label = document.createElement("label");
  label.textContent = titleText;
  const list = document.createElement("div");
  list.className = "list-editor";

  function redraw() {
    list.replaceChildren();
    itemsArray.forEach((val, idx) => {
      const row = document.createElement("div");
      row.className = "list-row";
      const inp = document.createElement("input");
      inp.type = "text";
      inp.value = val || "";
      inp.addEventListener("input", () => {
        itemsArray[idx] = inp.value;
        markDirty(true);
        if (onChange) onChange();
      });
      const del = document.createElement("button");
      del.type = "button";
      del.className = "remove-button";
      del.textContent = "×";
      del.title = "Remove item";
      del.addEventListener("click", () => {
        itemsArray.splice(idx, 1);
        markDirty(true);
        redraw();
        if (onChange) onChange();
      });
      row.append(inp, del);
      list.append(row);
    });
  }

  redraw();
  const addBtn = document.createElement("button");
  addBtn.type = "button";
  addBtn.className = "button sm ghost";
  addBtn.style.marginTop = "8px";
  addBtn.textContent = addLabel || "＋ Add item";
  addBtn.addEventListener("click", () => {
    itemsArray.push("");
    markDirty(true);
    redraw();
  });

  wrap.append(label, list, addBtn);
  return wrap;
}

function buildFieldGroups(container, groups) {
  if (!container) return;
  container.replaceChildren();

  for (const group of groups) {
    const card = document.createElement("div");
    card.className = "card";
    const heading = document.createElement("h3");
    heading.textContent = group.title;
    card.append(heading);

    if (group.presets) {
      const presetRow = document.createElement("div");
      presetRow.className = "preset-row";
      THEME_PRESETS.forEach((preset) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "button sm secondary";
        btn.textContent = preset.name;
        btn.addEventListener("click", () => {
          Object.assign(state.draft.theme, preset.values);
          markDirty(true);
          buildFieldGroups(container, groups);
        });
        presetRow.append(btn);
      });
      card.append(presetRow);
    }

    let contrastBox = null;
    let seoBox = null;
    const grid = document.createElement("div");
    grid.className = "field-grid";

    const extraUpdater = () => {
      if (contrastBox) renderContrastChecks(contrastBox);
      if (seoBox) updateSeoPreview(seoBox);
    };

    for (const field of group.fields) {
      grid.append(createField(field, extraUpdater));
    }
    card.append(grid);

    if (group.contrastChecker) {
      contrastBox = document.createElement("div");
      contrastBox.className = "contrast-grid";
      renderContrastChecks(contrastBox);
      card.append(contrastBox);
    }

    if (group.seoPreview) {
      seoBox = document.createElement("div");
      seoBox.className = "seo-preview";
      updateSeoPreview(seoBox);
      card.append(seoBox);
    }

    container.append(card);
  }

  if (container.id === "content-fields") {
    const extrasCard = document.createElement("div");
    extrasCard.className = "card full-span";
    const h3 = document.createElement("h3");
    h3.textContent = "Homepage Steps & Promises";
    const grid = document.createElement("div");
    grid.className = "field-grid";

    (state.draft.pages.home.steps || []).forEach((step, idx) => {
      grid.append(
        createTextField(`Step ${idx + 1} heading`, step.title, (v) => { step.title = v; }),
        createTextField(`Step ${idx + 1} text`, step.text, (v) => { step.text = v; })
      );
    });

    grid.append(createStringListEditor("What to expect checklist", state.draft.pages.home.expectItems, "＋ Add promise"));
    extrasCard.append(h3, grid);
    container.append(extrasCard);
  }
}

function createNumberField(labelText, value, onChange) {
  const wrap = document.createElement("div");
  wrap.className = "field";
  const label = document.createElement("label");
  label.textContent = labelText;
  const input = document.createElement("input");
  input.type = "number";
  input.min = "0";
  input.step = "1";
  input.value = String(value ?? 0);
  input.addEventListener("input", () => {
    onChange(Number(input.value));
    markDirty(true);
  });
  wrap.append(label, input);
  return wrap;
}

function createTextField(labelText, value, onChange) {
  const wrap = document.createElement("div");
  wrap.className = "field";
  const label = document.createElement("label");
  label.textContent = labelText;
  const input = document.createElement("input");
  input.type = "text";
  input.value = escapeText(value);
  input.addEventListener("input", () => {
    onChange(input.value);
    markDirty(true);
  });
  wrap.append(label, input);
  return wrap;
}

function moveItem(array, index, delta) {
  const next = index + delta;
  if (next < 0 || next >= array.length) return;
  [array[index], array[next]] = [array[next], array[index]];
  markDirty(true);
}

function renderPricing() {
  const root = $("#pricing-fields");
  if (!root || !state.draft) return;
  root.replaceChildren();
  const pricing = state.draft.pricing;

  (pricing.packages || []).forEach((item) => {
    const card = document.createElement("div");
    card.className = "card";
    const title = document.createElement("h3");
    title.textContent = `Package: ${item.name || item.key}`;

    const grid = document.createElement("div");
    grid.className = "field-grid";
    grid.append(
      createTextField("Package name", item.name, (v) => { item.name = v; }),
      createNumberField("Price ($)", item.price, (v) => { item.price = v; }),
      createTextField("Best for", item.bestFor, (v) => { item.bestFor = v; }),
      createTextField("Typical visit", item.typicalVisit, (v) => { item.typicalVisit = v; }),
      createTextField("Summary (subpages)", item.summary, (v) => { item.summary = v; }),
      createTextField("Highlight badge text (e.g. Most popular)", item.badgeText, (v) => {
        item.badgeText = v;
        item.featured = Boolean(v.trim());
      }),
      createStringListEditor("Top bullets on card", item.bullets, "＋ Add bullet"),
      createStringListEditor("Full checklist (“See everything included”)", item.details, "＋ Add checklist item")
    );
    card.append(title, grid);
    root.append(card);
  });

  const otherCard = document.createElement("div");
  otherCard.className = "card";
  const otherTitle = document.createElement("h3");
  otherTitle.textContent = "Other Services & Add-ons";

  const servicesWrap = document.createElement("div");
  (pricing.services || []).forEach((item, index) => {
    const box = document.createElement("div");
    box.className = "entry-box";
    const head = document.createElement("div");
    head.className = "entry-head";
    const titleSpan = document.createElement("span");
    titleSpan.textContent = `Service ${index + 1}`;
    const acts = document.createElement("div");
    acts.className = "entry-actions";
    const up = document.createElement("button"); up.type = "button"; up.className = "icon-btn"; up.textContent = "↑"; up.disabled = index === 0;
    up.onclick = () => { moveItem(pricing.services, index, -1); renderPricing(); };
    const down = document.createElement("button"); down.type = "button"; down.className = "icon-btn"; down.textContent = "↓"; down.disabled = index === pricing.services.length - 1;
    down.onclick = () => { moveItem(pricing.services, index, 1); renderPricing(); };
    const rem = document.createElement("button"); rem.type = "button"; rem.className = "remove-button"; rem.textContent = "Remove";
    rem.onclick = () => { pricing.services.splice(index, 1); markDirty(true); renderPricing(); };
    acts.append(up, down, rem);
    head.append(titleSpan, acts);

    const grid = document.createElement("div");
    grid.className = "field-grid";
    grid.append(
      createTextField("Service name", item.name, (v) => { item.name = v; }),
      createNumberField("Price ($)", item.price, (v) => { item.price = v; })
    );
    box.append(head, grid);
    servicesWrap.append(box);
  });

  const addServiceBtn = document.createElement("button");
  addServiceBtn.type = "button";
  addServiceBtn.className = "button sm secondary";
  addServiceBtn.style.marginBottom = "18px";
  addServiceBtn.textContent = "＋ Add service";
  addServiceBtn.onclick = () => {
    pricing.services.push({ name: "New service", price: 50 });
    markDirty(true);
    renderPricing();
  };

  const addonsWrap = document.createElement("div");
  (pricing.addOns || []).forEach((item, index) => {
    const box = document.createElement("div");
    box.className = "entry-box";
    const head = document.createElement("div");
    head.className = "entry-head";
    const span = document.createElement("span");
    span.textContent = `Add-on ${index + 1}`;
    const rem = document.createElement("button"); rem.type = "button"; rem.className = "remove-button"; rem.textContent = "Remove";
    rem.onclick = () => { pricing.addOns.splice(index, 1); markDirty(true); renderPricing(); };
    head.append(span, rem);

    const grid = document.createElement("div");
    grid.className = "field-grid";
    grid.append(
      createTextField("Add-on name", item.name, (v) => { item.name = v; }),
      createNumberField("Price ($)", item.price, (v) => { item.price = v; })
    );
    box.append(head, grid);
    addonsWrap.append(box);
  });

  const addAddonBtn = document.createElement("button");
  addAddonBtn.type = "button";
  addAddonBtn.className = "button sm secondary";
  addAddonBtn.textContent = "＋ Add add-on";
  addAddonBtn.onclick = () => {
    pricing.addOns.push({ name: "Extra device", price: 20 });
    markDirty(true);
    renderPricing();
  };

  otherCard.append(otherTitle, servicesWrap, addServiceBtn, addonsWrap, addAddonBtn);

  const travelDoorbellCard = document.createElement("div");
  travelDoorbellCard.className = "card full-span";
  const tdTitle = document.createElement("h3");
  tdTitle.textContent = "Travel Fee & Ring Doorbell Pricing";
  const tdGrid = document.createElement("div");
  tdGrid.className = "field-grid";
  tdGrid.append(
    createNumberField("Travel fee ($)", pricing.travelFee, (v) => { pricing.travelFee = v; }),
    createNumberField("Distance threshold (miles)", pricing.travelMiles, (v) => { pricing.travelMiles = v; }),
    createNumberField("Doorbell + installation ($)", pricing.doorbell.withDoorbell, (v) => { pricing.doorbell.withDoorbell = v; }),
    createNumberField("Bundled with package ($)", pricing.doorbell.packageBundle, (v) => { pricing.doorbell.packageBundle = v; }),
    createNumberField("Installation only ($)", pricing.doorbell.installationOnly, (v) => { pricing.doorbell.installationOnly = v; })
  );
  travelDoorbellCard.append(tdTitle, tdGrid);

  root.append(otherCard, travelDoorbellCard);
}

function renderFaqs() {
  const pageSelect = $("#faq-page");
  const root = $("#faq-list");
  if (!pageSelect || !root || !state.draft) return;

  const seniorOption = pageSelect.querySelector('option[value="senior"]');
  if (seniorOption) seniorOption.remove();

  const page = pageSelect.value;
  root.replaceChildren();
  if (!state.draft.faqs) state.draft.faqs = {};
  const items = state.draft.faqs[page] || (state.draft.faqs[page] = []);

  if (!items.length) {
    const empty = document.createElement("p");
    empty.className = "empty-state";
    empty.textContent = "No FAQs yet. Add the first question below.";
    root.append(empty);
  }

  items.forEach((item, index) => {
    const entry = document.createElement("div");
    entry.className = "entry-box";

    const head = document.createElement("div");
    head.className = "entry-head";
    const title = document.createElement("span");
    title.textContent = `Question ${index + 1}`;

    const acts = document.createElement("div");
    acts.className = "entry-actions";
    const up = document.createElement("button"); up.type = "button"; up.className = "icon-btn"; up.textContent = "↑"; up.disabled = index === 0;
    up.onclick = () => { moveItem(items, index, -1); renderFaqs(); };
    const down = document.createElement("button"); down.type = "button"; down.className = "icon-btn"; down.textContent = "↓"; down.disabled = index === items.length - 1;
    down.onclick = () => { moveItem(items, index, 1); renderFaqs(); };
    const remove = document.createElement("button"); remove.type = "button"; remove.className = "remove-button"; remove.textContent = "Remove";
    remove.onclick = () => { items.splice(index, 1); markDirty(true); renderFaqs(); };
    acts.append(up, down, remove);
    head.append(title, acts);

    const qLabel = document.createElement("label");
    qLabel.textContent = "Question";
    const qInput = document.createElement("input");
    qInput.type = "text";
    qInput.value = item.question || "";
    qInput.addEventListener("input", () => { item.question = qInput.value; markDirty(true); });

    const aLabel = document.createElement("label");
    aLabel.textContent = "Answer";
    const aInput = document.createElement("textarea");
    aInput.value = item.answer || "";
    aInput.addEventListener("input", () => { item.answer = aInput.value; markDirty(true); });

    entry.append(head, qLabel, qInput, aLabel, aInput);
    root.append(entry);
  });
}

function renderTestimonials() {
  const root = $("#testimonial-list");
  if (!root || !state.draft) return;
  root.replaceChildren();

  const items = state.draft.testimonials.managedItems;

  const modeRow = document.createElement("div");
  modeRow.className = "compact-row";
  const modeLabel = document.createElement("label");
  modeLabel.textContent = "Homepage display mode";
  const modeSelect = document.createElement("select");
  [
    ["sheets", "Google Sheets feed only"],
    ["managed", "Admin-managed testimonials only"],
    ["combined", "Combined (Admin pinned first + Google Sheets)"]
  ].forEach(([val, text]) => {
    const opt = document.createElement("option");
    opt.value = val;
    opt.textContent = text;
    modeSelect.append(opt);
  });
  modeSelect.value = state.draft.testimonials.mode || "sheets";
  modeSelect.addEventListener("change", () => {
    state.draft.testimonials.mode = modeSelect.value;
    markDirty(true);
  });
  modeRow.append(modeLabel, modeSelect);
  root.append(modeRow);

  if (!items.length) {
    const empty = document.createElement("p");
    empty.className = "empty-state";
    empty.textContent = "No dashboard-managed testimonials yet. Add one or import from your Google Sheet.";
    root.append(empty);
  }

  items.forEach((item, index) => {
    const entry = document.createElement("div");
    entry.className = "entry-box";

    const head = document.createElement("div");
    head.className = "entry-head";
    const title = document.createElement("span");
    title.textContent = `Testimonial ${index + 1}`;
    const acts = document.createElement("div");
    acts.className = "entry-actions";
    const up = document.createElement("button"); up.type = "button"; up.className = "icon-btn"; up.textContent = "↑"; up.disabled = index === 0;
    up.onclick = () => { moveItem(items, index, -1); renderTestimonials(); };
    const down = document.createElement("button"); down.type = "button"; down.className = "icon-btn"; down.textContent = "↓"; down.disabled = index === items.length - 1;
    down.onclick = () => { moveItem(items, index, 1); renderTestimonials(); };
    const remove = document.createElement("button"); remove.type = "button"; remove.className = "remove-button"; remove.textContent = "Remove";
    remove.onclick = () => { items.splice(index, 1); markDirty(true); renderTestimonials(); };
    acts.append(up, down, remove);
    head.append(title, acts);

    const grid = document.createElement("div");
    grid.className = "field-grid";

    const visWrap = document.createElement("div");
    visWrap.className = "field check-field";
    const vis = document.createElement("input");
    vis.type = "checkbox";
    vis.checked = item.visible !== false;
    vis.addEventListener("change", () => { item.visible = vis.checked; markDirty(true); });
    const visLbl = document.createElement("label");
    visLbl.textContent = "Visible on public website";
    visWrap.append(vis, visLbl);

    const quoteWrap = document.createElement("div");
    quoteWrap.className = "field full";
    const quoteLabel = document.createElement("label");
    quoteLabel.textContent = "Review text";
    const quote = document.createElement("textarea");
    quote.value = item.quote || "";
    quote.addEventListener("input", () => { item.quote = quote.value; markDirty(true); });
    quoteWrap.append(quoteLabel, quote);

    grid.append(
      createTextField("Customer display name", item.name, (v) => { item.name = v; }),
      createNumberField("Star rating (1–5)", item.rating, (v) => { item.rating = Math.max(1, Math.min(5, v)); }),
      visWrap,
      quoteWrap
    );

    entry.append(head, grid);
    root.append(entry);
  });
}

function renderCustomPages() {
  const root = $("#custom-pages-list");
  if (!root || !state.draft) return;
  root.replaceChildren();
  const pages = state.draft.customPages || [];

  if (!pages.length) {
    const card = document.createElement("div");
    card.className = "card";
    const p = document.createElement("p");
    p.className = "empty-state";
    p.textContent = "No custom landing pages yet. Click “New landing page” to build one (e.g. /rocklin-home-tech-help).";
    card.append(p);
    root.append(card);
    updatePreviewPageOptions();
    return;
  }

  pages.forEach((page, index) => {
    const card = document.createElement("div");
    card.className = "card";
    card.style.marginBottom = "16px";

    const head = document.createElement("div");
    head.className = "entry-head";
    const title = document.createElement("span");
    title.textContent = `/${page.slug || "new-page"} ${page.enabled ? "(Published when CMS published)" : "(Draft only)"}`;
    const del = document.createElement("button");
    del.type = "button";
    del.className = "remove-button";
    del.textContent = "Delete page";
    del.onclick = () => {
      if (!confirm(`Delete custom page /${page.slug}?`)) return;
      pages.splice(index, 1);
      markDirty(true);
      renderCustomPages();
    };
    head.append(title, del);

    const grid = document.createElement("div");
    grid.className = "field-grid";

    const slugField = createTextField("URL slug (lowercase letters, numbers, hyphens)", page.slug, (v) => {
      page.slug = v.toLowerCase().replace(/[^a-z0-9-]/g, "-").replace(/-+/g, "-");
      title.textContent = `/${page.slug || "new-page"} ${page.enabled ? "(Published)" : "(Draft only)"}`;
      updatePreviewPageOptions();
    });

    const enabledWrap = document.createElement("div");
    enabledWrap.className = "field check-field";
    const enabledCb = document.createElement("input");
    enabledCb.type = "checkbox";
    enabledCb.checked = Boolean(page.enabled);
    enabledCb.onchange = () => { page.enabled = enabledCb.checked; markDirty(true); };
    const enabledLbl = document.createElement("label");
    enabledLbl.textContent = "Enable public URL & sitemap entry";
    enabledWrap.append(enabledCb, enabledLbl);

    const footerWrap = document.createElement("div");
    footerWrap.className = "field check-field";
    const footerCb = document.createElement("input");
    footerCb.type = "checkbox";
    footerCb.checked = Boolean(page.showInFooter);
    footerCb.onchange = () => { page.showInFooter = footerCb.checked; markDirty(true); };
    const footerLbl = document.createElement("label");
    footerLbl.textContent = "Show link in website footer";
    footerWrap.append(footerCb, footerLbl);

    const pkgWrap = document.createElement("div");
    pkgWrap.className = "field check-field";
    const pkgCb = document.createElement("input");
    pkgCb.type = "checkbox";
    pkgCb.checked = page.showPackages !== false;
    pkgCb.onchange = () => { page.showPackages = pkgCb.checked; markDirty(true); };
    const pkgLbl = document.createElement("label");
    pkgLbl.textContent = "Include Basic/Regular/Premium pricing section";
    pkgWrap.append(pkgCb, pkgLbl);

    const introWrap = document.createElement("div");
    introWrap.className = "field full";
    const introLbl = document.createElement("label");
    introLbl.textContent = "Hero lead paragraph";
    const introTa = document.createElement("textarea");
    introTa.value = page.intro || "";
    introTa.oninput = () => { page.intro = introTa.value; markDirty(true); };
    introWrap.append(introLbl, introTa);

    const bodyWrap = document.createElement("div");
    bodyWrap.className = "field full";
    const bodyLbl = document.createElement("label");
    bodyLbl.textContent = "Main body paragraphs (separate paragraphs with blank line)";
    const bodyTa = document.createElement("textarea");
    bodyTa.value = page.bodyCopy || "";
    bodyTa.oninput = () => { page.bodyCopy = bodyTa.value; markDirty(true); };
    bodyWrap.append(bodyLbl, bodyTa);

    if (!Array.isArray(page.bullets)) page.bullets = [];

    grid.append(
      slugField,
      createTextField("Page heading (H1)", page.title, (v) => { page.title = v; }),
      createTextField("Meta description (SEO)", page.metaDescription, (v) => { page.metaDescription = v; }),
      createTextField("Highlights section heading", page.bulletsHeading || "How I can help", (v) => { page.bulletsHeading = v; }),
      enabledWrap,
      footerWrap,
      pkgWrap,
      introWrap,
      createStringListEditor("Highlights bullet points", page.bullets, "＋ Add bullet"),
      createTextField("Body section heading", page.bodyHeading || "Why work with Tyler", (v) => { page.bodyHeading = v; }),
      bodyWrap
    );

    card.append(head, grid);
    root.append(card);
  });

  updatePreviewPageOptions();
}

async function renderInquiries() {
  const root = $("#inquiries-list");
  if (!root) return;
  root.replaceChildren();
  const loading = document.createElement("p");
  loading.className = "empty-state";
  loading.textContent = "Loading inquiries…";
  root.append(loading);

  try {
    const res = await api("/api/admin/inquiries");
    root.replaceChildren();

    if (res.migrationRequired) {
      const card = document.createElement("div");
      card.className = "card";
      const p = document.createElement("p");
      p.textContent = "Run npm run db:migrate:remote (and npm run db:migrate:local for local dev) to create the cms_inquiries table.";
      card.append(p);
      root.append(card);
      return;
    }

    const items = res.inquiries || [];
    const newCount = items.filter((i) => i.status === "new").length;
    const badge = $("#inquiry-badge");
    if (badge) {
      badge.textContent = String(newCount);
      badge.hidden = newCount === 0;
    }

    if (!items.length) {
      const card = document.createElement("div");
      card.className = "card";
      const p = document.createElement("p");
      p.className = "empty-state";
      p.textContent = "No contact form inquiries logged yet.";
      card.append(p);
      root.append(card);
      return;
    }

    items.forEach((item) => {
      const card = document.createElement("div");
      card.className = "inquiry-card";

      const top = document.createElement("div");
      top.className = "inquiry-top";
      const info = document.createElement("div");
      const name = document.createElement("strong");
      name.textContent = `${item.name} — ${item.package || "General"}`;
      const meta = document.createElement("div");
      meta.className = "inquiry-meta";
      const dateSpan = document.createElement("span");
      dateSpan.textContent = new Date(item.createdAt).toLocaleString();
      meta.append(dateSpan);

      if (item.phone) {
        const tel = document.createElement("a");
        tel.href = `tel:${item.phone.replace(/\s+/g, "")}`;
        tel.textContent = item.phone;
        meta.append(tel);
      }
      if (item.email) {
        const mail = document.createElement("a");
        mail.href = `mailto:${item.email}`;
        mail.textContent = item.email;
        meta.append(mail);
      }
      info.append(name, meta);

      const del = document.createElement("button");
      del.type = "button";
      del.className = "remove-button";
      del.textContent = "Delete";
      del.onclick = async () => {
        if (!confirm(`Delete inquiry from ${item.name}?`)) return;
        await api(`/api/admin/inquiries/${item.id}`, { method: "DELETE" });
        renderInquiries();
      };
      top.append(info, del);

      const msg = document.createElement("div");
      msg.className = "inquiry-msg";
      msg.textContent = item.message || "(No message entered)";

      const controls = document.createElement("div");
      controls.className = "inquiry-controls";

      const statusWrap = document.createElement("div");
      statusWrap.className = "field";
      const statusLbl = document.createElement("label");
      statusLbl.textContent = "Status";
      const statusSel = document.createElement("select");
      ["new", "replied", "booked", "archived"].forEach((s) => {
        const opt = document.createElement("option");
        opt.value = s;
        opt.textContent = s.charAt(0).toUpperCase() + s.slice(1);
        statusSel.append(opt);
      });
      statusSel.value = item.status || "new";
      statusWrap.append(statusLbl, statusSel);

      const notesWrap = document.createElement("div");
      notesWrap.className = "field";
      const notesLbl = document.createElement("label");
      notesLbl.textContent = "Private notes";
      const notesInp = document.createElement("input");
      notesInp.type = "text";
      notesInp.value = item.notes || "";
      notesWrap.append(notesLbl, notesInp);

      const saveBtn = document.createElement("button");
      saveBtn.type = "button";
      saveBtn.className = "button secondary";
      saveBtn.textContent = "Save";
      saveBtn.onclick = async () => {
        saveBtn.disabled = true;
        await api(`/api/admin/inquiries/${item.id}`, {
          method: "PATCH",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ status: statusSel.value, notes: notesInp.value })
        });
        saveBtn.disabled = false;
        notify(`Updated inquiry from ${item.name}.`);
        renderInquiries();
      };

      controls.append(statusWrap, notesWrap, saveBtn);
      card.append(top, msg, controls);
      root.append(card);
    });
  } catch (error) {
    root.replaceChildren();
    notify(`Could not load inquiries: ${error.message}`, true);
  }
}

function updatePreviewPageOptions() {
  const sel = $("#preview-page-select");
  if (!sel || !state.draft) return;
  const current = sel.value;
  sel.replaceChildren();

  [
    ["/", "Homepage (/)"],
    ["/home-tech-help-lincoln-ca", "Home Tech Help"],
    ["/doorbell-installation-lincoln-ca", "Ring Doorbell Installation"]
  ].forEach(([val, label]) => {
    const opt = document.createElement("option");
    opt.value = val;
    opt.textContent = label;
    sel.append(opt);
  });

  (state.draft.customPages || []).forEach((cp) => {
    if (!cp || !cp.slug) return;
    const opt = document.createElement("option");
    opt.value = `/${cp.slug}`;
    opt.textContent = `Custom: /${cp.slug}`;
    sel.append(opt);
  });

  if ([...sel.options].some((o) => o.value === current)) sel.value = current;
}

function loadPreviewFrame() {
  const frame = $("#site-preview-frame");
  const sel = $("#preview-page-select");
  const openLive = $("#preview-open-live");
  const jumpGroup = $("#preview-jump-group");
  if (!frame || !sel) return;

  const pagePath = sel.value || "/";
  const previewUrl = `${pagePath}?cms-preview=1`;
  if (openLive) openLive.href = pagePath;
  if (jumpGroup) jumpGroup.hidden = pagePath !== "/";

  state.previewReady = false;
  frame.src = previewUrl;
}

function pushPreview() {
  const frame = $("#site-preview-frame");
  if (frame && frame.contentWindow && state.draft && state.currentView === "preview") {
    frame.contentWindow.postMessage({ type: "NCC_CMS_PREVIEW", content: state.draft }, window.location.origin);
  }
  if (state.currentView === "preview") renderDiffSummary();
}

function renderDiffSummary() {
  const root = $("#preview-diff");
  if (!root || !state.draft) return;
  root.replaceChildren();

  if (!state.published) {
    const p = document.createElement("p");
    p.className = "muted-note";
    p.textContent = "No published CMS version recorded yet. Publishing will push this entire draft live.";
    root.append(p);
    return;
  }

  const sections = [
    ["Business & Contact", "business"],
    ["Links & Feeds", "links"],
    ["Announcement Banner", "announcement"],
    ["Pages & SEO", "pages"],
    ["Pricing & Packages", "pricing"],
    ["FAQs", "faqs"],
    ["Testimonials", "testimonials"],
    ["Custom Pages", "customPages"],
    ["Appearance / Theme", "theme"],
    ["Footer", "footer"]
  ];

  const changed = sections.filter(([, key]) => JSON.stringify(state.draft[key]) !== JSON.stringify(state.published[key]));
  if (!changed.length) {
    const p = document.createElement("p");
    p.className = "muted-note";
    p.textContent = "Draft matches the currently published website.";
    root.append(p);
    return;
  }

  const ul = document.createElement("ul");
  ul.className = "diff-list";
  changed.forEach(([label]) => {
    const li = document.createElement("li");
    const strong = document.createElement("strong");
    strong.textContent = label;
    li.append(strong, document.createTextNode(" has unpublished changes."));
    ul.append(li);
  });
  root.append(ul);
}

async function renderHistory() {
  const root = $("#history-list");
  const actRoot = $("#activity-list");
  if (!root) return;
  root.replaceChildren();
  if (actRoot) actRoot.replaceChildren();

  const loading = document.createElement("p");
  loading.className = "empty-state";
  loading.textContent = "Loading history…";
  root.append(loading);

  try {
    const result = await api("/api/admin/revisions");
    const revisions = result.revisions || [];
    const activity = result.activity || [];
    root.replaceChildren();

    const h3 = document.createElement("h3");
    h3.textContent = "Published snapshots";
    root.append(h3);

    if (!revisions.length) {
      const empty = document.createElement("p");
      empty.className = "empty-state";
      empty.textContent = "No published versions yet.";
      root.append(empty);
    } else {
      revisions.forEach((revision) => {
        const row = document.createElement("div");
        row.className = "history-row";
        const meta = document.createElement("div");
        const title = document.createElement("strong");
        title.textContent = `Version ${revision.version} · ${revision.action}${revision.note ? ` — ${revision.note}` : ""}`;
        const small = document.createElement("small");
        small.textContent = `${new Date(revision.createdAt).toLocaleString()} · ${revision.actor || "Admin"}`;
        meta.append(title, small);

        const restore = document.createElement("button");
        restore.type = "button";
        restore.className = "button sm secondary";
        restore.textContent = "Restore to draft";
        restore.onclick = async () => {
          if (!confirm(`Restore version ${revision.version} into the draft?`)) return;
          await api("/api/admin/rollback", {
            method: "POST",
            headers: { "content-type": "application/json" },
            body: JSON.stringify({ revisionId: revision.id })
          });
          await loadContent();
          await showView("content");
          notify(`Version ${revision.version} restored to draft.`);
        };
        row.append(meta, restore);
        root.append(row);
      });
    }

    if (actRoot) {
      const actTitle = document.createElement("h3");
      actTitle.textContent = "Recent activity log";
      actRoot.append(actTitle);
      if (!activity.length) {
        const empty = document.createElement("p");
        empty.className = "empty-state";
        empty.textContent = "No activity recorded yet.";
        actRoot.append(empty);
      } else {
        activity.forEach((ev) => {
          const row = document.createElement("div");
          row.className = "history-row";
          const meta = document.createElement("div");
          const strong = document.createElement("strong");
          strong.textContent = ev.details || ev.action;
          const small = document.createElement("small");
          small.textContent = `${new Date(ev.createdAt).toLocaleString()} · ${ev.actor || "Admin"}`;
          meta.append(strong, small);
          row.append(meta);
          actRoot.append(row);
        });
      }
    }
  } catch (error) {
    root.replaceChildren();
    notify(`Could not load version history: ${error.message}`, true);
  }
}

async function saveDraft() {
  if (!state.draft || state.saving) return;
  setBusy(true, "Saving draft…");
  clearNotice();

  try {
    const result = await api("/api/admin/content", {
      method: "PUT",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ content: state.draft })
    });

    markDirty(false);
    if ($("#save-status")) {
      $("#save-status").textContent = result.draftUpdatedAt
        ? `Draft saved ${new Date(result.draftUpdatedAt).toLocaleTimeString()}`
        : "Draft saved";
    }
    notify("Draft saved securely. Live site changes only after publishing.");
  } catch (error) {
    notify(error.message, true);
  } finally {
    setBusy(false);
  }
}

async function publish() {
  if (!state.draft || state.saving) return;
  const note = prompt("Publish this version to the live website?\n\nOptional version note (e.g. “Updated spring pricing”):", "");
  if (note === null) return;

  setBusy(true, "Publishing…");
  clearNotice();

  try {
    await api("/api/admin/content", {
      method: "PUT",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ content: state.draft })
    });

    const result = await api("/api/admin/publish", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ note })
    });

    state.publishedVersion = result.publishedVersion ?? state.publishedVersion;
    state.published = structuredClone(state.draft);
    markDirty(false);
    if ($("#save-status")) {
      $("#save-status").textContent = `Published version ${state.publishedVersion}`;
    }
    notify(`CMS version ${state.publishedVersion} published live across all pages.`);
    if (state.currentView === "history") await renderHistory();
    if (state.currentView === "preview") renderDiffSummary();
  } catch (error) {
    notify(error.message, true);
  } finally {
    setBusy(false);
  }
}

async function discardDraft() {
  if (!confirm("Discard all unsaved or unpublished draft edits and revert to the live published version?")) return;
  setBusy(true, "Reverting…");
  try {
    await api("/api/admin/discard-draft", { method: "POST", headers: { "content-type": "application/json" }, body: "{}" });
    await loadContent();
    notify("Draft reverted to the last published version.");
  } catch (error) {
    notify(error.message, true);
  } finally {
    setBusy(false);
  }
}

async function loadContent() {
  setBusy(true, "Loading content…");
  clearNotice();

  try {
    const result = await api("/api/admin/content");
    if (!result.draft || typeof result.draft !== "object") {
      throw new Error("The admin API response did not contain a draft.");
    }

    state.draft = result.draft;
    state.published = result.published || null;
    ensureDraftShape(state.draft);
    state.publishedVersion = Number(result.publishedVersion || 0);
    markDirty(false);

    buildFieldGroups($("#content-fields"), FIELD_GROUPS.content);
    buildFieldGroups($("#appearance-fields"), FIELD_GROUPS.appearance);
    renderPricing();
    renderFaqs();
    renderTestimonials();
    renderCustomPages();

    if ($("#save-status")) {
      $("#save-status").textContent = `Published v${state.publishedVersion}`;
    }
    if ($("#signed-in-as")) {
      $("#signed-in-as").textContent = result.actor ? `Signed in as ${result.actor}` : "Access verified";
    }

    api("/api/admin/inquiries").then((res) => {
      const count = (res.inquiries || []).filter((i) => i.status === "new").length;
      const badge = $("#inquiry-badge");
      if (badge) { badge.textContent = String(count); badge.hidden = count === 0; }
    }).catch(() => {});
  } catch (error) {
    if ($("#save-status")) $("#save-status").textContent = "Could not load content";
    if ($("#signed-in-as")) $("#signed-in-as").textContent = "Access check failed";
    notify(`Could not load dashboard content: ${error.message}`, true);
  } finally {
    setBusy(false);
  }
}

async function showView(viewName) {
  const target = $(`#view-${viewName}`);
  if (!target) return;
  state.currentView = viewName;

  $$(".view").forEach((view) => view.classList.toggle("active", view.id === `view-${viewName}`));
  $$(".nav-button").forEach((button) => {
    const active = button.dataset.view === viewName;
    button.classList.toggle("active", active);
    button.setAttribute("aria-current", active ? "page" : "false");
  });

  const titles = {
    content: "Content & SEO",
    pricing: "Pricing & Packages",
    appearance: "Appearance & Contrast",
    faqs: "FAQs",
    testimonials: "Testimonials",
    pages: "Custom Landing Pages",
    inquiries: "Inquiries",
    preview: "Full-Site Draft Preview",
    history: "History & Backups"
  };

  if ($("#view-title")) $("#view-title").textContent = titles[viewName] || "Dashboard";

  if (viewName === "preview") {
    updatePreviewPageOptions();
    loadPreviewFrame();
    renderDiffSummary();
  }
  if (viewName === "faqs") renderFaqs();
  if (viewName === "testimonials") renderTestimonials();
  if (viewName === "pages") renderCustomPages();
  if (viewName === "inquiries") await renderInquiries();
  if (viewName === "history") await renderHistory();
}

function wireDashboardEvents() {
  $$(".nav-button").forEach((button) => {
    button.addEventListener("click", () => showView(button.dataset.view));
  });

  $("#save-draft")?.addEventListener("click", saveDraft);
  $("#publish")?.addEventListener("click", publish);
  $("#discard-draft")?.addEventListener("click", discardDraft);
  $("#faq-page")?.addEventListener("change", renderFaqs);
  $("#refresh-inquiries")?.addEventListener("click", renderInquiries);

  $("#add-faq")?.addEventListener("click", () => {
    if (!state.draft) return;
    const page = $("#faq-page")?.value || "home";
    if (!state.draft.faqs) state.draft.faqs = {};
    if (!Array.isArray(state.draft.faqs[page])) state.draft.faqs[page] = [];
    state.draft.faqs[page].push({ question: "", answer: "" });
    markDirty(true);
    renderFaqs();
  });

  $("#add-testimonial")?.addEventListener("click", () => {
    if (!state.draft) return;
    state.draft.testimonials.managedItems.push({ name: "", rating: 5, quote: "", visible: true });
    markDirty(true);
    renderTestimonials();
  });

  $("#import-testimonials")?.addEventListener("click", async () => {
    if (!state.draft) return;
    const csvUrl = state.draft.links?.testimonialsCsvUrl || DEFAULT_FALLBACKS.links.testimonialsCsvUrl;
    try {
      const res = await api("/api/admin/import-testimonials", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ csvUrl })
      });
      if (!res.items || !res.items.length) {
        notify("No testimonials found in the Google Sheet CSV.");
        return;
      }
      state.draft.testimonials.managedItems = res.items;
      markDirty(true);
      renderTestimonials();
      notify(`Imported ${res.items.length} testimonials from Google Sheets into your draft.`);
    } catch (error) {
      notify(error.message, true);
    }
  });

  $("#add-custom-page")?.addEventListener("click", () => {
    if (!state.draft) return;
    const num = (state.draft.customPages?.length || 0) + 1;
    state.draft.customPages.push({
      slug: `lincoln-service-${num}`,
      enabled: false,
      showInFooter: false,
      showPackages: true,
      title: "Home Wi‑Fi & Tech Help",
      metaDescription: "Patient, plain-language home tech security in Placer County.",
      intro: "In-person, flat-price help keeping your home network, computers, and phones safe.",
      bulletsHeading: "What I can help with",
      bullets: ["Lock down your home Wi‑Fi", "Protect your computers and phones"],
      bodyHeading: "Why work with Tyler",
      bodyCopy: "I explain every change in plain language and never ask for your passwords."
    });
    markDirty(true);
    renderCustomPages();
  });

  $("#preview-page-select")?.addEventListener("change", loadPreviewFrame);

  $$("[data-vp]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.previewViewport = btn.dataset.vp;
      const frame = $("#site-preview-frame");
      if (frame) {
        frame.classList.remove("tablet", "mobile");
        if (state.previewViewport !== "desktop") frame.classList.add(state.previewViewport);
      }
      $$("[data-vp]").forEach((b) => {
        b.className = b.dataset.vp === state.previewViewport ? "button sm secondary" : "button sm ghost";
      });
    });
  });

  $$("[data-jump]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const frame = $("#site-preview-frame");
      if (frame?.contentWindow) {
        frame.contentWindow.postMessage({ type: "NCC_CMS_SCROLL", target: btn.dataset.jump }, window.location.origin);
      }
    });
  });

  window.addEventListener("message", (event) => {
    if (event.origin !== window.location.origin) return;
    if (event.data?.type === "NCC_CMS_PREVIEW_READY") {
      state.previewReady = true;
      pushPreview();
    }
  });

  $("#export-json")?.addEventListener("click", () => {
    if (!state.draft) return;
    const blob = new Blob([JSON.stringify(state.draft, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `nelsoncybercare-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  });

  $("#import-json")?.addEventListener("change", async (ev) => {
    const file = ev.target.files?.[0];
    if (!file) return;
    try {
      const parsed = JSON.parse(await file.text());
      if (!parsed || parsed.schemaVersion !== 1 || !parsed.business || !parsed.pages) {
        throw new Error("Invalid backup file.");
      }
      state.draft = parsed;
      ensureDraftShape(state.draft);
      markDirty(true);
      buildFieldGroups($("#content-fields"), FIELD_GROUPS.content);
      buildFieldGroups($("#appearance-fields"), FIELD_GROUPS.appearance);
      renderPricing();
      renderFaqs();
      renderTestimonials();
      renderCustomPages();
      notify("Backup loaded into draft. Review in Preview and click Save draft or Publish when ready.");
    } catch (error) {
      notify(error.message, true);
    } finally {
      ev.target.value = "";
    }
  });

  window.addEventListener("keydown", (ev) => {
    if ((ev.ctrlKey || ev.metaKey) && ev.key.toLowerCase() === "s") {
      ev.preventDefault();
      saveDraft();
    }
  });

  window.addEventListener("beforeunload", (ev) => {
    if (state.dirty) {
      ev.preventDefault();
      ev.returnValue = "";
    }
  });
}

wireDashboardEvents();
loadContent();