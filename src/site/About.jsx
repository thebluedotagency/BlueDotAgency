import {useEffect, useRef, useState} from 'react';
import '@fontsource/anton/latin-400.css';
import '@fontsource/caveat/latin-600.css';
import {aboutPage as a, bookingUrl} from './content.js';
import {Button} from './Layout.jsx';
import './about.css';

// Small hand-drawn arrows from each note toward the photo.
function RandyArrow() {
  return (
    <svg className="ab-arrow ab-arrow-randy" viewBox="0 0 60 48" aria-hidden="true">
      <path d="M6 8 C 26 4, 44 14, 50 38" />
      <path d="M42 30 L 50 40 L 56 28" />
    </svg>
  );
}

function IrisArrow() {
  return (
    <svg className="ab-arrow ab-arrow-iris" viewBox="0 0 60 48" aria-hidden="true">
      <path d="M54 40 C 34 44, 16 34, 10 10" />
      <path d="M4 20 L 10 8 L 18 18" />
    </svg>
  );
}

// Pale Blue Dot video: a still with a play button, the YouTube player loads only on click.
function WhyVideo() {
  const [on, setOn] = useState(false);
  const v = a.whyVideo;
  return (
    <div className="ab-video">
      {on ? (
        <iframe
          src={`https://www.youtube-nocookie.com/embed/${v.id}?autoplay=1&rel=0`}
          title={v.title}
          allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
          allowFullScreen
        />
      ) : (
        <button type="button" className="ab-video-cover" onClick={() => setOn(true)}>
          <img src={`https://i.ytimg.com/vi/${v.id}/maxresdefault.jpg`} alt="" loading="lazy" />
          <span className="ab-play" aria-hidden="true" />
          <span className="ab-sr">Play {v.title}</span>
        </button>
      )}
    </div>
  );
}

export function About() {
  // Fade text in as it scrolls into view.
  useEffect(() => {
    const els = document.querySelectorAll('.ab-fade');
    if (typeof IntersectionObserver === 'undefined') {
      els.forEach((el) => el.classList.add('is-in'));
      return undefined;
    }
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add('is-in');
            io.unobserve(e.target);
          }
        });
      },
      {rootMargin: '0px 0px -12% 0px'},
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);
  const ruleRef = useRef(null);
  const [ruleIn, setRuleIn] = useState(false);
  // Draw the divider line once it scrolls into view.
  useEffect(() => {
    const el = ruleRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setRuleIn(true);
      return undefined;
    }
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setRuleIn(true);
          io.disconnect();
        }
      },
      {rootMargin: '0px 0px -15% 0px'},
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <>
      <section className="ab-hero" aria-labelledby="ab-title">
        <h1 id="ab-title" className="ab-sr">
          The Automation King and Brand Queen
        </h1>
        <div className="ab-side ab-left" aria-hidden="true">
          <p className="ab-big">
            {a.left[0]}
            <br />
            {a.left[1]}
          </p>
        </div>
        <figure className="ab-photo">
          <img src="/assets/blue-dot/about/founders.webp" alt={a.photoAlt} width="1000" height="1400" />
          <p className="ab-note ab-note-randy">{a.randyNote}</p>
          <RandyArrow />
          <p className="ab-note ab-note-iris">{a.irisNote}</p>
          <IrisArrow />
          <span className="ab-hi" aria-hidden="true">
            Hi
          </span>
        </figure>
        <div className="ab-side ab-right">
          <p className="ab-big" aria-hidden="true">
            {a.right[0]}
            <br />
            {a.right[1]}
          </p>
          <p className="ab-tag">{a.tagline}</p>
          <p className="ab-intro">{a.intro}</p>
        </div>
      </section>
      <section className="ab-story bd-wrap" aria-label="Our story">
        {a.story.map((t) => (
          <p key={t} className="ab-fade">
            {t}
          </p>
        ))}
        <p className="ab-moat ab-fade">{a.moat}</p>
        <p className="ab-fade">{a.dream}</p>
        <div className="ab-fade">
          <Button href={bookingUrl}>Book a Call</Button>
        </div>
      </section>
      <div ref={ruleRef} className="ab-rule bd-wrap" aria-hidden="true">
        <span className={ruleIn ? 'ab-rule-line is-in' : 'ab-rule-line'} />
      </div>
      <section className="ab-why bd-wrap" aria-labelledby="ab-why-title">
        <h2 id="ab-why-title" className="ab-fade">
          {a.whyTitle}
        </h2>
        {a.why.map((t) => (
          <p key={t} className="ab-fade">
            {t}
          </p>
        ))}
        <div className="ab-fade">
          <WhyVideo />
        </div>
        {a.whyAfter.map((t) => (
          <p key={t} className="ab-fade">
            {t}
          </p>
        ))}
        <p className="ab-why-close ab-fade">{a.whyClose}</p>
      </section>
    </>
  );
}
