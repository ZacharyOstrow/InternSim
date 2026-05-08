const config = {
  Easy:   { className: 'badge-easy',   label: 'Easy' },
  Medium: { className: 'badge-medium', label: 'Medium' },
  Hard:   { className: 'badge-hard',   label: 'Hard' },
};

export default function DifficultyBadge({ difficulty }) {
  const { className, label } = config[difficulty] || config.Easy;
  return <span className={`badge ${className}`}>{label}</span>;
}
