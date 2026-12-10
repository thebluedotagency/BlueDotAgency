import {aboutPage, bookingUrl, email} from './content.js';
import {Button, Shell} from './Layout.jsx';
import {Home} from './Home.jsx';

function Contact() {
  return (
    <section className="bd-page bd-wrap" aria-labelledby="contact-title">
      <p className="bd-tag blue">Contact</p>
      <h1 id="contact-title">
        Have a Project in
        <br />
        Mind? Let’s Talk
      </h1>
      <div className="bd-contact-rows">
        <a href={`mailto:${email}`}>
          <strong>Email</strong>
          <span>{email}</span>
        </a>
        <a href={bookingUrl}>
          <strong>Prefer to talk?</strong>
          <span>Book a Call</span>
        </a>
      </div>
    </section>
  );
}

function About() {
  return (
    <section className="bd-page bd-wrap bd-founders" aria-labelledby="founders-title">
      <figure className="bd-founders-photo">
        <img src="/assets/blue-dot/about/founders.webp" alt={aboutPage.photoAlt} width="1000" height="1400" />
        <figcaption>{aboutPage.caption}</figcaption>
      </figure>
      <div className="bd-founders-copy">
        <p className="bd-tag blue">{aboutPage.tag}</p>
        <h1 id="founders-title">{aboutPage.title}</h1>
        {aboutPage.people.map((t) => (
          <p key={t}>{t}</p>
        ))}
        <p>{aboutPage.together}</p>
        <p>{aboutPage.wave}</p>
        <p className="bd-founders-moat">{aboutPage.moat}</p>
        <p>{aboutPage.dream}</p>
        <Button href={bookingUrl}>Book a Call</Button>
      </div>
    </section>
  );
}

function NotFound() {
  return (
    <section className="bd-page bd-wrap">
      <p className="bd-tag blue">404</p>
      <h1>Page not found.</h1>
      <Button href="/">Back to Blue Dot</Button>
    </section>
  );
}

export function Site({path}) {
  return (
    <Shell>
      {path === '/' ? <Home /> : path === '/contact' ? <Contact /> : path === '/about' ? <About /> : <NotFound />}
    </Shell>
  );
}
