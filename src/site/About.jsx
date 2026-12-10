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

export function About() {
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
          <p className="ab-intro">{a.intro}</p>
        </div>
      </section>
      <section className="ab-story bd-wrap" aria-label="Our story">
        {a.story.map((t) => (
          <p key={t}>{t}</p>
        ))}
        <p className="ab-moat">{a.moat}</p>
        <p>{a.dream}</p>
        <Button href={bookingUrl}>Book a Call</Button>
      </section>
      <div className="ab-ticker" aria-hidden="true">
        <div className="ab-ticker-track">
          {[0, 1].map((copy) => (
            <span key={copy} className="ab-ticker-set">
              {a.ticker.map((t) => (
                <span key={t} className="ab-ticker-item">
                  {t}
                  <i />
                </span>
              ))}
            </span>
          ))}
        </div>
      </div>
      <section className="ab-why bd-wrap" aria-labelledby="ab-why-title">
        <h2 id="ab-why-title">{a.whyTitle}</h2>
        {a.why.map((t) => (
          <p key={t}>{t}</p>
        ))}
        <p className="ab-why-close">{a.whyClose}</p>
        <a className="ab-why-link" href={a.whyLink.href} target="_blank" rel="noreferrer">
          {a.whyLink.label} ↗
        </a>
      </section>
    </>
  );
}
