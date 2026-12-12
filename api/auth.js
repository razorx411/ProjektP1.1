/* api/auth.js — Vercel Serverless Function for Admin Login (HMAC-SHA256 HttpOnly Cookie) */

const crypto = require("crypto");

const COOKIE_NAME = "razor_admin_session";
const MAX_AGE_SEC = 60 * 60 * 24 * 7; /* 7 days */

function getSecret() {
  return process.env.AUTH_SECRET || process.env.ADMIN_PASSWORD || "change-me-in-vercel-env";
}

function safeEqual(a, b) {
  const bufA = Buffer.from(String(a || ""), "utf8");
  const bufB = Buffer.from(String(b || ""), "utf8");
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

function signToken(username) {
  const exp = Math.floor(Date.now() / 1000) + MAX_AGE_SEC;
  const payload = Buffer.from(JSON.stringify({ u: username, exp })).toString("base64url");
  const sig = crypto.createHmac("sha256", getSecret()).update(payload).digest("base64url");
  return payload + "." + sig;
}

function verifyToken(token) {
  if (!token || typeof token !== "string" || !token.includes(".")) return false;
  const [payload, sig] = token.split(".");
  const expected = crypto.createHmac("sha256", getSecret()).update(payload).digest("base64url");
  if (!safeEqual(sig, expected)) return false;
  try {
    const data = JSON.parse(Buffer.from(payload, "base64url").toString("utf8"));
    return Boolean(data && data.exp && data.exp > Math.floor(Date.now() / 1000));
  } catch {
    return false;
  }
}

function parseCookies(header) {
  const out = {};
  if (!header) return out;
  header.split(";").forEach((part) => {
    const idx = part.indexOf("=");
    if (idx === -1) return;
    const k = part.slice(0, idx).trim();
    const v = part.slice(idx + 1).trim();
    out[k] = decodeURIComponent(v);
  });
  return out;
}

function setSessionCookie(res, value, maxAge) {
  const isProd = process.env.VERCEL === "1" || process.env.NODE_ENV === "production";
  const attrs = [
    COOKIE_NAME + "=" + encodeURIComponent(value),
    "Path=/",
    "HttpOnly",
    "SameSite=Strict",
    "Max-Age=" + maxAge
  ];
  if (isProd) attrs.push("Secure");
  res.setHeader("Set-Cookie", attrs.join("; "));
}

module.exports = async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");

  if (req.method === "GET") {
    const cookies = parseCookies(req.headers.cookie);
    const ok = verifyToken(cookies[COOKIE_NAME]);
    return res.status(200).json({ authenticated: ok });
  }

  if (req.method === "DELETE") {
    setSessionCookie(res, "", 0);
    return res.status(200).json({ ok: true });
  }

  if (req.method === "POST") {
    const expectedUser = process.env.ADMIN_USERNAME || "hafid";
    const expectedPass = process.env.ADMIN_PASSWORD;

    if (!expectedPass) {
      return res.status(503).json({
        ok: false,
        error: "ADMIN_PASSWORD is not configured in Vercel Environment Variables."
      });
    }

    let body = req.body;
    if (typeof body === "string") {
      try { body = JSON.parse(body); } catch { body = {}; }
    }
    const username = (body && body.username ? String(body.username) : "").trim();
    const password = body && body.password ? String(body.password) : "";

    if (safeEqual(username, expectedUser) && safeEqual(password, expectedPass)) {
      const token = signToken(username);
      setSessionCookie(res, token, MAX_AGE_SEC);
      return res.status(200).json({ ok: true });
    }

    return res.status(401).json({ ok: false, error: "Username atau password salah." });
  }

  return res.status(405).json({ ok: false, error: "Method not allowed" });
};
