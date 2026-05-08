import DifficultyBadge from './DifficultyBadge';

const categoryIcons = {
  'Debugging':      '🐛',
  'Requirements':   '📋',
  'API Issue':      '🔌',
  'Database Issue': '🗄️',
  'Frontend Bug':   '🖥️',
  'Backend Bug':    '⚙️',
};

export default function TicketCard({ ticket, completed, onClick }) {
  const icon = categoryIcons[ticket.category] || '📄';

  return (
    <div
      className={`ticket-card ${completed ? 'ticket-card--done' : ''}`}
      onClick={onClick}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => e.key === 'Enter' && onClick()}
      aria-label={`Open ticket: ${ticket.title}`}
    >
      <div className="ticket-card-top">
        <span className="ticket-card-icon">{icon}</span>
        {completed && <span className="done-check" title="Completed">✓</span>}
      </div>
      <h3 className="ticket-card-title">{ticket.title}</h3>
      <div className="ticket-card-meta">
        <DifficultyBadge difficulty={ticket.difficulty} />
        <span className="ticket-card-category">{ticket.category}</span>
      </div>
      <div className="ticket-card-footer">
        <span className="ticket-card-cta">
          {completed ? 'View / Retry →' : 'View Ticket →'}
        </span>
      </div>
    </div>
  );
}
