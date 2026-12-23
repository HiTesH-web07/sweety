import { CircleCheck } from 'lucide-react';
import { useEffect, useRef } from 'react';

const VISIBLE_MS = 4000;

/** A short message that goes away by itself. */
export default function Toast({ text, onDone }) {
  const latestOnDone = useRef(onDone);
  latestOnDone.current = onDone;

  useEffect(() => {
    const timer = setTimeout(() => latestOnDone.current(), VISIBLE_MS);
    return () => clearTimeout(timer);
  }, []);

  return (
    <p className="toast">
      <CircleCheck size={18} aria-hidden="true" />
      {text}
    </p>
  );
}
