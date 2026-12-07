import {useEffect, useRef, useState} from 'react';
import {bookingUrl} from '../content/site.js';
import {trackBookCall} from '../lib/automationbuddy.js';
import {
  CONSENT_LABEL,
  EMAIL_STEP,
  MAP_STEP,
  QUESTIONS,
  STEPS,
  answered,
  fmt,
  isEmail,
  leakFor,
  money,
  newMapId,
  offersFor,
  packageFor,
  sendPlan,
  OTHER_MAX,
  picked,
} from '../lib/automationbuddy-realestate.js';

export default function RealEstateApp() {
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState({});
  const [email, setEmail] = useState('');
  const [consent, setConsent] = useState(false);
  const [website, setWebsite] = useState('');
  const [emailError, setEmailError] = useState('');
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(null);
  const [mapId] = useState(newMapId);
  const heading = useRef(null);
  const firstRender = useRef(true);

  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    heading.current?.focus();
  }, [step]);

  const question = QUESTIONS[step];
  const canContinue = question ? answered(question, answers) : true;

  function choose(key, value) {
    setAnswers((prev) => ({...prev, [key]: value}));
  }

  function toggle(key, value) {
    setAnswers((prev) => {
      const list = prev[key] || [];
      return {...prev, [key]: list.includes(value) ? list.filter((v) => v !== value) : [...list, value]};
    });
  }

  function setOther(key, value) {
    setAnswers((prev) => ({...prev, other: {...prev.other, [key]: value}}));
  }

  function setNumber(key, value) {
    setAnswers((prev) => ({...prev, numbers: {...prev.numbers, [key]: value}}));
  }

  async function next() {
    if (step === EMAIL_STEP) {
      if (!isEmail(email)) {
        setEmailError('Enter an email address like you@yourteam.com.');
        return;
      }
      setEmailError('');
      setSending(true);
      setSent(await sendPlan({email, consent, website, mapId, answers}));
      setSending(false);
    }
    setStep((s) => s + 1);
  }

  return (
    <div className="ab">
      <header className="ab-head">
        <a href="/" className="ab-brand">
          <img src="/assets/blue-dot/blue-dot-mark.svg" width="34" height="34" alt="Blue Dot home" />
          <span>Automation Buddy for Real Estate</span>
        </a>
        <div className="ab-progress" aria-hidden="true">
          <div style={{width: `${((step + 1) / (MAP_STEP + 1)) * 100}%`}} />
        </div>
      </header>

      <div className="ab-body">
        <ol className="ab-rail" aria-label="Progress">
          {STEPS.map(({label, from, to}) => (
            <li
              key={label}
              className={step > to ? 'done' : step >= from ? 'now' : ''}
              aria-current={step >= from && step <= to ? 'step' : undefined}
            >
              {label}
            </li>
          ))}
        </ol>

        <main className="ab-main">
          {question?.type === 'one' && (
            <Choices
              headingRef={heading}
              question={question}
              isOn={(option) => answers[question.key] === option}
              onPick={(option) => choose(question.key, option)}
            />
          )}

          {question?.type === 'many' && (
            <Choices
              headingRef={heading}
              question={question}
              multi
              isOn={(option) => (answers[question.key] || []).includes(option)}
              onPick={(option) => toggle(question.key, option)}
            />
          )}

          {question && question.type !== 'number' && picked(question, answers) && (
            <label className="ab-field ab-other">
              <span>What do you mean by Other? (optional)</span>
              <input
                key={question.key}
                type="text"
                maxLength={OTHER_MAX}
                placeholder="Tell us in a few words"
                value={answers.other?.[question.key] ?? ''}
                onChange={(e) => setOther(question.key, e.target.value)}
              />
            </label>
          )}

          {question?.type === 'number' && (
            <>
              <h1 ref={heading} tabIndex={-1} id="ab-question">
                {question.question}
              </h1>
              <p className="ab-hint">{question.hint}</p>
              <label className="ab-field">
                <span className="ab-sr">Your answer</span>
                <span className="ab-num">
                  {question.prefix && <span aria-hidden="true">{question.prefix}</span>}
                  <input
                    key={question.key}
                    type="text"
                    inputMode="numeric"
                    aria-labelledby="ab-question"
                    placeholder={`e.g. ${question.placeholder}`}
                    value={answers.numbers?.[question.key] ?? ''}
                    onChange={(e) => setNumber(question.key, e.target.value.replace(/[^\d.,]/g, ''))}
                    onKeyDown={(e) => e.key === 'Enter' && next()}
                  />
                </span>
              </label>
            </>
          )}

          {step === EMAIL_STEP && (
            <>
              <h1 ref={heading} tabIndex={-1}>
                Your plan is ready. Where should we send it?
              </h1>
              <form
                className="ab-email"
                noValidate
                onSubmit={(e) => {
                  e.preventDefault();
                  next();
                }}
              >
                <input
                  type="email"
                  aria-label="Email"
                  autoComplete="email"
                  placeholder="you@yourteam.com"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    setEmailError('');
                  }}
                  aria-invalid={emailError ? 'true' : undefined}
                  aria-describedby={emailError ? 'ab-email-error' : undefined}
                />
                {emailError && (
                  <p id="ab-email-error" className="ab-error" role="alert">
                    {emailError}
                  </p>
                )}
                <label className="ab-consent">
                  <input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} />
                  {CONSENT_LABEL}
                </label>
                <input
                  className="ab-trap"
                  type="text"
                  name="website"
                  tabIndex={-1}
                  autoComplete="off"
                  aria-hidden="true"
                  value={website}
                  onChange={(e) => setWebsite(e.target.value)}
                />
                <p className="ab-fine">
                  See our <a href="/privacy-policy">privacy policy</a>.
                </p>
              </form>
            </>
          )}

          {step === MAP_STEP && (
            <Plan headingRef={heading} answers={answers} sent={sent} onBook={() => trackBookCall({email, mapId})} />
          )}

          <div className="ab-nav">
            {step > 0 && step < MAP_STEP && (
              <button type="button" className="ab-back" onClick={() => setStep((s) => s - 1)}>
                Back
              </button>
            )}
            {step < MAP_STEP && (
              <button type="button" className="ab-next" onClick={next} disabled={!canContinue || sending}>
                {step === EMAIL_STEP
                  ? sending
                    ? 'Sending'
                    : 'Send my plan'
                  : question?.type === 'number' && !answers.numbers?.[question.key]
                    ? 'Skip'
                    : question?.next || 'Next'}{' '}
                <span aria-hidden="true">&#8594;</span>
              </button>
            )}
          </div>
        </main>
      </div>
    </div>
  );
}

function Choices({headingRef, question, multi = false, isOn, onPick}) {
  return (
    <>
      <h1 ref={headingRef} tabIndex={-1} id="ab-question">
        {question.question}
      </h1>
      {question.hint && <p className="ab-hint">{question.hint}</p>}
      <div className="ab-choices" role={multi ? 'group' : 'radiogroup'} aria-labelledby="ab-question">
        {question.options.map((option) => (
          <button
            key={option}
            type="button"
            role={multi ? 'checkbox' : 'radio'}
            aria-checked={isOn(option)}
            className="ab-choice"
            onClick={() => onPick(option)}
          >
            {option}
          </button>
        ))}
      </div>
    </>
  );
}

function Plan({headingRef, answers, sent, onBook}) {
  const offers = offersFor(answers);
  const leak = leakFor(answers);
  const pkg = packageFor(answers);
  return (
    <section className="ab-map" aria-labelledby="ab-map-title">
      <h1 id="ab-map-title" ref={headingRef} tabIndex={-1}>
        Your top 3 fixes
      </h1>
      <ol className="ab-fixes">
        {offers.map((offer) => (
          <li key={offer.id}>
            <div>
              <strong>{offer.title}</strong>
              <p>{offer.right_now}</p>
              {offer.team && <p>{offer.team}</p>}
            </div>
          </li>
        ))}
      </ol>

      {leak ? (
        <div className="ab-leak">
          <p className="ab-leak-label">Your money leak, from your numbers</p>
          <p className="ab-leak-big">
            {money(leak.monthly)} a month <span>({money(leak.yearly)} a year)</span>
          </p>
          <ul className="ab-math">
            <li>
              {fmt(leak.leads)} leads a month, {fmt(leak.missedOf10)} in 10 missed = {short(leak.missed)} missed leads
            </li>
            <li>
              {short(leak.missed)} missed x {fmt(leak.per100)} closings per 100 = {short(leak.deals)} closings
            </li>
            <li>
              {short(leak.deals)} closings x {money(leak.commission)} = {money(leak.monthly)} a month
            </li>
          </ul>
          <p className="ab-fine">
            This assumes missed leads would close like the ones you reach. It is your math, not a promise.
          </p>
        </div>
      ) : (
        <p className="ab-note">Add your numbers on the call and we will work out your money leak together.</p>
      )}

      <div className="ab-pkg">
        <p className="ab-leak-label">Best fit</p>
        <p>
          <strong>{pkg.name}.</strong> {pkg.line}
        </p>
      </div>

      {sent === false && (
        <p className="ab-note">We couldn't email your plan. Book a call and we'll walk you through it.</p>
      )}
      <a className="ab-call" href={bookingUrl} target="_blank" rel="noopener" onClick={onBook}>
        Book a free call <span aria-hidden="true">&#8594;</span>
      </a>
    </section>
  );
}

// 18 not 18.0, 0.72 stays 0.72.
function short(value) {
  return String(Math.round(value * 100) / 100);
}
