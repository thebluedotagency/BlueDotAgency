import {personas, toolIcons} from './content.js';

// Inline icons (24px grid, stroke unless noted).
const paths = {
  link: 'M10 14a4 4 0 0 0 5.66 0l3-3a4 4 0 0 0-5.66-5.66l-1 1M14 10a4 4 0 0 0-5.66 0l-3 3a4 4 0 0 0 5.66 5.66l1-1',
  refresh: 'M20 11a8 8 0 0 0-14.5-4.5L4 8M4 4v4h4M4 13a8 8 0 0 0 14.5 4.5L20 16M20 20v-4h-4',
  chat: 'M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12Z',
  clock: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18ZM12 7v5l3 2',
  calendar: 'M4 7a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2ZM4 10h16M8 3v4M16 3v4',
  timer: 'M12 21a8 8 0 1 0 0-16 8 8 0 0 0 0 16ZM12 9v4l2 2M10 2h4',
  file: 'M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8ZM14 3v5h5M9 13h6M9 17h6',
  dollar:
    'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18ZM15 9.5c-.5-1-1.6-1.5-3-1.5-1.7 0-3 .8-3 2s1.3 1.7 3 2 3 .8 3 2-1.3 2-3 2c-1.4 0-2.5-.5-3-1.5M12 6.5v11',
  search: 'M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14ZM20 20l-4-4',
  chevron: 'M6 9l6 6 6-6',
  external: 'M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5',
  arrowLeft: 'M19 12H5M11 6l-6 6 6 6',
  arrowRight: 'M5 12h14M13 6l6 6-6 6',
  user: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM4 20a8 8 0 0 1 16 0',
  pin: 'M12 21s-7-6.2-7-11a7 7 0 1 1 14 0c0 4.8-7 11-7 11ZM12 12.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5Z',
};
const filled = {
  phone:
    'M6.6 10.8a15.1 15.1 0 0 0 6.6 6.6l2.2-2.2a1 1 0 0 1 1-.25 11.4 11.4 0 0 0 3.6.57 1 1 0 0 1 1 1V20a1 1 0 0 1-1 1A17 17 0 0 1 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.25.2 2.45.57 3.57a1 1 0 0 1-.25 1Z',
  star: 'M12 2.5l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.4l-5.9 3.1 1.2-6.5L2.5 9.4l6.6-.9Z',
  crown: 'M3 7l4.5 4L12 4l4.5 7L21 7l-2 11H5Z',
  bolt: 'M13 2 4 14h7l-1 8 9-12h-7Z',
  hourglass: 'M6 2h12v5l-4 5 4 5v5H6v-5l4-5-4-5Zm2 2v2.3L12 11l4-4.7V4Z',
  send: 'M3 20.5 21 12 3 3.5 5.5 12Zm2.5-8.5H13',
  rocket:
    'M14 4c3-1.5 5.5-1 6-.5s1 3-.5 6l-6 6-5-5Zm-5.2 6.8-3.3.2-2 2 4 1Zm4.4 4.4-.2 3.3-2 2-1-4ZM6 16c-1.5.5-2.5 2-2.5 4.5C6 20.5 7.5 19.5 8 18Z',
};

export function Icon({name, size = 16, className}) {
  const solid = filled[name];
  return (
    <svg
      className={className}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      aria-hidden="true"
      focusable="false"
      fill={solid ? 'currentColor' : 'none'}
      stroke={solid ? 'none' : 'currentColor'}
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={solid || paths[name]} />
    </svg>
  );
}

function Panel({title, sub, children, className = ''}) {
  return (
    <div className={`bd-panel ${className}`}>
      <div className="bd-panel-inner">
        <strong>{title}</strong>
        <small>{sub}</small>
        <hr />
        {children}
      </div>
    </div>
  );
}

const auditRows = [
  ['link', 'Bottlenecks', '15+ issues found'],
  ['refresh', null, '85% repeated tasks', 60],
  ['chat', 'Communication Gaps', 'Needs to be automated'],
  ['clock', null, 'Time consumption', 40],
  ['calendar', 'Missed Deadlines', '30% Missed Deadlines'],
];

export function AuditPanel() {
  return (
    <Panel title="Analyzing Workflow" sub="To get an idea of what can be automated" className="bd-fade">
      <ul className="bd-audit">
        {auditRows.map(([icon, label, text, bar]) => (
          <li key={text}>
            <span className="bd-icon-dot">
              <Icon name={icon} size={15} />
            </span>
            <div>
              {label && <small>{label}</small>}
              <span>{text}</span>
              {bar && (
                <i className="bd-bar">
                  <b style={{width: `${bar}%`}} />
                </i>
              )}
            </div>
          </li>
        ))}
      </ul>
    </Panel>
  );
}

const integrationGroups = [
  ['Project Management', 'Sync tasks and updates with project management tools.', toolIcons.projects],
  ['Team Communication', 'Share workflow updates directly in chat apps.', toolIcons.chat],
  ['Sales Tools', 'Streamline your sales pipeline with AI.', toolIcons.sales],
  ['Customer Support', 'Automation to your customer chat systems.', toolIcons.support],
];

export function IntegrationsPanel() {
  return (
    <Panel title="Integrations" sub="Seamlessly integrates with your tools" className="bd-fade">
      <div className="bd-integrations-clip">
        <div className="bd-integrations">
          {[...integrationGroups, ...integrationGroups].map(([title, sub, icons], i) => (
            <div key={i}>
              <strong>{title}</strong>
              <small>{sub}</small>
              <div className="bd-tool-row">
                {icons.map((src, j) => (
                  <img key={j} src={src} alt="" width="16" height="16" loading="lazy" />
                ))}
                <span className="bd-chip">+ Request more</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </Panel>
  );
}

const updateMonths = [
  {
    title: 'July 2025 update',
    sub: 'List of updates we made in July.',
    items: [
      ['new', 'Slack integration is now available'],
      ['new', 'Dark mode is now available'],
      ['improved', '30% Faster Loading'],
      ['new', 'Bottleneck Detection added'],
      ['new', 'Better Calendar Sync'],
      ['improved', 'AI deadline insights'],
      ['fixed', '2FA Security Fixes'],
    ],
  },
  {
    title: 'Sep 2025 update',
    sub: 'List of updates we made in Sep.',
    items: [
      ['new', 'Added email automation'],
      ['fixed', 'Supports larger datasets'],
      ['improved', 'UI bugs on mobile dashboard'],
      ['new', 'Quick start onboarding'],
      ['fixed', 'Response time on AI chat reduced by 30%'],
      ['new', 'Stripe integration for automated billing'],
    ],
  },
];

export function UpdatesPanel() {
  return (
    <Panel title="Updates" sub="keep functions runs smoothly" className="bd-fade">
      <div className="bd-legend">
        <span className="new">New</span>
        <span className="improved">Improved</span>
        <span className="fixed">Fixed</span>
        <span className="bd-legend-arrows">
          <Icon name="arrowLeft" size={10} />
          <Icon name="arrowRight" size={10} />
        </span>
      </div>
      <div className="bd-updates-stack">
        {updateMonths.map((month) => (
          <div key={month.title} className="bd-updates">
            <strong>{month.title}</strong>
            <small>{month.sub}</small>
            <ul>
              {month.items.map(([kind, text]) => (
                <li key={text} className={kind}>
                  {text}
                  <Icon name="external" size={9} />
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </Panel>
  );
}

const flow = [
  ['timer', 'Count hours work', 'done'],
  ['file', 'Add to CRM', 'pending'],
  ['dollar', 'Send invoice', 'failed'],
];

export function ChatVisual() {
  return (
    <div className="bd-flow">
      {flow.map(([icon, label, state]) => (
        <div key={label} className={`bd-flow-step ${state}`}>
          <span className="bd-flow-icon">
            <Icon name={icon} size={18} />
          </span>
          <div>
            <span>{label}</span>
            <i />
          </div>
          <b className="bd-status" />
        </div>
      ))}
    </div>
  );
}

const dots = ['#c00', '#00a2ff', '#00c853', '#c00', '#00c853', '#00a2ff', '#00c853', '#c00', '#00a2ff'];

export function PersonaVisual() {
  const rows = [personas.slice(0, 3), personas.slice(3, 6), personas.slice(6, 9)];
  return (
    <div className="bd-personas">
      {rows.map((row, r) => (
        <div key={r} className={`bd-marquee ${r % 2 ? 'reverse' : ''}`}>
          {[...row, ...row, ...row, ...row].map((p, i) => (
            <span key={i} className="bd-persona">
              <img src={p.src} alt="" width="25" height="25" loading="lazy" />
              <span>
                <strong>{p.name}</strong>
                <small>{p.role}</small>
              </span>
              <i style={{background: dots[(r * 3 + i) % dots.length]}} />
            </span>
          ))}
        </div>
      ))}
    </div>
  );
}

const wave = [10, 18, 26, 38, 22, 52, 34, 66, 42, 28, 54, 70, 30, 46, 22];

export function VoiceVisual() {
  return (
    <div className="bd-voice">
      <div className="bd-wave">
        {wave.map((h, i) => (
          <i key={i} style={{height: h, animationDelay: `${i * -0.11}s`}} />
        ))}
      </div>
      <span className="bd-phone">
        <Icon name="phone" size={44} />
      </span>
      <div className="bd-wave">
        {[...wave].reverse().map((h, i) => (
          <i key={i} style={{height: h, animationDelay: `${i * -0.13}s`}} />
        ))}
      </div>
    </div>
  );
}

const channels = [
  ['Linkedin', true],
  ['Email', false],
  ['Messenger', true],
  ['Cold calling', false],
  ['SMS', false],
  ['Whatsapp', false],
  ['Instagram', false],
];

export function MarketingVisual() {
  return (
    <div className="bd-window bd-fade">
      <div className="bd-window-bar">
        <Icon name="rocket" size={15} />
        <strong>Marketing Suite</strong>
        <span className="bd-traffic">
          <i />
          <i />
          <i />
        </span>
      </div>
      <div className="bd-search">
        <Icon name="search" size={15} />
        <span>
          Searching for leads…
          <i className="bd-bar">
            <b />
          </i>
        </span>
      </div>
      <div className="bd-channels">
        <div>
          <span>Outreaching Methods.</span>
          <Icon name="chevron" size={14} className="up" />
        </div>
        <ul>
          {channels.map(([name, on]) => (
            <li key={name}>
              <span>{name}</span>
              <i className={`bd-toggle ${on ? 'on' : ''}`} />
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

const expenses = [
  ['Payroll', '$2539', 70],
  ['Tools', '$1320', 40],
  ['Marketing', '$2450', 66],
  ['Supplies', '$1110', 34],
  ['Freelance', '$3750', 90],
  ['Training', '$1680', 46],
  ['Support', '$2190', 58],
];

export function ExpenseVisual() {
  return (
    <div className="bd-expense bd-fade">
      <div className="bd-expense-head">
        <div>
          <small>EXPENSE</small>
          <strong>$320,000</strong>
        </div>
        <div>
          <small>PAID</small>
          <span>$120,000</span>
        </div>
        <div className="dim">
          <small>DUE</small>
          <span>$200,000</span>
        </div>
      </div>
      <svg className="bd-chart" viewBox="0 0 300 100" preserveAspectRatio="none" aria-hidden="true">
        <defs>
          <linearGradient id="bd-area" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#fff" stopOpacity="0.35" />
            <stop offset="1" stopColor="#fff" stopOpacity="0.05" />
          </linearGradient>
        </defs>
        <path
          d="M0 85 L30 70 L55 78 L85 50 L110 62 L140 35 L165 55 L195 30 L220 48 L250 28 L275 45 L300 38 V100 H0Z"
          fill="url(#bd-area)"
        />
        <path
          d="M0 85 L30 70 L55 78 L85 50 L110 62 L140 35 L165 55 L195 30 L220 48 L250 28 L275 45 L300 38"
          fill="none"
          stroke="rgba(255,255,255,.6)"
          strokeWidth="1.2"
        />
      </svg>
      <div className="bd-expense-list">
        <ul>
          {[...expenses, ...expenses].map(([label, amount, w], i) => (
            <li key={i}>
              <span>{label}</span>
              <b>{amount}</b>
              <i className="bd-bar">
                <b style={{width: `${w}%`}} />
              </i>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

export function BookingVisual() {
  const rows = ['Customer', 'Calista', 'Customer'];
  return (
    <div className="bd-booking">
      <div className="bd-booking-track">
        {[...rows, ...rows, ...rows].map((who, i) => (
          <div key={i} className="bd-booking-row">
            <span>{who}</span>
            <Icon name="user" size={13} />
          </div>
        ))}
      </div>
      <div className="bd-booking-input">
        <span>Custom chat bots</span>
        <b>
          <Icon name="send" size={14} />
        </b>
      </div>
    </div>
  );
}
