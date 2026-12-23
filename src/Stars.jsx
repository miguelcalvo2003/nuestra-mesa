export default function Stars({ value = 0, onChange, label }) {
  return <span className="relative inline-block text-xl leading-none tracking-wider text-sand">★★★★★
    <span className="absolute inset-0 overflow-hidden whitespace-nowrap text-clay" style={{ width: `${value * 20}%` }}>★★★★★</span>
    {onChange && <input type="range" min="0" max="5" step="0.5" value={value} aria-label={label}
      onChange={e => onChange(+e.target.value)} className="absolute inset-0 w-full opacity-0 cursor-pointer" />}
  </span>
}
