// Automation Buddy lead relay (Vercel function).
// The browser posts here; this forwards to the GHL inbound webhook so the
// webhook URL never ships to visitors. Set GHL_WEBHOOK_URL in Vercel.
//
// The outgoing payload is rebuilt from an allowlist per event: unknown fields
// are dropped, and tags, consent text, source and links are set here, never
// taken from the request. That keeps callers from applying arbitrary GHL tags
// (which can trigger unrelated workflows) or inventing consent wording.
const ALLOWED_HOSTS = ['services.leadconnectorhq.com', 'hooks.leadconnectorhq.com'];
const PRODUCTION_ORIGINS = ['https://thebluedotagency.com', 'https://www.thebluedotagency.com'];
const CONTACT_EVENTS = ['unlock', 'email', 'tips', 'fix-email', 'delete'];
const MAX_BYTES = 20000;
// Must match CONSENT_LABEL in src/lib/automationbuddy.js, the checkbox the visitor sees.
const CONSENT_TEXT = 'Send me Blue Dot updates too. I can unsubscribe any time.';
const MAP_LINK = 'https://thebluedotagency.com/automationbuddy';
// Real estate leads come from /agentify, so their link goes back there.
const AGENTIFY_LINK = 'https://thebluedotagency.com/agentify';
const ROUTES = ['call', 'starter'];
const BUTTON_TAGS = {
  start: 'clicked-start',
  example: 'clicked-example',
  'diy-prompt': 'copied-diy-prompt',
  'ghl-trial': 'clicked-ghl-trial',
  'ai-studio-prompt': 'clicked-ai-studio-prompt',
  'book-call': 'clicked-book-call',
};

// Best-effort limiter. Serverless instances do not share memory, so this only
// slows bursts that hit one instance; pair it with a Vercel WAF rate-limit rule
// on /api/automationbuddy-lead for a real cap.
const RATE_WINDOW_MS = 10 * 60 * 1000;
const RATE_LIMITS = {ip: 20, email: 6};
const hits = new Map();

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ok: false});
  }
  if (!allowedOrigins().includes(req.headers.origin)) {
    return res.status(403).json({ok: false});
  }
  if (!String(req.headers['content-type'] || '').startsWith('application/json')) {
    return res.status(415).json({ok: false});
  }

  const destination = webhookUrl();
  if (!destination) return res.status(503).json({ok: false, reason: 'not-configured'});

  const body = req.body;
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return res.status(400).json({ok: false});
  }
  if (JSON.stringify(body).length > MAX_BYTES) return res.status(413).json({ok: false});
  if (body.website) return res.status(200).json({ok: true}); // honeypot: quietly drop bots

  const payload = buildPayload(body);
  if (!payload) return res.status(400).json({ok: false});

  const ip = String(req.headers['x-forwarded-for'] || '')
    .split(',')[0]
    .trim();
  if (
    limited(`ip:${ip || 'unknown'}`, RATE_LIMITS.ip) ||
    (payload.email && limited(`email:${payload.email}`, RATE_LIMITS.email))
  ) {
    return res.status(429).json({ok: false});
  }

  try {
    const response = await fetch(destination, {
      method: 'POST',
      headers: {'Content-Type': 'application/json'},
      body: JSON.stringify({...payload, source: 'automationbuddy', received_at: new Date().toISOString()}),
      signal: AbortSignal.timeout(10000),
    });
    if (!response.ok) {
      console.error('Automation Buddy GHL relay failed', response.status);
      return res.status(502).json({ok: false});
    }
    return res.status(200).json({ok: true});
  } catch {
    console.error('Automation Buddy GHL relay unavailable');
    return res.status(502).json({ok: false});
  }
}

// Production domains plus this deployment's own Vercel URLs (previews),
// never every *.vercel.app site.
function allowedOrigins() {
  const own = [process.env.VERCEL_URL, process.env.VERCEL_BRANCH_URL].filter(Boolean).map((host) => `https://${host}`);
  return [...PRODUCTION_ORIGINS, ...own];
}

function webhookUrl() {
  try {
    const url = new URL(process.env.GHL_WEBHOOK_URL);
    return url.protocol === 'https:' && ALLOWED_HOSTS.includes(url.hostname) ? url : null;
  } catch {
    return null;
  }
}

function buildPayload(body) {
  const event = body.event;
  if (CONTACT_EVENTS.includes(event)) return contactPayload(body, event);
  if (event === 'click') return clickPayload(body);
  if (event === 'feedback') return feedbackPayload(body);
  return null;
}

function contactPayload(body, event) {
  const email = cleanEmail(body.email);
  const mapId = cleanMapId(body.map_id);
  if (!email || !mapId) return null;
  const route = ROUTES.includes(body.route) ? body.route : '';
  return {
    event,
    email,
    first_name: text(body.first_name, 80),
    business_name: text(body.business_name, 120),
    consent: body.consent === true,
    consent_text: CONSENT_TEXT,
    map_id: mapId,
    map_link: body.business_type === 'Real estate' ? AGENTIFY_LINK : MAP_LINK,
    idempotency_key: `${mapId}:${event}`,
    route,
    summary: text(body.summary, 400),
    business_type: text(body.business_type, 80),
    sub_type: text(body.sub_type, 80),
    lead_volume: text(body.lead_volume, 60),
    jobs_per_week: text(body.jobs_per_week, 60),
    revenue_range: text(body.revenue_range, 60),
    team_size: text(body.team_size, 60),
    tools: text(body.tools, 600),
    busywork_picks: pains(body.busywork_picks),
    top_pains: pains(body.top_pains),
    top_3_ideas: list(body.top_3_ideas, 3).map((idea) => ({
      id: text(idea?.id, 60),
      title: text(idea?.title, 120),
      right_now: text(idea?.right_now, 300),
      result_line: text(idea?.result_line, 300),
      hours: number(idea?.hours),
    })),
    all_matched_ids: list(body.all_matched_ids, 30).map((id) => text(id, 60)),
    matched_starters: list(body.matched_starters, 3).map((name) => text(name, 120)),
    estimate_1: number(body.estimate_1),
    estimate_2: number(body.estimate_2),
    estimate_3: number(body.estimate_3),
    estimate_total: number(body.estimate_total),
    tags: ['automation-buddy', ...(route ? [`route-${route}`] : []), ...(event === 'tips' ? ['wants-tips'] : [])],
  };
}

function clickPayload(body) {
  const email = cleanEmail(body.email);
  const mapId = cleanMapId(body.map_id);
  const button = typeof body.button === 'string' ? body.button : '';
  let tag = Object.hasOwn(BUTTON_TAGS, button) ? BUTTON_TAGS[button] : null;
  if (!tag && /^build-[a-z0-9_-]{1,50}$/.test(button)) tag = `clicked-${button}`;
  if (!email || !mapId || !tag) return null;
  return {event: 'click', email, map_id: mapId, button, tags: [tag]};
}

function feedbackPayload(body) {
  const ease = number(body.ease);
  return {
    event: 'feedback',
    screen: text(body.screen, 60),
    ease: ease !== null && Number.isInteger(ease) && ease >= 0 && ease <= 10 ? ease : null,
    confusing: text(body.confusing, 1000),
    features: list(body.features, 20).map((feature) => text(feature, 80)),
    other: text(body.other, 1000),
    helped: text(body.helped, 500),
    email: cleanEmail(body.email) || '',
    tags: ['automation-buddy-feedback'],
  };
}

function cleanEmail(value) {
  const email = typeof value === 'string' ? value.trim().toLowerCase() : '';
  return email.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ? email : null;
}

function cleanMapId(value) {
  return typeof value === 'string' && /^[0-9a-f]{16}$/.test(value) ? value : null;
}

// Visitor text lands in GHL emails and contact exports. Drop angle brackets so it
// can't become HTML, and neutralize a leading = + - @ so a spreadsheet won't run it
// as a formula.
function text(value, max) {
  if (typeof value !== 'string') return '';
  const clean = value.replace(/[<>]/g, '').trim().slice(0, max);
  return /^[=+\-@]/.test(clean) ? `'${clean}` : clean;
}

function number(value) {
  return typeof value === 'number' && Number.isFinite(value) ? value : null;
}

function list(value, max) {
  return Array.isArray(value) ? value.slice(0, max) : [];
}

function pains(value) {
  return list(value, 15).map((pain) =>
    typeof pain === 'string'
      ? text(pain, 120)
      : {key: text(pain?.key, 40), label: text(pain?.label, 120), hours: number(pain?.hours)},
  );
}

function limited(key, max) {
  const now = Date.now();
  const recent = (hits.get(key) || []).filter((time) => now - time < RATE_WINDOW_MS);
  recent.push(now);
  hits.set(key, recent);
  if (hits.size > 5000) hits.clear();
  return recent.length > max;
}
