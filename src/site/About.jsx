import '@fontsource/anton/latin-400.css';
import '@fontsource/caveat/latin-600.css';
import {aboutPage as a, bookingUrl} from './content.js';
import {Button} from './Layout.jsx';
import './about.css';

// Hand-drawn arrows from each note to the person it names.
function RandyArrow() {
  return (
    <svg className="ab-arrow ab-arrow-randy" viewBox="0 0 190 170" aria-hidden="true">
      <path d="M10 12 C 90 -2, 158 40, 172 148" />
      <path d="M158 132 L 172 152 L 184 130" />
    </svg>
  );
}

function IrisArrow() {
  return (
    <svg className="ab-arrow ab-arrow-iris" viewBox="0 0 170 300" aria-hidden="true">
      <path d="M150 288 C 162 196, 112 62, 24 16" />
      <path d="M44 8 L 22 15 L 32 36" />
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
          <p className="ab-label">{a.label}</p>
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
    </>
  );
}
