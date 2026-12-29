// iziker.com Worker: serves site/ and handles the contact form (POST /api/contact).
// Recovered from the live Worker, which until now existed only in the Cloudflare dashboard.
// Bindings (wrangler.jsonc): ASSETS = site/, EMAIL = send_email to hello@iziker.com.
const TO = { email: "hello@iziker.com", name: "Iziker" };
const FROM = { email: "noreply@iziker.com", name: "Iziker Website" };
const LIMITS = { name: 200, email: 320, business: 200, plan: 120, message: 8000 };

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === "/api/contact") {
      if (request.method !== "POST") return json({ ok: false, error: "Method not allowed" }, 405);
      return handleContact(request, env);
    }
    return env.ASSETS.fetch(request);
  },
};

export async function handleContact(request, env) {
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

  const name = fields.name.trim();
  const email = fields.email.trim();
  const business = fields.business.trim();
  const plan = String(fields.plan || "").trim() || "Not sure yet";
  const message = fields.message.trim();

  const text = [`Name: ${name}`, `Email: ${email}`, `Business: ${business}`, `Plan: ${plan}`, "", message].join("\n");
  const html = `<p><strong>Name:</strong> ${esc(name)}</p>
<p><strong>Email:</strong> ${esc(email)}</p>
<p><strong>Business:</strong> ${esc(business)}</p>
<p><strong>Plan:</strong> ${esc(plan)}</p>
<p><strong>Message:</strong></p>
<p>${esc(message).replace(/\n/g, "<br>")}</p>`;

  try {
    const result = await env.EMAIL.send({
      to: TO,
      from: FROM,
      replyTo: { email, name },
      subject: `Iziker · ${name}`,
      text,
      html,
    });
    return json({ ok: true, messageId: result && result.messageId });
  } catch (error) {
    console.error("contact email failed", (error && error.code) || "", error instanceof Error ? error.message : "");
    return json({ ok: false, error: "The note could not be sent. Try again, or email hello@iziker.com." }, 502);
  }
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
