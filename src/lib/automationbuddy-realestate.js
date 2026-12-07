// Automation Buddy, real estate edition (/agentify).
// Questions, offer matching, the money leak math and the lead relay call.
// Every dollar figure comes only from numbers the visitor types in. Never add defaults.
import {isEmail, newMapId} from './automationbuddy.js';

export {isEmail, newMapId};
export {CONSENT_LABEL} from './automationbuddy.js';

// The 3 Agentify offers. Order on the results page follows the visitor's biggest leak.
export const OFFERS = {
  speed: {
    id: 'speed-to-lead',
    title: 'Reply to every new lead in under 5 minutes',
    team: 'Plus an alert to the team lead when an agent lets a lead sit.',
  },
  reactivation: {
    id: 'database-reactivation',
    title: 'Wake up the old leads already in your CRM',
  },
  referral: {
    id: 'past-client-referrals',
    title: 'Turn past clients into referrals and reviews',
  },
};

const PAINS = {
  'New leads go cold before anyone reaches them': 'speed',
  'Old leads just sit in the CRM': 'reactivation',
  'Past clients forget about us': 'referral',
  "Agents on the team don't follow up": 'speed',
};

// Every pick-from-a-list question ends with Other. Iris asks what it means on the call,
// so otherPicks() lists them in the GHL summary where she can spot them.
// Picking Other shows an optional text box on the same screen (answers.other[key]).
export const OTHER = 'Other';
export const OTHER_MAX = 100;

const SOLO = 'Just me';

// The money leak inputs. One per screen, all optional. Values live in answers.numbers.
const NUMBER_HINT = 'A best guess is fine. Skip it if you do not know. We only use what you type.';
export const NUMBER_FIELDS = [
  {key: 'leads_per_month', next: 'Missed leads', question: 'How many new leads do you get a month?', placeholder: '40'},
  {
    key: 'missed_of_10',
    next: 'Close rate',
    question: 'Out of 10 new leads, how many never get a real conversation?',
    placeholder: '3',
    max: 10,
  },
  {
    key: 'deals_per_100',
    next: 'Commission',
    question: 'Out of 100 leads you do talk to, how many become a closing?',
    placeholder: '3',
    max: 100,
  },
  {
    key: 'avg_commission',
    next: 'Database size',
    question: 'What is your average commission per closing?',
    placeholder: '9,000',
    prefix: '$',
  },
  {
    key: 'database_size',
    next: 'Past clients',
    question: 'About how many contacts are in your database?',
    placeholder: '2,500',
  },
  {key: 'past_clients', next: 'Last step', question: 'About how many past clients do you have?', placeholder: '120'},
].map((field) => ({...field, hint: NUMBER_HINT}));

// One question per screen. type: one (pick one), many (pick any), number (typed, optional).
// next: the 1 to 2 word button label, naming what the next screen asks.
export const QUESTIONS = [
  {
    key: 'role',
    next: 'Team size',
    type: 'one',
    question: 'What do you do in real estate?',
    options: ['Solo agent', 'Team lead', 'Broker or owner', 'Ops, ISA or admin', OTHER],
  },
  {
    key: 'team_size',
    next: 'Lead sources',
    type: 'one',
    question: 'How many agents are on your team?',
    options: [SOLO, '2 to 5', '6 to 15', '16 to 50', 'More than 50', OTHER],
  },
  {
    key: 'sources',
    next: 'Your CRM',
    type: 'many',
    question: 'Where do your leads come from?',
    hint: 'Pick all that apply.',
    options: [
      'Zillow or other portals',
      'Your website',
      'Facebook or Instagram ads',
      'Open houses',
      'Sign calls',
      'Sphere and referrals',
      OTHER,
    ],
  },
  {
    key: 'crm',
    next: 'Reply speed',
    type: 'many',
    question: 'Where do your leads live today?',
    hint: 'Pick all that apply.',
    options: [
      'Follow Up Boss',
      'kvCORE or BoldTrail',
      'Lofty',
      'BoomTown',
      'Sierra',
      'GoHighLevel',
      'Excel',
      'My phone',
      'Notion',
      'monday.com',
      'Google Drive',
      'Email only',
      OTHER,
    ],
  },
  {
    key: 'reply_speed',
    next: 'Biggest leak',
    type: 'one',
    question: 'When a new lead comes in, how fast do they usually hear back?',
    options: ['Under 5 minutes', '5 to 30 minutes', 'A few hours', 'Next day or later', 'Honestly, not sure', OTHER],
  },
  {
    key: 'pain',
    next: 'Your leads',
    type: 'one',
    question: 'Where do you lose the most business?',
    options: [...Object.keys(PAINS), OTHER],
  },
  ...NUMBER_FIELDS.map((field) => ({...field, type: 'number'})),
];

export const STEPS = [
  {label: 'You', from: 0, to: 1},
  {label: 'Your leads', from: 2, to: 5},
  {label: 'Your numbers', from: 6, to: 11},
  {label: 'Your email', from: 12, to: 12},
  {label: 'Your plan', from: 13, to: 13},
];

export const EMAIL_STEP = QUESTIONS.length;
export const MAP_STEP = QUESTIONS.length + 1;

export function answered(question, answers) {
  const value = answers[question.key];
  if (question.type === 'many') return Array.isArray(value) && value.length > 0;
  if (question.type === 'number') return true;
  return Boolean(value);
}

// Whole, non-negative numbers only. Anything else counts as "not given".
export function num(answers, key, max) {
  const raw = answers.numbers?.[key];
  if (raw === undefined || raw === '') return null;
  const value = Number(String(raw).replace(/[$,\s]/g, ''));
  if (!Number.isFinite(value) || value < 0) return null;
  if (max !== undefined && value > max) return null;
  return value;
}

// Money leak: missed leads x their own close rate x their own commission.
// Returns null unless all four numbers came from the visitor.
export function leakFor(answers) {
  const leads = num(answers, 'leads_per_month');
  const missedOf10 = num(answers, 'missed_of_10', 10);
  const per100 = num(answers, 'deals_per_100', 100);
  const commission = num(answers, 'avg_commission');
  if ([leads, missedOf10, per100, commission].some((v) => v === null)) return null;
  const missed = (leads * missedOf10) / 10;
  const deals = (missed * per100) / 100;
  const monthly = Math.round(deals * commission);
  return {leads, missedOf10, per100, commission, missed, deals, monthly, yearly: monthly * 12};
}

export function otherPicks(answers) {
  return QUESTIONS.filter(({key, type}) => {
    const value = answers[key];
    if (type === 'many') return Array.isArray(value) && value.includes(OTHER);
    return value === OTHER;
  }).map(({key}) => {
    const typed = (answers.other?.[key] || '').trim().slice(0, OTHER_MAX);
    return typed ? `${key} ("${typed}")` : key;
  });
}

export function picked(question, answers) {
  const value = answers[question.key];
  return question.type === 'many' ? Array.isArray(value) && value.includes(OTHER) : value === OTHER;
}

export function packageFor(answers) {
  const size = answers.team_size;
  if (size === SOLO) return {id: 'solo-pro', name: 'Solo Pro', line: 'Speed-to-lead set up for one agent.'};
  if (size === '16 to 50' || size === 'More than 50') {
    return {id: 'brokerage', name: 'Brokerage', line: 'All 3 fixes, a team lead dashboard and agent onboarding.'};
  }
  return {id: 'team', name: 'Team', line: 'All 3 fixes for your whole team.'};
}

function rightNow(key, answers) {
  const db = num(answers, 'database_size');
  const past = num(answers, 'past_clients');
  if (key === 'speed') {
    const speed = answers.reply_speed;
    if (speed === 'Under 5 minutes')
      return 'You are already fast. This keeps it that way at 2 a.m. and on showing days.';
    if (speed === 'Honestly, not sure' || speed === OTHER)
      return 'You are not sure how fast leads hear back. This makes it under 5 minutes, every time.';
    return `You said new leads usually hear back in ${speed?.toLowerCase()}.`;
  }
  if (key === 'reactivation') {
    return db !== null
      ? `You have about ${fmt(db)} contacts in your database. Each one already raised a hand once.`
      : 'Every old lead already raised a hand once. Most just stopped hearing from you.';
  }
  return past !== null
    ? `You have about ${fmt(past)} past clients. They already trust you.`
    : 'Past clients already trust you. They just need a reason to think of you.';
}

export function offersFor(answers) {
  const first = PAINS[answers.pain] ?? 'speed';
  const order = [first, ...['speed', 'reactivation', 'referral'].filter((k) => k !== first)];
  const team = answers.team_size && answers.team_size !== SOLO;
  return order.map((key) => ({
    ...OFFERS[key],
    key,
    team: key === 'speed' && team ? OFFERS.speed.team : '',
    right_now: rightNow(key, answers),
  }));
}

export function fmt(value) {
  return Math.round(value).toLocaleString('en-US');
}

export function money(value) {
  return `$${fmt(value)}`;
}

const RELAY = '/api/automationbuddy-lead';

// Only fields the relay allowlist already accepts. A new field needs a relay change first.
export async function sendPlan({email, consent, website, mapId, answers}) {
  const offers = offersFor(answers);
  const leak = leakFor(answers);
  const pkg = packageFor(answers);
  const numbers = NUMBER_FIELDS.map(({key}) => [key, num(answers, key)])
    .filter(([, v]) => v !== null)
    .map(([k, v]) => `${k} ${v}`)
    .join(', ');
  try {
    const response = await fetch(RELAY, {
      method: 'POST',
      headers: {'Content-Type': 'application/json'},
      body: JSON.stringify({
        event: 'email',
        email: email.trim(),
        consent,
        website,
        map_id: mapId,
        route: 'call',
        business_type: 'Real estate',
        sub_type: answers.role,
        team_size: answers.team_size,
        lead_volume: num(answers, 'leads_per_month') === null ? '' : `${num(answers, 'leads_per_month')} a month`,
        tools: `CRM: ${(answers.crm || []).join(', ')}. Sources: ${(answers.sources || []).join(', ')}`,
        top_pains: [answers.pain],
        top_3_ideas: offers.map(({id, title, right_now}) => ({id, title, right_now})),
        estimate_1: leak ? leak.monthly : null,
        estimate_total: leak ? leak.yearly : null,
        summary: [
          otherPicks(answers).length ? `ASK ABOUT OTHER: ${otherPicks(answers).join(', ')}` : '',
          `Package fit: ${pkg.name}. Reply speed: ${answers.reply_speed}. Numbers: ${numbers || 'none given'}`,
        ]
          .filter(Boolean)
          .join('. '),
      }),
    });
    return response.ok;
  } catch {
    return false;
  }
}
