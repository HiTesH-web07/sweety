import { getStatus } from '../glucose.js';

export default function StatusBadge({ value }) {
  const { id, label } = getStatus(value);
  return <span className={`badge status-${id}`}>{label}</span>;
}
