/** A soft grey block that holds the place of content while it loads. */
export default function Loading() {
  return (
    <div className="loading" role="status">
      <span className="visually-hidden">Loading…</span>
    </div>
  );
}
