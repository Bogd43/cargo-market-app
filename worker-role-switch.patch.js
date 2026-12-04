// Apply this addition to the sandbox Cloudflare Worker source (the source file is not in this GitHub repo).
async function changeRole(req, env, u) {
  if (!u) return fail("Требуется авторизация.", 401);
  const b = await bodyJson(req);
  if (!b || !["customer", "driver"].includes(b.role)) {
    return fail("Выберите роль заказчика или водителя.");
  }
  // Role is stored on users, and auth() joins sessions to users, so this updates
  // the role for the existing authenticated session without changing its token.
  await env.DB.prepare("UPDATE users SET role=? WHERE id=?").bind(b.role, u.id).run();
  return json({ ok: true, role: b.role });
}

// In route(req, env, u, url), add before the fallback:
// if (url.pathname === "/api/me/role" && req.method === "POST") return changeRole(req, env, u);

// Required safety note: only use this endpoint for accounts intended to switch
// between customer and driver. If you want multi-role simultaneous accounts,
// change users.role to support 'both' and expose both capabilities explicitly.
