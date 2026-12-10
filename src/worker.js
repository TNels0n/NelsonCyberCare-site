import { createRemoteJWKSet, jwtVerify } from "jose";
import { DEFAULT_CONTENT } from "./default-content.js";

const MAX_CONTENT_BYTES = 512 * 1024;
const JWKS_BY_ISSUER = new Map();

function json(data, status = 200, extraHeaders = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "content-type": "application/json; charset=utf-8",
      "cache-control": "no-store",
      "x-content-type-options": "nosniff",
      "referrer-policy": "same-origin",
      ...extraHeaders
    }
  });
}

function error(message, status = 400) {
  return json({ error: message }, status);
}

function escapeHtml(value) {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function getJwks(issuer) {
  if (!JWKS_BY_ISSUER.has(issuer)) {
    const url = new URL("/cdn-cgi/access/certs", issuer);
    JWKS_BY_ISSUER.set(issuer, createRemoteJWKSet(url));
  }
  return JWKS_BY_ISSUER.get(issuer);
}

async function authenticateAdmin(request, env) {
  const issuer = String(env.ACCESS_TEAM_DOMAIN || "").replace(/\/$/, "");
  const allowedEmails = String(env.ADMIN_EMAILS || "")
    .split(",")
    .map((email) => email.trim().toLowerCase())
    .filter(Boolean);
  const audienceValues = String(env.ACCESS_AUD || "")
    .split(",")
    .map((value) => value.trim())
    .filter(Boolean);
  const token = request.headers.get("cf-access-jwt-assertion");

  if (!issuer || allowedEmails.length === 0 || audienceValues.length === 0 || !token) {
    return null;
  }

  try {
    const issuerUrl = new URL(issuer);
    if (issuerUrl.protocol !== "https:") return null;

    const { payload } = await jwtVerify(token, getJwks(issuer), {
      issuer,
      audience: audienceValues.length === 1 ? audienceValues[0] : audienceValues
    });

    const email = String(payload.email || "").trim().toLowerCase();
    if (!email || !allowedEmails.includes(email)) return null;
    return email;
  } catch {
    return null;
  }
}

function sameOrigin(request) {
  const origin = request.headers.get("origin");
  if (!origin) return false;
  try {
    return new URL(origin).origin === new URL(request.url).origin;
  } catch {
    return false;
  }
}

async function readJson(request) {
  const contentType = request.headers.get("content-type") || "";
  if (!contentType.toLowerCase().includes("application/json")) {
    throw new Error("Send this request as application/json.");
  }
  const declaredLength = Number(request.headers.get("content-length") || 0);
  if (declaredLength > MAX_CONTENT_BYTES) throw new Error("The submitted content is too large.");
  const text = await request.text();
  if (new TextEncoder().encode(text).length > MAX_CONTENT_BYTES) {
    throw new Error("The submitted content is too large.");
  }
  try {
    return JSON.parse(text);
  } catch {
    throw new Error("The request body is not valid JSON.");
  }
}

function validateContent(value) {
  if (!value || typeof value !== "object" || Array.isArray(value)) return false;
  if (value.schemaVersion !== 1) return false;
  if (!value.business || !value.theme || !value.pages || !value.pricing || !value.faqs) return false;
  if (Array.isArray(value.customPages)) {
    for (const page of value.customPages) {
      if (!page || typeof page.slug !== "string" || !/^[a-z0-9-]+$/.test(page.slug)) {
        return false;
      }
    }
  }
  return true;
}

async function ensureContentRow(db) {
  const now = new Date().toISOString();
  await db.prepare(`
    INSERT OR IGNORE INTO cms_content
      (id, draft_json, published_json, draft_updated_at, published_at, published_version, updated_by)
    VALUES (1, ?, NULL, ?, NULL, 0, 'system')
  `).bind(JSON.stringify(DEFAULT_CONTENT), now).run();
  return db.prepare("SELECT * FROM cms_content WHERE id = 1").first();
}

function parseCsv(text) {
  const rows = [];
  let row = [];
  let field = "";
  let inQuotes = false;

  for (let i = 0; i < text.length; i++) {
    const c = text.charAt(i);
    if (inQuotes) {
      if (c === '"') {
        if (text.charAt(i + 1) === '"') {
          field += '"';
          i++;
        } else {
          inQuotes = false;
        }
      } else {
        field += c;
      }
    } else if (c === '"') {
      inQuotes = true;
    } else if (c === ",") {
      row.push(field);
      field = "";
    } else if (c === "\n") {
      row.push(field);
      rows.push(row);
      row = [];
      field = "";
    } else if (c !== "\r") {
      field += c;
    }
  }
  if (field.length || row.length) {
    row.push(field);
    rows.push(row);
  }
  return rows;
}

async function adminApi(request, env, actor, pathname) {
  if (!env.DB) return error("The content database is not configured yet.", 503);

  if (request.method === "GET" && pathname === "/api/admin/content") {
    const row = await ensureContentRow(env.DB);
    return json({
      draft: JSON.parse(row.draft_json),
      published: row.published_json ? JSON.parse(row.published_json) : null,
      draftUpdatedAt: row.draft_updated_at,
      publishedAt: row.published_at,
      publishedVersion: row.published_version,
      actor
    });
  }

  if (request.method === "PUT" && pathname === "/api/admin/content") {
    if (!sameOrigin(request)) return error("Request origin could not be verified.", 403);
    let body;
    try { body = await readJson(request); } catch (err) { return error(err.message, 400); }
    if (!validateContent(body.content)) return error("The content structure is invalid (check custom page slugs).", 422);

    const row = await ensureContentRow(env.DB);
    const now = new Date().toISOString();
    await env.DB.batch([
      env.DB.prepare(`UPDATE cms_content SET draft_json = ?, draft_updated_at = ?, updated_by = ? WHERE id = 1`)
        .bind(JSON.stringify(body.content), now, actor),
      env.DB.prepare(`INSERT INTO cms_activity (action, actor_email, details, created_at) VALUES ('save_draft', ?, 'Draft content updated', ?)`)
        .bind(actor, now)
    ]);
    return json({ ok: true, draftUpdatedAt: now, publishedVersion: row.published_version });
  }

  if (request.method === "POST" && pathname === "/api/admin/publish") {
    if (!sameOrigin(request)) return error("Request origin could not be verified.", 403);
    let body = {};
    try { body = await readJson(request); } catch {}
    const note = String(body.note || "").trim().slice(0, 160);
    const row = await ensureContentRow(env.DB);
    const nextVersion = Number(row.published_version || 0) + 1;
    const now = new Date().toISOString();
    const detailText = note ? `Published version ${nextVersion}: ${note}` : `Published version ${nextVersion}`;

    try {
      await env.DB.batch([
        env.DB.prepare(`INSERT INTO cms_revisions (version, action, content_json, actor_email, created_at, note) VALUES (?, 'publish', ?, ?, ?, ?)`)
          .bind(nextVersion, row.draft_json, actor, now, note),
        env.DB.prepare(`UPDATE cms_content SET published_json = draft_json, published_at = ?, published_version = ?, updated_by = ? WHERE id = 1`)
          .bind(now, nextVersion, actor),
        env.DB.prepare(`INSERT INTO cms_activity (action, actor_email, details, created_at) VALUES ('publish', ?, ?, ?)`)
          .bind(actor, detailText, now)
      ]);
    } catch {
      await env.DB.batch([
        env.DB.prepare(`INSERT INTO cms_revisions (version, action, content_json, actor_email, created_at) VALUES (?, 'publish', ?, ?, ?)`)
          .bind(nextVersion, row.draft_json, actor, now),
        env.DB.prepare(`UPDATE cms_content SET published_json = draft_json, published_at = ?, published_version = ?, updated_by = ? WHERE id = 1`)
          .bind(now, nextVersion, actor),
        env.DB.prepare(`INSERT INTO cms_activity (action, actor_email, details, created_at) VALUES ('publish', ?, ?, ?)`)
          .bind(actor, detailText, now)
      ]);
    }
    return json({ ok: true, publishedVersion: nextVersion, publishedAt: now });
  }

  if (request.method === "POST" && pathname === "/api/admin/discard-draft") {
    if (!sameOrigin(request)) return error("Request origin could not be verified.", 403);
    const row = await ensureContentRow(env.DB);
    const baseJson = row.published_json || JSON.stringify(DEFAULT_CONTENT);
    const now = new Date().toISOString();
    await env.DB.batch([
      env.DB.prepare(`UPDATE cms_content SET draft_json = ?, draft_updated_at = ?, updated_by = ? WHERE id = 1`)
        .bind(baseJson, now, actor),
      env.DB.prepare(`INSERT INTO cms_activity (action, actor_email, details, created_at) VALUES ('discard_draft', ?, 'Reverted draft to published version', ?)`)
        .bind(actor, now)
    ]);
    return json({ ok: true, draft: JSON.parse(baseJson), draftUpdatedAt: now });
  }

  if (request.method === "GET" && pathname === "/api/admin/revisions") {
    let revisions = [];
    try {
      const rows = await env.DB.prepare(`
        SELECT id, version, action, note, actor_email AS actor, created_at AS createdAt
        FROM cms_revisions ORDER BY id DESC LIMIT 50
      `).all();
      revisions = rows.results || [];
    } catch {
      const rows = await env.DB.prepare(`
        SELECT id, version, action, actor_email AS actor, created_at AS createdAt
        FROM cms_revisions ORDER BY id DESC LIMIT 50
      `).all();
      revisions = rows.results || [];
    }

    const activityRows = await env.DB.prepare(`
      SELECT id, action, actor_email AS actor, details, created_at AS createdAt
      FROM cms_activity ORDER BY id DESC LIMIT 40
    `).all();

    return json({ revisions, activity: activityRows.results || [] });
  }

  if (request.method === "POST" && pathname === "/api/admin/rollback") {
    if (!sameOrigin(request)) return error("Request origin could not be verified.", 403);
    let body;
    try { body = await readJson(request); } catch (err) { return error(err.message, 400); }
    const revisionId = Number(body.revisionId);
    if (!Number.isInteger(revisionId) || revisionId < 1) return error("Choose a valid revision.", 400);

    const revision = await env.DB.prepare("SELECT * FROM cms_revisions WHERE id = ?").bind(revisionId).first();
    if (!revision) return error("That revision could not be found.", 404);
    const content = JSON.parse(revision.content_json);
    const now = new Date().toISOString();
    await env.DB.batch([
      env.DB.prepare("UPDATE cms_content SET draft_json = ?, draft_updated_at = ?, updated_by = ? WHERE id = 1")
        .bind(JSON.stringify(content), now, actor),
      env.DB.prepare("INSERT INTO cms_activity (action, actor_email, details, created_at) VALUES ('rollback_to_draft', ?, ?, ?)")
        .bind(actor, `Restored revision ${revisionId} as a draft`, now)
    ]);
    return json({ ok: true, restoredRevisionId: revisionId, draftUpdatedAt: now });
  }

  if (request.method === "POST" && pathname === "/api/admin/import-testimonials") {
    if (!sameOrigin(request)) return error("Request origin could not be verified.", 403);
    let body = {};
    try { body = await readJson(request); } catch (err) { return error(err.message, 400); }
    const csvUrl = String(body.csvUrl || "").trim();
    if (!csvUrl.startsWith("https://docs.google.com/")) {
      return error("Provide a valid published Google Sheets CSV URL (https://docs.google.com/...).", 400);
    }

    const res = await fetch(csvUrl);
    if (!res.ok) return error("Could not download the Google Sheet CSV.", 502);
    const text = await res.text();
    const rows = parseCsv(text);
    rows.shift();
    const items = rows
      .filter((r) => r.length >= 3 && r[2] && r[2].trim())
      .reverse()
      .map((r) => ({
        name: String(r[0] || "").trim(),
        rating: Math.max(1, Math.min(5, parseInt(r[1], 10) || 5)),
        quote: String(r[2] || "").trim(),
        visible: true
      }));

    return json({ items });
  }

  if (request.method === "GET" && pathname === "/api/admin/inquiries") {
    try {
      const rows = await env.DB.prepare(`
        SELECT id, name, phone, email, package, message, status, notes, created_at AS createdAt, updated_at AS updatedAt
        FROM cms_inquiries ORDER BY id DESC LIMIT 100
      `).all();
      return json({ inquiries: rows.results || [] });
    } catch {
      return json({ inquiries: [], migrationRequired: true });
    }
  }

  if (request.method === "PATCH" && pathname.startsWith("/api/admin/inquiries/")) {
    if (!sameOrigin(request)) return error("Request origin could not be verified.", 403);
    const id = Number(pathname.split("/").pop());
    if (!Number.isInteger(id) || id < 1) return error("Invalid inquiry ID.", 400);

    let body;
    try { body = await readJson(request); } catch (err) { return error(err.message, 400); }
    const allowedStatuses = ["new", "replied", "booked", "archived"];
    const status = allowedStatuses.includes(body.status) ? body.status : "new";
    const notes = String(body.notes ?? "").slice(0, 2000);
    const now = new Date().toISOString();

    await env.DB.prepare(`UPDATE cms_inquiries SET status = ?, notes = ?, updated_at = ? WHERE id = ?`)
      .bind(status, notes, now, id).run();
    return json({ ok: true });
  }

  if (request.method === "DELETE" && pathname.startsWith("/api/admin/inquiries/")) {
    if (!sameOrigin(request)) return error("Request origin could not be verified.", 403);
    const id = Number(pathname.split("/").pop());
    if (!Number.isInteger(id) || id < 1) return error("Invalid inquiry ID.", 400);
    await env.DB.prepare(`DELETE FROM cms_inquiries WHERE id = ?`).bind(id).run();
    return json({ ok: true });
  }

  return error("Admin API route not found.", 404);
}

function addAdminHeaders(response) {
  const headers = new Headers(response.headers);
  headers.set("cache-control", "no-store");
  headers.set("x-content-type-options", "nosniff");
  headers.set("referrer-policy", "same-origin");
  headers.set("x-frame-options", "DENY");
  headers.set("permissions-policy", "camera=(), microphone=(), geolocation=()");
  if ((headers.get("content-type") || "").includes("text/html")) {
    headers.set(
      "content-security-policy",
      "default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' data:; frame-src 'self'; connect-src 'self'; object-src 'none'; base-uri 'none'; frame-ancestors 'none'; form-action 'self'"
    );
  }
  return new Response(response.body, { status: response.status, statusText: response.statusText, headers });
}

async function serveAdminAsset(request, env) {
  if (!env.ASSETS) return error("Static asset binding is not configured.", 503);
  if (request.method !== "GET" && request.method !== "HEAD") {
    return error("Method not allowed.", 405);
  }
  const response = await env.ASSETS.fetch(request);
  return addAdminHeaders(response);
}

function renderCustomPageHtml(page, content, slug) {
  const phone = content.business?.phone || "916-663-8327";
  const phoneDigits = phone.replace(/\D/g, "");
  const telHref = phoneDigits ? `tel:${phoneDigits.length === 10 ? "+1" : "+"}${phoneDigits}` : "tel:+19166638327";
  const businessName = content.business?.name || "Nelson Cyber Care";
  const packages = Array.isArray(content.pricing?.packages) ? content.pricing.packages : [];
  const bullets = Array.isArray(page.bullets) ? page.bullets.filter(Boolean) : [];
  const paragraphs = String(page.bodyCopy || "").split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean);
  const faqs = Array.isArray(page.faqs) ? page.faqs.filter((f) => f && f.question && f.answer) : [];
  const theme = content.theme || {};
  const allowedFonts = ["Atkinson Hyperlegible", "Arial", "Verdana", "Tahoma"];
  const font = allowedFonts.includes(theme.fontFamily) ? theme.fontFamily : "Atkinson Hyperlegible";

  const colorVars = [
    ["background", "--bg"], ["surface", "--surface"], ["ink", "--ink"],
    ["muted", "--muted"], ["brand", "--brand"], ["accent", "--accent"]
  ]
    .filter(([k]) => typeof theme[k] === "string" && /^#[0-9a-fA-F]{6}$/.test(theme[k]))
    .map(([k, prop]) => `${prop}:${theme[k]}`)
    .join(";");

  const packagesHtml = page.showPackages && packages.length
    ? `<section class="band page"><div class="wrap"><h2>Packages</h2><div class="prices">${packages
        .map((pkg) => `<div><h3>${escapeHtml(pkg.name)}</h3><div class="price">$${Number(pkg.price)}</div><p>${escapeHtml(pkg.summary || "")}</p></div>`)
        .join("")}</div><p class="note">Every visit is in person. Travel fee: $${Number(content.pricing?.travelFee ?? 10)} for homes ${Number(content.pricing?.travelMiles ?? 10)} or more miles from Lincoln, CA.</p></div></section>`
    : "";

  const bulletsHtml = bullets.length
    ? `<section class="page"><div class="wrap"><h2>${escapeHtml(page.bulletsHeading || "What’s included")}</h2><ul>${bullets.map((b) => `<li>${escapeHtml(b)}</li>`).join("")}</ul></div></section>`
    : "";

  const bodyHtml = paragraphs.length
    ? `<section class="${bullets.length ? "band " : ""}page"><div class="wrap"><h2>${escapeHtml(page.bodyHeading || "How it works")}</h2>${paragraphs.map((p) => `<p>${escapeHtml(p)}</p>`).join("")}</div></section>`
    : "";

  const faqsHtml = faqs.length
    ? `<section class="band page"><div class="wrap"><h2>Common questions</h2><div class="faq">${faqs.map((f) => `<details><summary>${escapeHtml(f.question)}</summary><p>${escapeHtml(f.answer)}</p></details>`).join("")}</div></div></section>`
    : "";

  const banner = content.announcement;
  const bannerHtml = banner?.enabled && banner?.text
    ? `<div id="cms-announcement" class="site-banner ${escapeHtml(banner.style || "brand")}"><div class="wrap"><span>${escapeHtml(banner.text)}</span>${banner.linkText && banner.linkUrl ? ` <a class="banner-link" href="${escapeHtml(banner.linkUrl)}">${escapeHtml(banner.linkText)}</a>` : ""}</div></div>`
    : "";

  return `<!DOCTYPE html>
<html lang="en" style="${escapeHtml(colorVars)}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escapeHtml(page.title)} | ${escapeHtml(businessName)}</title>
<meta name="description" content="${escapeHtml(page.metaDescription || page.intro || "")}">
<link rel="canonical" href="https://nelsoncybercare.com/${escapeHtml(slug)}">
<meta name="theme-color" content="#07131d">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="icon" href="/favicon.ico" sizes="any">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Atkinson+Hyperlegible:wght@400;700&display=swap" rel="stylesheet">
<script>document.documentElement.dataset.theme = "light";</script>
<link rel="stylesheet" href="/styles.css">
</head>
<body style="font-family:&quot;${escapeHtml(font)}&quot;,Verdana,Tahoma,sans-serif">
${bannerHtml}
<header>
  <div class="wrap">
    <a class="logo" href="/">${escapeHtml(businessName)}</a>
    <a class="tel" href="${escapeHtml(telHref)}">Call or text ${escapeHtml(phone)}</a>
  </div>
</header>
<nav class="tabs" aria-label="Main menu"><div class="wrap">
  <a href="/#home">Home</a>
  <a href="/#about">About</a>
  <a href="/#packages">Packages</a>
  <a href="/#faq">FAQ</a>
  <a href="/#booking" class="cta">Booking</a>
</div></nav>
<main>
  <section class="band page">
    <div class="wrap">
      <h1 id="cp-title">${escapeHtml(page.title)}</h1>
      <p class="lead" id="cp-intro">${escapeHtml(page.intro || "")}</p>
      <div class="actions"><a class="btn" href="/#booking">Book a visit</a><a class="btn alt" href="${escapeHtml(telHref)}">Call or text ${escapeHtml(phone)}</a></div>
    </div>
  </section>
  ${bulletsHtml}
  ${packagesHtml}
  ${bodyHtml}
  ${faqsHtml}
  <section class="page">
    <div class="wrap">
      <h2>Ready to book?</h2>
      <p>Pick a time online, or call or text. I reply within one business day. Every visit is in person, at your home, and you always type your own passwords.</p>
      <div class="actions"><a class="btn" href="/#booking">Book a visit</a><a class="btn alt" href="${escapeHtml(telHref)}">Call or text ${escapeHtml(phone)}</a></div>
    </div>
  </section>
</main>
<footer>
  <div class="wrap">
    <p class="footlinks"><a href="/">Home</a> <a href="/doorbell-installation-lincoln-ca">Ring doorbell installation</a> <a href="/home-tech-help-lincoln-ca">Home tech help</a></p>
    <p>${escapeHtml(content.footer?.copyright || "© 2026 Nelson Cyber Care. Tyler Nelson. Lincoln, CA.")}</p>
    <p>${escapeHtml(content.footer?.disclaimer || "Nelson Cyber Care is an independent business and is not affiliated with or endorsed by the U.S. Marine Corps or the Department of Defense.")}</p>
  </div>
</footer>
<script>
if (window.parent !== window && new URLSearchParams(location.search).get("cms-preview") === "1") {
  window.addEventListener("message", function (ev) {
    if (ev.origin !== location.origin || !ev.data || ev.data.type !== "NCC_CMS_PREVIEW") return;
    var pages = ev.data.content && ev.data.content.customPages;
    if (!Array.isArray(pages)) return;
    var match = pages.find(function (p) { return p && p.slug === ${JSON.stringify(slug)}; });
    if (!match) return;
    var t = document.getElementById("cp-title");
    var i = document.getElementById("cp-intro");
    if (t && match.title) t.textContent = match.title;
    if (i && typeof match.intro === "string") i.textContent = match.intro;
  });
  window.parent.postMessage({ type: "NCC_CMS_PREVIEW_READY" }, location.origin);
}
</script>
</body>
</html>`;
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const path = url.pathname;

    if (path.startsWith("/api/admin")) {
      const actor = await authenticateAdmin(request, env);
      if (!actor) return error("Admin access required.", 401);
      try {
        return await adminApi(request, env, actor, path);
      } catch {
        return error("The admin request could not be completed. Check the database migration and Worker bindings.", 503);
      }
    }

    if (path === "/admin" || path.startsWith("/admin/")) {
      const actor = await authenticateAdmin(request, env);
      if (!actor) return error("Admin access required.", 401);
      return serveAdminAsset(request, env);
    }

    if (path === "/api/site-content" && request.method === "GET") {
      if (!env.DB) return error("The content service is not configured yet.", 503);
      try {
        const row = await ensureContentRow(env.DB);
        const published = row.published_json ? JSON.parse(row.published_json) : DEFAULT_CONTENT;
        return json(published, 200, { "cache-control": "public, max-age=60" });
      } catch {
        return error("The public content service is not ready yet.", 503);
      }
    }

    if (path === "/api/inquiry" && request.method === "POST") {
      if (!env.DB) return error("Database unavailable.", 503);
      if (!sameOrigin(request)) return error("Origin mismatch.", 403);
      let body;
      try { body = await readJson(request); } catch (err) { return error(err.message, 400); }
      if (body.gotcha) return json({ ok: true });
      const name = String(body.name || "").trim().slice(0, 120);
      const phone = String(body.phone || "").trim().slice(0, 60);
      const email = String(body.email || "").trim().slice(0, 160);
      const pkg = String(body.package || "").trim().slice(0, 120);
      const message = String(body.message || "").trim().slice(0, 3000);
      if (!name || (!phone && !email)) return error("Missing required contact details.", 400);

      try {
        const now = new Date().toISOString();
        await env.DB.prepare(`
          INSERT INTO cms_inquiries (name, phone, email, package, message, status, notes, created_at, updated_at)
          VALUES (?, ?, ?, ?, ?, 'new', '', ?, ?)
        `).bind(name, phone, email, pkg, message, now, now).run();
      } catch {}
      return json({ ok: true });
    }

    if (path === "/sitemap.xml" && request.method === "GET") {
      let extraUrls = "";
      if (env.DB) {
        try {
          const row = await ensureContentRow(env.DB);
          const published = row.published_json ? JSON.parse(row.published_json) : DEFAULT_CONTENT;
          const customPages = Array.isArray(published.customPages) ? published.customPages : [];
          extraUrls = customPages
            .filter((p) => p && p.enabled && p.slug)
            .map((p) => `\n  <url><loc>https://nelsoncybercare.com/${escapeHtml(p.slug)}</loc></url>`)
            .join("");
        } catch {}
      }
      const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url><loc>https://nelsoncybercare.com/</loc></url>
  <url><loc>https://nelsoncybercare.com/doorbell-installation-lincoln-ca</loc></url>
  <url><loc>https://nelsoncybercare.com/home-tech-help-lincoln-ca</loc></url>${extraUrls}
</urlset>`;
      return new Response(xml, { headers: { "content-type": "application/xml; charset=utf-8", "cache-control": "public, max-age=300" } });
    }

    if (env.ASSETS) {
      const assetRes = await env.ASSETS.fetch(request);
      if (assetRes.status !== 404) return assetRes;
    }

    const slug = path.replace(/^\/+|\/+$/g, "");
    if (slug && /^[a-z0-9-]+$/.test(slug) && env.DB && request.method === "GET") {
      try {
        const row = await ensureContentRow(env.DB);
        const isPreview = url.searchParams.get("cms-preview") === "1" && Boolean(await authenticateAdmin(request, env));
        const content = isPreview
          ? JSON.parse(row.draft_json)
          : (row.published_json ? JSON.parse(row.published_json) : DEFAULT_CONTENT);
        const customPages = Array.isArray(content.customPages) ? content.customPages : [];
        const page = customPages.find((p) => p && p.slug === slug && (p.enabled || isPreview));
        if (page) {
          return new Response(renderCustomPageHtml(page, content, slug), {
            headers: {
              "content-type": "text/html; charset=utf-8",
              "cache-control": isPreview ? "no-store" : "public, max-age=60"
            }
          });
        }
      } catch {}
    }

    return new Response("Not found", { status: 404 });
  }
};