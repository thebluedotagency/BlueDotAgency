import {useEffect, useMemo, useRef, useState} from 'react';
import {arrangeCards} from '../lib/ring-order.js';
import {cardSrc, pageSrc, portfolio} from './portfolio.js';
import './work-ring.css';

const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const SLOT = -76; // each card turns this many degrees in its slot, like a Rolodex
const TILT = -16;
const ease = 'cubic-bezier(.16,1,.3,1)';
const box = (x, y, w, h) => ({left: `${x}px`, top: `${y}px`, width: `${w}px`, height: `${h}px`});
const nextFrame = () =>
  new Promise((r) => {
    requestAnimationFrame(() => r());
  });

const projects = portfolio.filter((p) => !p.hidden);

function CaseStudy({project, onClose, heroRef}) {
  const i = projects.indexOf(project);
  const next = projects[(i + 1) % projects.length];
  return (
    <div className="wr-case">
      <button type="button" className="wr-close" onClick={() => onClose()} aria-label="Close project">
        Close
      </button>
      <img
        ref={heroRef}
        className="wr-hero"
        data-project={project.id}
        src={pageSrc(project, 1)}
        alt={`${project.name} brand book cover`}
        width="1280"
        height="720"
      />
      <div className="wr-rest">
        <div className="wr-head">
          <div>
            <h2 id="wr-title">{project.name}</h2>
            {project.text.map((t) => (
              <p key={t}>{t}</p>
            ))}
            {project.credit && <p className="wr-credit">{project.credit}</p>}
          </div>
          <dl>
            <dt>Client</dt>
            <dd>{project.client}</dd>
            <dt>Year</dt>
            <dd>{project.year}</dd>
            <dt>Category</dt>
            <dd>{project.category}</dd>
            <dt>Made</dt>
            <dd>{project.made}</dd>
          </dl>
        </div>
        <div className="wr-pages">
          {Array.from({length: project.pages - 1}, (_, n) => (
            <img
              key={n}
              src={pageSrc(project, n + 2)}
              alt={`${project.name} brand book, page ${n + 2}`}
              loading="lazy"
              width="1280"
              height="720"
            />
          ))}
        </div>
        {projects.length > 1 && (
          <button type="button" className="wr-next" onClick={() => onClose(next)}>
            <small>Next project</small>
            {next.name}
          </button>
        )}
      </div>
    </div>
  );
}

export function WorkRing() {
  const cards = useMemo(
    () => arrangeCards(projects.flatMap((project) => project.cards.map((kind, n) => ({project, kind, n: n + 1})))),
    [],
  );
  const stageRef = useRef(null);
  const ringRef = useRef(null);
  const dialogRef = useRef(null);
  const heroRef = useRef(null);
  const openerRef = useRef(null);
  const motionRef = useRef({angle: 0, vel: 0, R: 0, dragging: false, lastX: 0, moved: 0, hover: false, busy: false});
  const [open, setOpen] = useState(null);

  // Lay the cards out in the ring and keep it spinning.
  useEffect(() => {
    const stage = stageRef.current;
    const ring = ringRef.current;
    const m = motionRef.current;
    const layout = () => {
      const w = stage.clientWidth;
      m.R = w < 600 ? w * 0.34 : Math.min(w * 0.34, 520);
      const cw = Math.round(Math.min(Math.max(m.R * 0.34, 90), 190));
      const ch = Math.round(cw * 1.5);
      ring.querySelectorAll('.wr-card').forEach((el, i) => {
        Object.assign(el.style, {width: `${cw}px`, height: `${ch}px`, left: `${-cw / 2}px`, top: `${-ch / 2}px`});
        el.style.transform = `rotateY(${(i * 360) / cards.length}deg) translateZ(${m.R}px) rotateY(${SLOT}deg)`;
      });
    };
    const ro = new ResizeObserver(layout);
    ro.observe(stage);
    let raf;
    const tick = () => {
      if (!m.dragging && !m.busy) {
        m.vel *= 0.95;
        m.angle += m.vel + (reducedMotion ? 0 : m.hover ? 0.02 : 0.06);
      }
      ring.style.transform = `translateZ(${-m.R}px) rotateX(${TILT}deg) rotateY(${m.angle}deg)`;
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    const move = (e) => {
      if (!m.dragging) return;
      const dx = e.clientX - m.lastX;
      m.lastX = e.clientX;
      m.moved += Math.abs(dx);
      m.angle += dx * 0.18;
      m.vel = dx * 0.18;
    };
    const up = () => {
      m.dragging = false;
      stage.classList.remove('is-drag');
    };
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
    return () => {
      ro.disconnect();
      cancelAnimationFrame(raf);
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
    };
  }, [cards]);

  const showDialog = async (project, flyer) => {
    setOpen(project);
    const dialog = dialogRef.current;
    if (!dialog.open) dialog.showModal();
    dialog.scrollTop = 0;
    // Wait for React to render the case study before measuring it.
    for (let tries = 0; tries < 30 && heroRef.current?.dataset.project !== project.id; tries++) {
      await nextFrame();
    }
    if (!flyer || !heroRef.current) return;
    // The open dialog sits above the page, so the flying card moves inside it to stay visible.
    dialog.append(flyer);
    const hero = heroRef.current;
    hero.style.opacity = 0;
    await nextFrame();
    const hr = hero.getBoundingClientRect();
    const from = flyer.getBoundingClientRect();
    await flyer.animate(
      [box(from.left, from.top, from.width, from.height), box(hr.left, hr.top, hr.width, hr.height)],
      {
        duration: 420,
        easing: ease,
        fill: 'forwards',
      },
    ).finished;
    hero.style.opacity = '';
    dialog.querySelector('.wr-rest')?.animate(
      [
        {opacity: 0, transform: 'translateY(24px)'},
        {opacity: 1, transform: 'none'},
      ],
      {duration: 500, easing: ease},
    );
    await flyer.animate([{opacity: 1}, {opacity: 0}], {duration: 250, fill: 'forwards'}).finished;
  };

  // Pull the card out, bring it to the middle, flip it open, land on the project.
  const openCard = async (button, card) => {
    const m = motionRef.current;
    openerRef.current = button;
    if (reducedMotion) {
      showDialog(card.project);
      return;
    }
    m.busy = true;
    const lift = button.querySelector('.wr-lift');
    lift.style.transition = 'none';
    await lift.animate([{transform: 'translateY(-36px)'}, {transform: 'translateY(-120px) rotateY(40deg)'}], {
      duration: 340,
      easing: 'cubic-bezier(.3,.7,.4,1)',
      fill: 'forwards',
    }).finished;
    const r = lift.getBoundingClientRect();
    const start = box(r.left, r.top, Math.max(r.width, r.height / 1.5), r.height);
    const veil = document.createElement('div');
    veil.className = 'wr-veil';
    const fly = document.createElement('div');
    fly.className = 'wr-fly';
    fly.innerHTML = `<div class="wr-fi"><img class="wr-fr" alt="" src="${cardSrc(card.project, card.n)}"><img class="wr-bk" alt="" src="${pageSrc(card.project, 1)}"></div>`;
    Object.assign(fly.style, start);
    document.body.append(veil, fly);
    lift.style.visibility = 'hidden';
    const inner = fly.firstChild;
    const H = Math.min(window.innerHeight * 0.66, 560);
    const W = (H * 2) / 3;
    const mid = box((window.innerWidth - W) / 2, (window.innerHeight - H) / 2, W, H);
    veil.animate([{opacity: 0}, {opacity: 1}], {duration: 520, fill: 'forwards'});
    inner.animate(
      [
        {transform: 'rotateY(-55deg) rotateZ(-6deg) rotateX(18deg)'},
        {transform: 'rotateY(6deg) rotateZ(1.5deg)'},
        {transform: 'none'},
      ],
      {duration: 760, easing: ease, fill: 'forwards'},
    );
    await fly.animate([start, mid], {duration: 760, easing: ease, fill: 'forwards'}).finished;
    const W2 = Math.min(window.innerWidth * 0.92, 1180);
    const H2 = (W2 * 9) / 16;
    const wide = box((window.innerWidth - W2) / 2, Math.max((window.innerHeight - H2) / 2, 20), W2, H2);
    const flip = 'cubic-bezier(.65,0,.25,1)';
    inner.animate([{transform: 'none'}, {transform: 'rotateY(180deg)'}], {
      duration: 820,
      easing: flip,
      fill: 'forwards',
    });
    await fly.animate([mid, wide], {duration: 820, easing: flip, fill: 'forwards'}).finished;
    try {
      await showDialog(card.project, fly);
    } finally {
      fly.remove();
      veil.remove();
    }
    lift.getAnimations().forEach((a) => a.cancel());
    lift.style.visibility = '';
    lift.style.transition = '';
    m.busy = false;
  };

  const close = (next) => {
    if (next) {
      setOpen(next);
      dialogRef.current.scrollTop = 0;
      return;
    }
    dialogRef.current.close();
  };

  return (
    <section className="bd-section wr" aria-labelledby="wr-heading">
      <h2 id="wr-heading" className="bd-wrap">
        Brands We’ve Built.
      </h2>
      <div
        ref={stageRef}
        className="wr-stage"
        onPointerEnter={() => (motionRef.current.hover = true)}
        onPointerLeave={() => (motionRef.current.hover = false)}
        onPointerDown={(e) => {
          const m = motionRef.current;
          m.dragging = true;
          m.moved = 0;
          m.lastX = e.clientX;
          e.currentTarget.classList.add('is-drag');
        }}
      >
        <div ref={ringRef} className="wr-ring">
          {cards.map((card) => (
            <button
              key={`${card.project.id}-${card.n}`}
              type="button"
              className="wr-card"
              aria-label={`Open ${card.project.name}`}
              onClick={(e) => {
                if (motionRef.current.moved > 6 || motionRef.current.busy) return;
                openCard(e.currentTarget, card);
              }}
            >
              <span className="wr-lift">
                <span className="wr-face">
                  <img src={cardSrc(card.project, card.n)} alt="" loading="lazy" width="400" height="600" />
                </span>
                <span className="wr-face wr-back">
                  <img src={cardSrc(card.project, card.n)} alt="" loading="lazy" width="400" height="600" />
                </span>
              </span>
            </button>
          ))}
        </div>
      </div>
      <p className="wr-hint">Drag to spin. Click a card to open the project.</p>
      <ul className="wr-list">
        {projects.map((p) => (
          <li key={p.id}>
            <button
              type="button"
              onClick={(e) => {
                openerRef.current = e.currentTarget;
                showDialog(p);
              }}
            >
              {p.name}
            </button>
          </li>
        ))}
      </ul>
      <dialog
        ref={dialogRef}
        className="wr-dialog"
        aria-labelledby="wr-title"
        onClose={() => {
          setOpen(null);
          openerRef.current?.focus();
        }}
      >
        {open && <CaseStudy project={open} onClose={close} heroRef={heroRef} />}
      </dialog>
    </section>
  );
}
