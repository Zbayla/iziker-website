// iziker.com Worker: serves site/ and handles the contact form (POST /api/contact).
// Recovered from the live Worker, which until now existed only in the Cloudflare dashboard.
// Bindings (wrangler.jsonc): ASSETS = site/, EMAIL = send_email to hello@iziker.com,
// CONTACT_QUEUE = messages waiting to be emailed, CONTACT_LIMIT = messages per visitor per minute.
const TO = { email: "hello@iziker.com", name: "Iziker" };
const FROM = { email: "noreply@iziker.com", name: "Iziker Website" };
const LIMITS = { name: 200, email: 320, business: 200, plan: 120, message: 8000 };
const MAX_BYTES = 64 * 1024; // a full form is far below this; anything larger is refused unread

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === "/api/contact") {
      if (request.method !== "POST") return json({ ok: false, error: "Method not allowed" }, 405);
      return handleContact(request, env);
    }
    if (url.pathname.startsWith("/films/") && request.method === "GET" && request.headers.has("range")) return serveRange(request, env);
    return env.ASSETS.fetch(request);
  },

  // Sends the waiting messages. A failed one is retried by the queue (see wrangler.jsonc), so a mail outage loses nothing.
  async queue(batch, env) {
    await Promise.all(batch.messages.map(async (m) => {
      try {
        await sendMail(m.body, env);
        m.ack();
      } catch (error) {
        logFailure("contact email failed, will retry", error);
        m.retry();
      }
    }));
  },
};

// iPhones only play a video when the server can send it in parts, which static assets do not do by themselves.
async function serveRange(request, env) {
  const full = await env.ASSETS.fetch(new Request(request.url));
  const ask = /^bytes=(\d*)-(\d*)$/.exec(request.headers.get("range").trim()), when = request.headers.get("if-range");
  if (full.status !== 200 || !ask || (!ask[1] && !ask[2]) || (when && when !== full.headers.get("etag"))) return full;
  const data = await full.arrayBuffer(), size = data.byteLength;
  const from = ask[1] ? Number(ask[1]) : Math.max(0, size - Number(ask[2]));
  const to = ask[1] && ask[2] ? Math.min(Number(ask[2]), size - 1) : size - 1;
  const headers = new Headers(full.headers);
  headers.set("accept-ranges", "bytes");
  headers.delete("content-length");
  if (from > to) {
    headers.set("content-range", `bytes */${size}`);
    return new Response(null, { status: 416, headers });
  }
  headers.set("content-range", `bytes ${from}-${to}/${size}`);
  return new Response(data.slice(from, to + 1), { status: 206, headers });
}

export async function handleContact(request, env) {
  if (Number(request.headers.get("content-length")) > MAX_BYTES) return json({ ok: false, error: "That message is too long." }, 413);
  if (env.CONTACT_LIMIT) {
    const { success } = await env.CONTACT_LIMIT.limit({ key: request.headers.get("cf-connecting-ip") || "unknown" });
    if (!success) return json({ ok: false, error: "Too many messages in a row. Wait a minute, or email hello@iziker.com." }, 429);
  }

  let fields;
  try {
    fields = await readFields(request);
  } catch {
    return json({ ok: false, error: "Send the form as fields, not an empty body." }, 400);
  }

  // Honeypot: real visitors never see this field.
  if (String(fields.company || "").trim()) return json({ ok: true });

  const errors = validate(fields);
  if (Object.keys(errors).length) {
    return json({ ok: false, error: "Check the highlighted fields.", errors }, 400);
  }

  const note = {
    name: fields.name.trim().replace(/\s+/g, " "),
    email: fields.email.trim(),
    business: fields.business.trim(),
    plan: String(fields.plan || "").trim() || "Not sure yet",
    message: fields.message.trim(),
  };

  // Normal path: store the message and answer at once; queue() emails it seconds later.
  if (env.CONTACT_QUEUE) {
    try {
      await env.CONTACT_QUEUE.send(note);
      return json({ ok: true });
    } catch (error) {
      logFailure("contact queue unavailable, sending directly", error);
    }
  }
  try {
    await sendMail(note, env);
    return json({ ok: true });
  } catch (error) {
    logFailure("contact email failed", error);
    return json({ ok: false, error: "The note could not be sent. Try again, or email hello@iziker.com." }, 502);
  }
}

function sendMail({ name, email, business, plan, message }, env) {
  const text = [`Name: ${name}`, `Email: ${email}`, `Business: ${business}`, `Plan: ${plan}`, "", message].join("\n");
  const html = `<p><strong>Name:</strong> ${esc(name)}</p>
<p><strong>Email:</strong> ${esc(email)}</p>
<p><strong>Business:</strong> ${esc(business)}</p>
<p><strong>Plan:</strong> ${esc(plan)}</p>
<p><strong>Message:</strong></p>
<p>${esc(message).replace(/\n/g, "<br>")}</p>`;
  return env.EMAIL.send({ to: TO, from: FROM, replyTo: { email, name }, subject: `Iziker · ${name}`, text, html });
}

// Never logs what the visitor wrote.
function logFailure(what, error) {
  console.error(what, (error && error.code) || "", error instanceof Error ? error.message : "");
}

export function validate(fields) {
  const errors = {};
  const get = (k) => (typeof fields[k] === "string" ? fields[k].trim() : "");
  const name = get("name"), email = get("email"), business = get("business"), plan = get("plan"), message = get("message");
  if (name.length < 2 || name.length > LIMITS.name) errors.name = "Add your name.";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > LIMITS.email) errors.email = "That email doesn’t look complete.";
  if (!business || business.length > LIMITS.business) errors.business = "Choose a business type.";
  if (plan.length > LIMITS.plan) errors.plan = "That plan name is too long.";
  if (message.length < 20 || message.length > LIMITS.message) errors.message = "Give it at least a sentence, so the reply can be specific.";
  return errors;
}

async function readFields(request) {
  if ((request.headers.get("content-type") || "").includes("application/json")) {
    const body = await request.json();
    if (!body || typeof body !== "object") throw new Error("bad json");
    return body;
  }
  const form = await request.formData();
  return Object.fromEntries(["name", "email", "business", "plan", "message", "company"].map((k) => [k, form.get(k)]));
}

function json(body, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" },
  });
}

function esc(value) {
  return String(value).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
}
