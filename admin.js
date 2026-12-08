const state = {
  draft: null,
  publishedVersion: 0,
  currentView: "content",
  saving: false
};

const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => [...document.querySelectorAll(selector)];

const FIELD_GROUPS = {
  content: [
    {
      title: "Business details",
      fields: [
        { path: "business.name", label: "Business name" },
        { path: "business.phone", label: "Public phone number" },
        { path: "business.email", label: "Public email", type: "email" },
        { path: "business.serviceArea", label: "Service area", full: true },
        { path: "business.bookingUrl", label: "Booking page URL", type: "url", full: true },
        {
          path: "business.contactFormEndpoint",
          label: "Contact form endpoint",
          type: "url",
          full: true,
          help: "Currently connected to the homepage contact form integration."
        }
      ]
    },
    {
      title: "Homepage wording",
      fields: [
        { path: "pages.home.heroTitle", label: "Hero heading", type: "textarea", full: true },
        { path: "pages.home.heroLead", label: "Hero introduction", type: "textarea", full: true },
        { path: "pages.home.aboutHeading", label: "About heading" },
        { path: "pages.home.aboutCopy", label: "About text", type: "textarea", full: true },
        { path: "pages.home.bookingIntro", label: "Booking introduction", type: "textarea", full: true }
      ]
    },
    {
      title: "Service page wording",
      fields: [
        { path: "pages.homeTech.title", label: "Home Tech Help heading" },
        { path: "pages.homeTech.intro", label: "Home Tech Help introduction", type: "textarea", full: true },
        { path: "pages.doorbell.title", label: "Doorbell page heading" },
        { path: "pages.doorbell.intro", label: "Doorbell page introduction", type: "textarea", full: true }
      ]
    }
  ],
  appearance: [
    {
      title: "Shared color palette",
      fields: [
        { path: "theme.background", label: "Page background", type: "color" },
        { path: "theme.surface", label: "Surface / card background", type: "color" },
        { path: "theme.ink", label: "Main text", type: "color" },
        { path: "theme.muted", label: "Muted text", type: "color" },
        { path: "theme.brand", label: "Brand color", type: "color" },
        { path: "theme.accent", label: "Accent color", type: "color" },
        {
          path: "theme.fontFamily",
          label: "Font family",
          type: "select",
          options: ["Atkinson Hyperlegible", "Verdana", "Arial", "Georgia"]
        },
        { path: "theme.cyberAnimations", label: "Enable cyber animations", type: "checkbox" }
      ]
    }
  ]
};

function getPath(object, path) {
  return path.split(".").reduce((value, key) => value?.[key], object);
}

function setPath(object, path, value) {
  const keys = path.split(".");
  const last = keys.pop();
  const parent = keys.reduce((node, key) => node[key], object);
  parent[last] = value;
}

function escapeText(value) {
  return String(value ?? "");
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
  const saveButton = $("#save-draft");
  const publishButton = $("#publish");
  const status = $("#save-status");
  if (saveButton) saveButton.disabled = isBusy;
  if (publishButton) publishButton.disabled = isBusy;
  if (isBusy && status) status.textContent = label;
}

async function api(path, options = {}) {
  const response = await fetch(path, {
    credentials: "same-origin",
    ...options
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data.error || `Request failed (${response.status})`);
  }
  return data;
}

function createField(field) {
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
    if (state.currentView === "preview") renderPreview();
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

function buildFieldGroups(container, groups) {
  if (!container) return;
  container.replaceChildren();
  for (const group of groups) {
    const card = document.createElement("div");
    card.className = "card";
    const heading = document.createElement("h3");
    heading.textContent = group.title;
    const grid = document.createElement("div");
    grid.className = "field-grid";
    for (const field of group.fields) grid.append(createField(field));
    card.append(heading, grid);
    container.append(card);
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
  input.addEventListener("input", () => onChange(Number(input.value)));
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
  input.addEventListener("input", () => onChange(input.value));
  wrap.append(label, input);
  return wrap;
}

function renderPricing() {
  const root = $("#pricing-fields");
  if (!root || !state.draft) return;
  root.replaceChildren();

  const packageCard = document.createElement("div");
  packageCard.className = "card";
  const packageTitle = document.createElement("h3");
  packageTitle.textContent = "Main packages";
  const packageGrid = document.createElement("div");
  packageGrid.className = "field-grid";

  state.draft.pricing.packages.forEach((item, index) => {
    packageGrid.append(
      createTextField(`${item.name} package name`, item.name, (value) => {
        state.draft.pricing.packages[index].name = value;
      }),
      createNumberField(`${item.name} price ($)`, item.price, (value) => {
        state.draft.pricing.packages[index].price = value;
      }),
      createTextField(`${item.name} description`, item.summary, (value) => {
        state.draft.pricing.packages[index].summary = value;
      })
    );
  });
  packageCard.append(packageTitle, packageGrid);

  const otherCard = document.createElement("div");
  otherCard.className = "card";
  const otherTitle = document.createElement("h3");
  otherTitle.textContent = "Other services and add-ons";
  const otherGrid = document.createElement("div");
  otherGrid.className = "field-grid";

  state.draft.pricing.services.forEach((item, index) => {
    otherGrid.append(
      createTextField("Service name", item.name, (value) => {
        state.draft.pricing.services[index].name = value;
      }),
      createNumberField("Service price ($)", item.price, (value) => {
        state.draft.pricing.services[index].price = value;
      })
    );
  });

  state.draft.pricing.addOns.forEach((item, index) => {
    otherGrid.append(
      createTextField("Add-on name", item.name, (value) => {
        state.draft.pricing.addOns[index].name = value;
      }),
      createNumberField("Add-on price ($)", item.price, (value) => {
        state.draft.pricing.addOns[index].price = value;
      })
    );
  });
  otherCard.append(otherTitle, otherGrid);

  const travelCard = document.createElement("div");
  travelCard.className = "card";
  const travelTitle = document.createElement("h3");
  travelTitle.textContent = "Travel fee";
  const travelGrid = document.createElement("div");
  travelGrid.className = "field-grid";
  travelGrid.append(
    createNumberField("Travel fee ($)", state.draft.pricing.travelFee, (value) => {
      state.draft.pricing.travelFee = value;
    }),
    createNumberField("Distance threshold (miles)", state.draft.pricing.travelMiles, (value) => {
      state.draft.pricing.travelMiles = value;
    })
  );
  travelCard.append(travelTitle, travelGrid);

  const doorbellCard = document.createElement("div");
  doorbellCard.className = "card";
  const doorbellTitle = document.createElement("h3");
  doorbellTitle.textContent = "Ring doorbell installation";
  const doorbellGrid = document.createElement("div");
  doorbellGrid.className = "field-grid";
  doorbellGrid.append(
    createNumberField("Doorbell + installation ($)", state.draft.pricing.doorbell.withDoorbell, (value) => {
      state.draft.pricing.doorbell.withDoorbell = value;
    }),
    createNumberField("Package bundle ($)", state.draft.pricing.doorbell.packageBundle, (value) => {
      state.draft.pricing.doorbell.packageBundle = value;
    }),
    createNumberField("Installation only ($)", state.draft.pricing.doorbell.installationOnly, (value) => {
      state.draft.pricing.doorbell.installationOnly = value;
    })
  );
  doorbellCard.append(doorbellTitle, doorbellGrid);

  root.append(packageCard, otherCard, travelCard, doorbellCard);
}

function renderFaqs() {
  const pageSelect = $("#faq-page");
  const root = $("#faq-list");
  if (!pageSelect || !root || !state.draft) return;

  const page = pageSelect.value;
  root.replaceChildren();
  const items = state.draft.faqs[page] || (state.draft.faqs[page] = []);

  if (!items.length) {
    const empty = document.createElement("p");
    empty.className = "empty-state";
    empty.textContent = "No FAQs yet. Add the first question below.";
    root.append(empty);
  }

  items.forEach((item, index) => {
    const entry = document.createElement("div");
    entry.className = "faq-entry";
    const head = document.createElement("div");
    head.className = "entry-head";
    const title = document.createElement("span");
    title.textContent = `Question ${index + 1}`;
    const remove = document.createElement("button");
    remove.type = "button";
    remove.className = "remove-button";
    remove.textContent = "Remove";
    remove.addEventListener("click", () => {
      items.splice(index, 1);
      renderFaqs();
    });
    head.append(title, remove);

    const qLabel = document.createElement("label");
    qLabel.textContent = "Question";
    const qInput = document.createElement("input");
    qInput.type = "text";
    qInput.value = item.question || "";
    qInput.addEventListener("input", () => {
      item.question = qInput.value;
    });

    const aLabel = document.createElement("label");
    aLabel.textContent = "Answer";
    const aInput = document.createElement("textarea");
    aInput.value = item.answer || "";
    aInput.addEventListener("input", () => {
      item.answer = aInput.value;
    });

    entry.append(head, qLabel, qInput, aLabel, aInput);
    root.append(entry);
  });
}

function renderTestimonials() {
  const root = $("#testimonial-list");
  if (!root || !state.draft) return;
  root.replaceChildren();

  const items = state.draft.testimonials.managedItems;
  const note = document.createElement("p");
  note.className = "muted-note";
  note.textContent =
    `Current public feed: ${state.draft.testimonials.source}. ` +
    "Entries here are stored in the CMS draft and will not replace the Google Sheets feed until that integration is connected.";
  root.append(note);

  if (!items.length) {
    const empty = document.createElement("p");
    empty.className = "empty-state";
    empty.textContent = "No dashboard-managed testimonials yet.";
    root.append(empty);
  }

  items.forEach((item, index) => {
    const entry = document.createElement("div");
    entry.className = "testimonial-entry";
    const head = document.createElement("div");
    head.className = "entry-head";
    const title = document.createElement("span");
    title.textContent = `Testimonial ${index + 1}`;
    const remove = document.createElement("button");
    remove.type = "button";
    remove.className = "remove-button";
    remove.textContent = "Remove";
    remove.addEventListener("click", () => {
      items.splice(index, 1);
      renderTestimonials();
    });
    head.append(title, remove);

    entry.append(
      head,
      createTextField("Customer display name", item.name, (value) => {
        item.name = value;
      }),
      createNumberField("Star rating (1–5)", item.rating, (value) => {
        item.rating = Math.max(1, Math.min(5, value));
      })
    );

    const quoteWrap = document.createElement("div");
    quoteWrap.className = "field";
    const quoteLabel = document.createElement("label");
    quoteLabel.textContent = "Review text";
    const quote = document.createElement("textarea");
    quote.value = item.quote || "";
    quote.addEventListener("input", () => {
      item.quote = quote.value;
    });
    quoteWrap.append(quoteLabel, quote);
    entry.append(quoteWrap);
    root.append(entry);
  });
}

function renderPreview() {
  const root = $("#draft-preview");
  if (!root || !state.draft) return;
  root.replaceChildren();

  const business = state.draft.business;
  const home = state.draft.pages.home;
  const kicker = document.createElement("div");
  kicker.className = "preview-kicker";
  kicker.textContent = `${business.name} · ${business.serviceArea}`;
  const title = document.createElement("h2");
  title.textContent = home.heroTitle;
  const lead = document.createElement("p");
  lead.textContent = home.heroLead;
  const about = document.createElement("p");
  about.textContent = home.aboutCopy;
  const prices = document.createElement("div");
  prices.className = "preview-price-grid";

  state.draft.pricing.packages.forEach((item) => {
    const card = document.createElement("div");
    card.className = "preview-price";
    const name = document.createElement("b");
    name.textContent = item.name;
    const amount = document.createElement("strong");
    amount.textContent = `$${item.price}`;
    const summary = document.createElement("small");
    summary.textContent = item.summary;
    card.append(name, amount, summary);
    prices.append(card);
  });

  root.append(kicker, title, lead, about, prices);
}

async function renderHistory() {
  const root = $("#history-list");
  if (!root) return;
  root.replaceChildren();

  try {
    const { revisions } = await api("/api/admin/revisions");
    if (!revisions.length) {
      const empty = document.createElement("p");
      empty.className = "empty-state";
      empty.textContent = "No published versions yet.";
      root.append(empty);
      return;
    }

    revisions.forEach((revision) => {
      const row = document.createElement("div");
      row.className = "history-row";
      const meta = document.createElement("div");
      const title = document.createElement("strong");
      title.textContent = `Version ${revision.version} · ${revision.action}`;
      const small = document.createElement("small");
      small.textContent = `${new Date(revision.createdAt).toLocaleString()} · ${revision.actor}`;
      meta.append(title, small);

      const restore = document.createElement("button");
      restore.type = "button";
      restore.className = "button secondary";
      restore.textContent = "Restore to draft";
      restore.addEventListener("click", async () => {
        if (!confirm(`Restore version ${revision.version} into the draft? It will not publish automatically.`)) return;
        try {
          await api("/api/admin/rollback", {
            method: "POST",
            headers: { "content-type": "application/json" },
            body: JSON.stringify({ revisionId: revision.id })
          });
          await loadContent();
          await showView("content");
          notify(`Version ${revision.version} restored to draft.`);
        } catch (err) {
          notify(err.message, true);
        }
      });
      row.append(meta, restore);
      root.append(row);
    });
  } catch (err) {
    notify(err.message, true);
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
    const status = $("#save-status");
    if (status) {
      status.textContent = `Draft saved ${new Date(result.draftUpdatedAt).toLocaleTimeString()}`;
    }
    notify("Draft saved securely. The live website is not changed until you publish.");
  } catch (err) {
    notify(err.message, true);
  } finally {
    setBusy(false);
  }
}

async function publish() {
  if (!state.draft || state.saving) return;

  if (!confirm(
    "Publish this CMS version?\n\n" +
    "Supported changes will appear on the integrated public pages:\n" +
    "• Homepage\n" +
    "• Home Tech Help\n" +
    "• Doorbell Installation\n\n" +
    "Some features, including dashboard-managed testimonials and certain FAQ fields, are not connected yet."
  )) return;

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
      body: "{}"
    });

    state.publishedVersion = result.publishedVersion;
    notify(`CMS version ${result.publishedVersion} published successfully. Supported changes are now available to the integrated public pages.`);

    if (state.currentView === "history") await renderHistory();
  } catch (err) {
    notify(err.message, true);
  } finally {
    setBusy(false);
  }
}

async function loadContent() {
  setBusy(true, "Loading content…");

  try {
    const result = await api("/api/admin/content");
    state.draft = result.draft;
    state.publishedVersion = result.publishedVersion || 0;

    const signedIn = $("#signed-in-as");
    if (signedIn) signedIn.textContent = result.actor || "Authorized administrator";

    buildFieldGroups($("#content-fields"), FIELD_GROUPS.content);
    buildFieldGroups($("#appearance-fields"), FIELD_GROUPS.appearance);
    renderPricing();
    renderFaqs();
    renderTestimonials();
    renderPreview();

    const status = $("#save-status");
    if (status) status.textContent = `Published version ${state.publishedVersion}`;
  } catch (err) {
    notify(`${err.message}. Confirm the Cloudflare Access application, Worker settings, and D1 migration.`, true);
    const signedIn = $("#signed-in-as");
    if (signedIn) signedIn.textContent = "Access not verified";
  } finally {
    setBusy(false);
  }
}

async function showView(view) {
  state.currentView = view;
  $$(".nav-button").forEach((button) => {
    button.classList.toggle("active", button.dataset.view === view);
  });
  $$(".view").forEach((section) => {
    section.classList.toggle("active", section.id === `view-${view}`);
  });

  const titles = {
    content: "Content",
    pricing: "Pricing",
    appearance: "Appearance",
    faqs: "FAQs",
    testimonials: "Testimonials",
    preview: "Draft preview",
    history: "Version history"
  };
  const viewTitle = $("#view-title");
  if (viewTitle) viewTitle.textContent = titles[view] || "Dashboard";
  clearNotice();

  if (view === "pricing") renderPricing();
  if (view === "faqs") renderFaqs();
  if (view === "testimonials") renderTestimonials();
  if (view === "preview") renderPreview();
  if (view === "history") await renderHistory();
}

/* Dashboard event listeners */
$$(".nav-button").forEach((button) => {
  button.addEventListener("click", () => showView(button.dataset.view));
});

$("#save-draft")?.addEventListener("click", saveDraft);
$("#publish")?.addEventListener("click", publish);
$("#faq-page")?.addEventListener("change", renderFaqs);

$("#add-faq")?.addEventListener("click", () => {
  if (!state.draft) return;
  const page = $("#faq-page").value;
  if (!Array.isArray(state.draft.faqs[page])) state.draft.faqs[page] = [];
  state.draft.faqs[page].push({ question: "", answer: "" });
  renderFaqs();
});

$("#add-testimonial")?.addEventListener("click", () => {
  if (!state.draft) return;
  state.draft.testimonials.managedItems.push({ name: "", rating: 5, quote: "" });
  renderTestimonials();
});

loadContent();
