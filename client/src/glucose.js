/** The status of a reading in mg/dl. The `id` picks the badge colour in base.css. */
export function getStatus(value) {
  if (value < 70) return { id: 'low', label: 'Low' };
  if (value <= 140) return { id: 'in-range', label: 'In range' };
  if (value <= 180) return { id: 'elevated', label: 'Slightly elevated' };
  return { id: 'high', label: 'High' };
}
