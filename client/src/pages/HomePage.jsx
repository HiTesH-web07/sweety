import { Link } from 'react-router-dom';
import DayPreview from '../components/DayPreview.jsx';
import Logo from '../components/Logo.jsx';
import './HomePage.css';

const FEATURES = [
  {
    title: 'Quick to record',
    text: 'Choose a time slot, enter the number, done. One reading for each of the 4 slots.',
  },
  {
    title: 'Hard to get wrong',
    text: 'Sweety stops values that are out of range, duplicates and future dates.',
  },
  {
    title: 'Easy to review',
    text: 'See your highest, lowest and average for a day, the month so far or last month.',
  },
];

/** What visitors see before they log in. */
export default function HomePage() {
  return (
    <div className="home">
      <header className="home-header">
        <Logo />
        <Link to="/login">Log in</Link>
      </header>
      <main>
        <section className="home-hero">
          <h1>
            <span>Four readings a day.</span> <span>One clear picture.</span>
          </h1>
          <p>
            Sweety is a simple logbook for people with diabetes. Record your blood glucose and see
            how your day and month are going.
          </p>
          <Link className="button home-start" to="/register">
            Create an account
          </Link>
        </section>
        <DayPreview />
        <ul className="home-features">
          {FEATURES.map(({ title, text }) => (
            <li key={title}>
              <h2>{title}</h2>
              <p>{text}</p>
            </li>
          ))}
        </ul>
      </main>
    </div>
  );
}
