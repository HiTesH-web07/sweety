import { Coffee, Moon, Sun, Sunrise } from 'lucide-react';

const ICONS = {
  morning: Sunrise,
  after_breakfast: Coffee,
  after_lunch: Sun,
  after_dinner: Moon,
};

export default function SlotIcon({ slot }) {
  const Icon = ICONS[slot];
  return <Icon className="slot-icon" size={18} aria-hidden="true" />;
}
