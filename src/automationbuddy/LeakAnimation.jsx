import {useEffect, useRef, useState} from 'react';
import {fmt, money} from '../lib/automationbuddy-realestate.js';

// Animated money leak: leads pour into a bucket, the missed ones drain out red,
// lost closings pop up as gold coins, then the dollars count up. Every number
// comes from what the visitor typed. Reduced motion shows the end state.
const COLS = 20;
const CELL = 12.5;
const BW = 262;
const BH = 196;
const MAX_DOTS = 300;
const MAX_COINS = 12;

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const short = (value) => String(Math.round(value * 100) / 100);

export default function LeakAnimation({leak}) {
  const rootRef = useRef(null);
  const bucketRef = useRef(null);
  const trayRef = useRef(null);
  const bigRef = useRef(null);
  const runRef = useRef(0);
  const [phase, setPhase] = useState('idle');
  const [caption, setCaption] = useState(null);
  const [shown, setShown] = useState(0);

  const dotCount = Math.max(1, Math.min(MAX_DOTS, Math.round(leak.leads)));
  const leakCount = Math.round((dotCount * leak.missedOf10) / 10);
  const coinCount = Math.min(MAX_COINS, Math.max(leak.deals > 0 ? 1 : 0, Math.ceil(leak.deals)));
  const partial = leak.deals < MAX_COINS && leak.deals % 1 > 0.05;

  const captions = {
    pour: (
      <>
        <em>{fmt(leak.leads)} leads</em> came in this month.
      </>
    ),
    drain: (
      <>
        <span className="ab-r">{short(leak.missed)}</span> never got a real conversation.
      </>
    ),
    coins: (
      <>
        That's <span className="ab-g">{short(leak.deals)} closings</span> that slipped away.
      </>
    ),
    count: <>At {money(leak.commission)} each, that adds up.</>,
  };

  async function run() {
    const id = ++runRef.current;
    const live = () => runRef.current === id;
    const bucket = bucketRef.current;
    const tray = trayRef.current;
    if (!bucket || !tray) return;
    bucket.querySelectorAll('.ab-dot').forEach((d) => d.remove());
    tray.innerHTML = '';
    setShown(0);

    const dots = [];
    for (let i = 0; i < dotCount; i++) {
      const d = document.createElement('span');
      d.className = 'ab-dot';
      const r = Math.floor(i / COLS);
      const c = i % COLS;
      d.style.left = `${(BW - COLS * CELL) / 2 + c * CELL}px`;
      d.style.top = `${BH - 12 - (r + 1) * CELL}px`;
      bucket.appendChild(d);
      dots.push(d);
    }
    let seed = 7;
    const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    const order = dots
      .map((d) => [rnd(), d])
      .sort((a, b) => a[0] - b[0])
      .map((x) => x[1]);
    const leaking = order.slice(0, leakCount);
    const keep = dots.filter((d) => !leaking.includes(d));
    for (let i = 0; i < coinCount; i++) {
      const c = document.createElement('span');
      c.className = i === coinCount - 1 && partial ? 'ab-coin ab-part' : 'ab-coin';
      tray.appendChild(c);
    }

    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce || !dots[0].animate) {
      leaking.forEach((d) => d.remove());
      settle(keep, false);
      setCaption('drain');
      setShown(leak.monthly);
      setPhase('done');
      return;
    }

    setPhase('pour');
    setCaption('pour');
    dots.forEach((d, i) =>
      d.animate(
        [
          {transform: 'translateY(-240px)', opacity: 0},
          {transform: 'none', opacity: 1},
        ],
        {
          duration: 520,
          delay: i * 5,
          easing: 'cubic-bezier(.3,1.4,.6,1)',
          fill: 'both',
        },
      ),
    );
    await wait(dotCount * 5 + 900);
    if (!live()) return;

    setPhase('drain');
    setCaption('drain');
    leaking.forEach((d) =>
      d.animate([{background: '#7dd3fc'}, {background: '#f87171'}], {duration: 350, fill: 'forwards'}),
    );
    await wait(450);
    const cx = BW / 2;
    leaking.forEach((d, i) => {
      const x = parseFloat(d.style.left);
      const y = parseFloat(d.style.top);
      d.animate(
        [
          {transform: 'translate(0,0)', opacity: 1},
          {transform: `translate(${(cx - x) * 0.9}px,${BH - y - 8}px)`, opacity: 1, offset: 0.7},
          {transform: `translate(${cx - x}px,${BH - y + 50}px)`, opacity: 0},
        ],
        {duration: 900, delay: i * 7, easing: 'cubic-bezier(.5,0,.8,.6)', fill: 'forwards'},
      );
    });
    await wait(leaking.length * 7 + 1000);
    if (!live()) return;
    settle(keep, true);
    await wait(900);
    if (!live()) return;

    setPhase('coins');
    setCaption('coins');
    [...tray.children].forEach((c, i) =>
      c.animate([{transform: 'translateY(30px) scale(0)'}, {transform: 'none'}], {
        duration: 450,
        delay: i * 140,
        easing: 'cubic-bezier(.3,1.6,.6,1)',
        fill: 'both',
      }),
    );
    await wait(coinCount * 140 + 900);
    if (!live()) return;

    setPhase('count');
    setCaption('count');
    await new Promise((resolve) => {
      let t0 = null;
      const tick = (now) => {
        if (!live()) return resolve();
        if (t0 === null) t0 = now;
        const p = Math.min(1, (now - t0) / 1400);
        setShown(Math.round(leak.monthly * (1 - Math.pow(1 - p, 3))));
        if (p < 1) requestAnimationFrame(tick);
        else resolve();
      };
      requestAnimationFrame(tick);
    });
    if (!live()) return;
    bigRef.current?.animate([{transform: 'scale(1)'}, {transform: 'scale(1.08)'}, {transform: 'scale(1)'}], {
      duration: 350,
    });
    setPhase('done');
  }

  function settle(keep, animate) {
    keep.forEach((d, i) => {
      const r = Math.floor(i / COLS);
      const nx = (BW - COLS * CELL) / 2 + (i % COLS) * CELL;
      const ny = BH - 12 - (r + 1) * CELL;
      if (!animate) {
        d.style.left = `${nx}px`;
        d.style.top = `${ny}px`;
        return;
      }
      const dx = nx - parseFloat(d.style.left);
      const dy = ny - parseFloat(d.style.top);
      d.animate([{transform: 'translate(0,0)'}, {transform: `translate(${dx}px,${dy}px)`}], {
        duration: 600,
        delay: 20 * (Math.ceil(keep.length / COLS) - r),
        easing: 'cubic-bezier(.3,1.3,.6,1)',
        fill: 'forwards',
      });
    });
  }

  // Start when the card scrolls into view.
  useEffect(() => {
    const el = rootRef.current;
    if (!el) return undefined;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          io.disconnect();
          run();
        }
      },
      {threshold: 0.35},
    );
    io.observe(el);
    const runs = runRef;
    return () => {
      io.disconnect();
      runs.current++;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const after = phase === 'count' || phase === 'done';
  return (
    <div className="ab-leakfx" ref={rootRef}>
      <h3>Your Money Leak</h3>
      <p className="ab-sr">
        {fmt(leak.leads)} leads a month, {short(leak.missed)} never got a real conversation, {short(leak.deals)}{' '}
        closings slipped away, about {money(leak.monthly)} a month or {money(leak.yearly)} a year.
      </p>
      <p className="ab-cap" aria-hidden="true">
        {caption ? captions[caption] : ' '}
      </p>
      <div className="ab-stage" aria-hidden="true">
        <div className="ab-bucket" ref={bucketRef}>
          <span className={`ab-drain${phase === 'idle' || phase === 'pour' ? '' : ' on'}`} />
        </div>
        <div className={`ab-tray${phase === 'coins' || after ? ' on' : ''}`} ref={trayRef} />
      </div>
      <div className={`ab-money${after ? ' on' : ''}`} aria-hidden="true">
        <p className="ab-big" ref={bigRef}>
          {money(shown)}
        </p>
        <p className="ab-per">slipping away a month</p>
        {phase === 'done' && <p className="ab-yr">{money(leak.yearly)} a year</p>}
      </div>
      <details className={`ab-how${phase === 'done' ? ' on' : ''}`}>
        <summary>How we got this</summary>
        <p>
          {fmt(leak.leads)} leads a month. {fmt(leak.missedOf10)} in 10 never get a real conversation ={' '}
          {short(leak.missed)} missed.
        </p>
        <p>
          {short(leak.missed)} missed x {fmt(leak.per100)} closings per 100 = {short(leak.deals)} closings.
        </p>
        <p>
          {short(leak.deals)} closings x {money(leak.commission)} = {money(leak.monthly)} a month.
        </p>
        <p className="ab-howfine">
          Your math, not a promise. It assumes missed leads would close like the ones you reach.
        </p>
      </details>
      {phase === 'done' && (
        <button type="button" className="ab-replay" onClick={run}>
          Watch again <span aria-hidden="true">&#8594;</span>
        </button>
      )}
    </div>
  );
}
