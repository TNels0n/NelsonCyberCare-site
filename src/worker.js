import { createRemoteJWKSet, jwtVerify } from "jose";
import { DEFAULT_CONTENT } from "./default-content.js";

const MAX_CONTENT_BYTES = 256 * 1024;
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
    if (!email || email !== expectedEmail) return null;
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

async function recordActivity(db, action, actor, details = "") {
  await db.prepare(`
    INSERT INTO cms_activity (action, actor_email, details, created_at)
    VALUES (?, ?, ?, ?)
  `).bind(action, actor, details, new Date().toISOString()).run();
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
    if (!validateContent(body.content)) return error("The content structure is invalid.", 422);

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
    const row = await ensureContentRow(env.DB);
    const nextVersion = Number(row.published_version || 0) + 1;
    const now = new Date().toISOString();
    await env.DB.batch([
      env.DB.prepare(`INSERT INTO cms_revisions (version, action, content_json, actor_email, created_at) VALUES (?, 'publish', ?, ?, ?)`)
        .bind(nextVersion, row.draft_json, actor, now),
      env.DB.prepare(`UPDATE cms_content SET published_json = draft_json, published_at = ?, published_version = ?, updated_by = ? WHERE id = 1`)
        .bind(now, nextVersion, actor),
      env.DB.prepare(`INSERT INTO cms_activity (action, actor_email, details, created_at) VALUES ('publish', ?, ?, ?)`)
        .bind(actor, `Published version ${nextVersion}`, now)
    ]);
    return json({ ok: true, publishedVersion: nextVersion, publishedAt: now });
  }

  if (request.method === "GET" && pathname === "/api/admin/revisions") {
    const rows = await env.DB.prepare(`
      SELECT id, version, action, actor_email AS actor, created_at AS createdAt
      FROM cms_revisions ORDER BY id DESC LIMIT 50
    `).all();
    return json({ revisions: rows.results || [] });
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
    headers.set("content-security-policy", "default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' data:; connect-src 'self'; object-src 'none'; base-uri 'none'; frame-ancestors 'none'; form-action 'self'");
  }
  return new Response(response.body, { status: response.status, statusText: response.statusText, headers });
}

async function serveAdminAsset(request, env) {
  if (!env.ASSETS) return error("Static asset binding is not configured.", 503);
  if (request.method !== "GET" && request.method !== "HEAD") return error("Method not allowed.", 405);

  const assetUrl = new URL(request.url);
  if (assetUrl.pathname === "/admin" || assetUrl.pathname === "/admin/") {
    assetUrl.pathname = "/admin/index.html";
  }
  const assetRequest = new Request(assetUrl.toString(), request);
  const response = await env.ASSETS.fetch(assetRequest);
  return addAdminHeaders(response);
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

    if (env.ASSETS) return env.ASSETS.fetch(request);
    return new Response("Not found", { status: 404 });
  }
};
