import { ChartLine, Clock, ShieldCheck } from 'lucide-react';
import { Link } from 'react-router-dom';
import { SLOTS } from '../../../shared/readings.js';
import { useAuth } from '../AuthContext.jsx';
import Logo from '../components/Logo.jsx';
import SlotIcon from '../components/SlotIcon.jsx';
import StatusBadge from '../components/StatusBadge.jsx';

const FEATURES = [
  {
    icon: Clock,
    title: '4 Daily Time Slots',
    text: 'Morning fasting, after breakfast, after lunch and after dinner. One reading for each.',
  },
  {
    icon: ShieldCheck,
    title: 'Smart Range Validation',
    text: 'Typing mistakes, duplicates and future dates are caught before they are saved.',
  },
  {
    icon: ChartLine,
    title: 'Instant Monthly Reports',
    text: 'Highest, lowest and average for a day, the month so far and the month before.',
  },
];

const EXAMPLE_VALUES = [96, 148, 134, 118]; // one for each slot; their average is 124

/** A faint glucose curve behind the hero that draws itself once. */
function PulseLine() {
  return (
    <svg
      className="pulse-line"
      viewBox="0 0 1200 300"
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      <path d="M0 210 C90 210 110 240 170 240 S290 90 370 90 480 200 550 200 660 50 740 50 850 190 930 190 1040 120 1090 120 1160 170 1200 170" />
    </svg>
  );
}

/** A picture of the dashboard, so visitors see at once what the app does. */
function PreviewCard() {
  return (
    <figure className="card preview">
      <figcaption>
        <strong>Today</strong> Example day
      </figcaption>
      <ul>
        {SLOTS.map(({ id, label }, index) => (
          <li key={id}>
            <SlotIcon slot={id} />
            <span className="preview-label">{label}</span>
            <span className="preview-value">
              {EXAMPLE_VALUES[index]} <small>mg/dl</small>
            </span>
            <StatusBadge value={EXAMPLE_VALUES[index]} />
          </li>
        ))}
      </ul>
      <p className="preview-average">
        Average{' '}
        <strong>
          124.0 <small>mg/dl</small>
        </strong>
      </p>
    </figure>
  );
}

export default function HomePage() {
  const { user } = useAuth();

  return (
    <div className="home">
      <header className="top-bar">
        <div className="top-bar-inner">
          <Logo />
          <nav className="home-nav">
            {user ? (
              <Link to="/dashboard" className="button">
                Dashboard
              </Link>
            ) : (
              <>
                <Link to="/login" className="text-link">
                  Log in
                </Link>
                <Link to="/register" className="button">
                  Get Started
                </Link>
              </>
            )}
          </nav>
        </div>
      </header>

      <main>
        <section className="hero">
          <PulseLine />
          <div className="hero-text">
            <h1>Track your daily blood glucose without the clutter.</h1>
            <p>
              Record up to 4 readings a day and instantly see daily, <span>month-to-date</span>, and
              monthly insights.
            </p>
            <div className="hero-actions">
              {user ? (
                <Link to="/dashboard" className="button button-large">
                  Open Dashboard
                </Link>
              ) : (
                <>
                  <Link to="/register" className="button button-large">
                    Start Tracking
                  </Link>
                  <Link to="/login" state={{ demo: true }} className="button-quiet button-large">
                    Try Demo
                  </Link>
                </>
              )}
            </div>
          </div>
          <PreviewCard />
        </section>

        <ul className="features">
          {FEATURES.map(({ icon: Icon, title, text }) => (
            <li key={title} className="card">
              <Icon size={22} aria-hidden="true" />
              <h2>{title}</h2>
              <p>{text}</p>
            </li>
          ))}
        </ul>
      </main>

      <footer className="home-footer">
        <p>
          Sweety is a demo project built with React, Express and PostgreSQL. It does not give
          medical advice.
        </p>
      </footer>
    </div>
  );
}
