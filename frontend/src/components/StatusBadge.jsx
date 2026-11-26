export default function StatusBadge({ value }) {
  const key = (value || "").toLowerCase().replaceAll(" ", "-");
  return <span className={`badge badge-${key}`}>{value}</span>;
}
