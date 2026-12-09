export default function Progress({ value, max = 100, label, tone = 'green' }) {
  const pct = Math.max(0, Math.min(100, max ? (value / max) * 100 : 0));
  return (<div className={`progress tone-${tone}`} role="progressbar" aria-valuemin={0} aria-valuemax={max} aria-valuenow={value} aria-label={label}><div className="progress-fill" style={{ width: `${pct}%` }} /></div>);
}
