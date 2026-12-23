import { Droplet } from 'lucide-react';
import { Link } from 'react-router-dom';

/** The logo, which always leads to the home page. */
export default function Logo() {
  return (
    <Link to="/" className="logo" aria-label="Sweety home page">
      <span className="logo-icon">
        <Droplet size={18} fill="currentColor" aria-hidden="true" />
      </span>
      Sweety
    </Link>
  );
}
