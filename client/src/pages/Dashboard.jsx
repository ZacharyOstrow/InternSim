import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../services/api';
import TicketCard from '../components/TicketCard';
import ProgressRing from '../components/ProgressRing';

export default function Dashboard() {
  const [tickets, setTickets] = useState([]);
  const [progress, setProgress] = useState(null);
  const [loading, setLoading] = useState(true);
  const [seeding, setSeeding] = useState(false);
  const [error, setError] = useState('');
  const [viewMode, setViewMode] = useState('standard');
  const navigate = useNavigate();

  useEffect(() => { loadData(); }, []);

  async function loadData() {
    setLoading(true);
    setError('');
    try {
      const [ticketsRes, progressRes] = await Promise.all([
        api.getTickets(),
        api.getProgress(),
      ]);
      setTickets(ticketsRes.tickets);
      setProgress(progressRes.progress || { completedTickets: [], averageScore: 0 });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  async function handleSeed() {
    setSeeding(true);
    try {
      await api.seedTickets();
      await loadData();
    } catch (err) {
      setError(err.message);
    } finally {
      setSeeding(false);
    }
  }

  async function handleReset() {
    if (!window.confirm('Reset all your progress? This cannot be undone.')) return;
    try {
      await api.resetProgress();
      await loadData();
    } catch (err) {
      setError(err.message);
    }
  }

  const completedIds = new Set(
    (progress?.completedTickets || []).map((t) => (typeof t === 'object' ? t._id : t))
  );
  const completedCount = completedIds.size;
  const totalCount = tickets.length;
  const progressPct = totalCount ? Math.round((completedCount / totalCount) * 100) : 0;
  const avgScore = progress?.averageScore || 0;
  const nextTicket = tickets.find((t) => !completedIds.has(t._id));

  if (loading) {
    return (
      <div className="loading-screen">
        <div className="spinner" />
        <p>Loading InternSim…</p>
      </div>
    );
  }

  return (
    <div className="dashboard">
      <section className="hero">
        <div className="hero-text">
          <span className="hero-eyebrow">Software Engineering Internship Simulator</span>
          <h1>Welcome to InternSim</h1>
          <p className="hero-sub">
            Practice real internship skills — debugging broken code, reading tickets,
            tracing data flow, and explaining fixes clearly. Each ticket is a scenario
            from a real engineering team.
          </p>
          {nextTicket ? (
            <button
              className="btn btn-primary btn-lg"
              onClick={() => navigate(`/ticket/${nextTicket._id}`)}
            >
              {completedCount === 0 ? 'Start Simulation →' : 'Continue →'}
            </button>
          ) : completedCount === totalCount && totalCount > 0 ? (
            <div className="all-done-banner">
              🎉 You've completed all tickets! Reset to run through them again.
            </div>
          ) : null}
        </div>
        <div className="hero-stats">
          <ProgressRing pct={progressPct} size={120} />
          <div className="stat-row">
            <StatCard label="Completed" value={`${completedCount} / ${totalCount}`} />
            <StatCard label="Avg Score" value={avgScore > 0 ? `${avgScore}%` : '—'} accent={scoreColor(avgScore)} />
          </div>
        </div>
      </section>

      {error && (
        <div className="alert alert-error">
          {error}
          {tickets.length === 0 && (
            <button className="btn btn-sm btn-secondary" onClick={handleSeed} disabled={seeding}>
              {seeding ? 'Seeding…' : 'Seed Tickets'}
            </button>
          )}
        </div>
      )}

      {tickets.length === 0 && !error && (
        <div className="empty-state">
          <h3>No tickets in the database yet.</h3>
          <p>Click below to load the starter ticket set.</p>
          <button className="btn btn-primary" onClick={handleSeed} disabled={seeding}>
            {seeding ? 'Seeding…' : 'Load Starter Tickets'}
          </button>
        </div>
      )}

      {tickets.length > 0 && (
        <>
          <div className="section-header">
            <div className="dash-view-tabs">
              {['standard', 'jira', 'servicenow'].map((m) => (
                <button
                  key={m}
                  className={`view-tab${viewMode === m ? ' view-tab--active' : ''}`}
                  onClick={() => setViewMode(m)}
                >
                  {m === 'standard' ? 'Standard' : m === 'jira' ? 'Jira Sprint' : 'ServiceNow Queue'}
                </button>
              ))}
            </div>
            <div className="section-actions">
              <button className="btn btn-ghost btn-sm" onClick={handleSeed} disabled={seeding}>
                {seeding ? 'Reseeding…' : 'Reset Tickets'}
              </button>
              {completedCount > 0 && (
                <button className="btn btn-ghost btn-sm danger" onClick={handleReset}>
                  Reset Progress
                </button>
              )}
            </div>
          </div>

          {viewMode === 'standard' && (
            <div className="ticket-grid">
              {tickets.map((ticket) => (
                <TicketCard
                  key={ticket._id}
                  ticket={ticket}
                  completed={completedIds.has(ticket._id)}
                  onClick={() => navigate(`/ticket/${ticket._id}`)}
                />
              ))}
            </div>
          )}

          {viewMode === 'jira' && (
            <JiraSprintBoard
              tickets={tickets}
              completedIds={completedIds}
              nextTicket={nextTicket}
              onOpen={(id) => navigate(`/ticket/${id}`)}
            />
          )}

          {viewMode === 'servicenow' && (
            <ServiceNowQueue
              tickets={tickets}
              completedIds={completedIds}
              nextTicket={nextTicket}
              onOpen={(id) => navigate(`/ticket/${id}`)}
            />
          )}
        </>
      )}
    </div>
  );
}

// ─── Jira Sprint Board ────────────────────────────────────────────────────────

function JiraSprintBoard({ tickets, completedIds, nextTicket, onOpen }) {
  const inProgressIds = new Set(nextTicket ? [nextTicket._id] : []);
  const todo       = tickets.filter((t) => !completedIds.has(t._id) && !inProgressIds.has(t._id));
  const inProgress = tickets.filter((t) => inProgressIds.has(t._id));
  const done       = tickets.filter((t) => completedIds.has(t._id));

  return (
    <div className="sprint-board">
      <div className="sprint-banner">
        <div className="sprint-banner-left">
          <span className="sprint-name">Sprint 4</span>
          <span className="sprint-sep">·</span>
          <span className="sprint-project">INTERN Board</span>
          <span className="sprint-active-chip">Active</span>
        </div>
        <div className="sprint-banner-right">
          Apr 14 – Apr 28, 2026 · {tickets.length} issues
        </div>
      </div>

      <div className="sprint-columns">
        <SprintCol title="TO DO" count={todo.length} accent="#64748b">
          {todo.map((t) => <JiraIssueCard key={t._id} ticket={t} onClick={() => onOpen(t._id)} />)}
        </SprintCol>
        <SprintCol title="IN PROGRESS" count={inProgress.length} accent="#f59e0b">
          {inProgress.map((t) => <JiraIssueCard key={t._id} ticket={t} active onClick={() => onOpen(t._id)} />)}
        </SprintCol>
        <SprintCol title="DONE" count={done.length} accent="#22c55e">
          {done.map((t) => <JiraIssueCard key={t._id} ticket={t} done onClick={() => onOpen(t._id)} />)}
        </SprintCol>
      </div>
    </div>
  );
}

function SprintCol({ title, count, accent, children }) {
  return (
    <div className="sprint-col">
      <div className="sprint-col-header" style={{ borderTopColor: accent }}>
        <span className="sprint-col-title" style={{ color: accent }}>{title}</span>
        <span className="sprint-col-count">{count}</span>
      </div>
      <div className="sprint-col-body">
        {children}
        {count === 0 && <div className="sprint-empty">No issues</div>}
      </div>
    </div>
  );
}

function JiraIssueCard({ ticket, active, done, onClick }) {
  const priority = jiraPriority(ticket.difficulty);
  const points   = ticket.difficulty === 'Hard' ? 8 : ticket.difficulty === 'Medium' ? 5 : 3;
  const key      = `INTERN-${ticket.order || 1}`;

  return (
    <div className={`jira-issue-card${active ? ' jira-issue-card--active' : ''}${done ? ' jira-issue-card--done' : ''}`} onClick={onClick}>
      <div className="jic-top">
        <span className="jic-type">🐛</span>
        <span className="jic-key">{key}</span>
        {done && <span className="jic-done-check">✓</span>}
      </div>
      <div className="jic-title">{ticket.title}</div>
      <div className="jic-footer">
        <span className="jic-category">{ticket.category}</span>
        <div className="jic-right">
          <span className="jic-priority" style={{ color: priority.color }} title={priority.label}>{priority.icon}</span>
          <span className="jic-points">{points}</span>
          <div className="jic-avatar">ME</div>
        </div>
      </div>
    </div>
  );
}

// ─── ServiceNow Incident Queue ────────────────────────────────────────────────

function ServiceNowQueue({ tickets, completedIds, nextTicket, onOpen }) {
  const nextId = nextTicket?._id;

  function stateFor(ticket) {
    if (completedIds.has(ticket._id)) return { label: 'Resolved',    color: '#22c55e', bg: 'rgba(34,197,94,0.12)' };
    if (ticket._id === nextId)         return { label: 'In Progress', color: '#f59e0b', bg: 'rgba(245,158,11,0.12)' };
    return                                    { label: 'New',         color: '#60a5fa', bg: 'rgba(96,165,250,0.12)' };
  }

  function priorityFor(difficulty) {
    if (difficulty === 'Hard')   return { label: '1 - Critical', color: '#ef4444' };
    if (difficulty === 'Medium') return { label: '2 - High',     color: '#f97316' };
    return                              { label: '3 - Moderate', color: '#22c55e' };
  }

  return (
    <div className="sn-queue-wrap">
      <div className="sn-queue-topbar">
        <div className="sn-queue-topbar-left">
          <span className="sn-queue-module">Incident</span>
          <span className="sn-queue-view">All Open Incidents</span>
        </div>
        <span className="sn-queue-count">{tickets.length} records</span>
      </div>

      <div className="sn-queue-table">
        <div className="sn-queue-thead">
          <div className="sn-queue-th sn-col-num">Number</div>
          <div className="sn-queue-th sn-col-desc">Short description</div>
          <div className="sn-queue-th sn-col-pri">Priority</div>
          <div className="sn-queue-th sn-col-state">State</div>
          <div className="sn-queue-th sn-col-cat">Category</div>
          <div className="sn-queue-th sn-col-assign">Assigned to</div>
        </div>

        {tickets.map((ticket, i) => {
          const state    = stateFor(ticket);
          const priority = priorityFor(ticket.difficulty);
          const incNum   = `INC${String((ticket.order || i + 1) * 1000 + 7438).padStart(7, '0')}`;
          return (
            <div
              key={ticket._id}
              className={`sn-queue-row${i % 2 === 0 ? ' sn-queue-row--alt' : ''}`}
              onClick={() => onOpen(ticket._id)}
            >
              <div className="sn-queue-td sn-col-num sn-inc-num">{incNum}</div>
              <div className="sn-queue-td sn-col-desc sn-inc-desc">{ticket.title}</div>
              <div className="sn-queue-td sn-col-pri">
                <span className="sn-pri-chip" style={{ color: priority.color }}>{priority.label}</span>
              </div>
              <div className="sn-queue-td sn-col-state">
                <span className="sn-state-chip" style={{ color: state.color, background: state.bg }}>{state.label}</span>
              </div>
              <div className="sn-queue-td sn-col-cat">{ticket.category}</div>
              <div className="sn-queue-td sn-col-assign">
                {completedIds.has(ticket._id) ? 'You (Intern)' : ticket._id === nextTicket?._id ? 'You (Intern)' : '— Unassigned —'}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

function jiraPriority(difficulty) {
  if (difficulty === 'Hard')   return { label: 'High',   color: '#ef4444', icon: '↑' };
  if (difficulty === 'Medium') return { label: 'Medium', color: '#f59e0b', icon: '→' };
  return                              { label: 'Low',    color: '#22c55e', icon: '↓' };
}

function StatCard({ label, value, accent }) {
  return (
    <div className="stat-card">
      <div className="stat-value" style={accent ? { color: accent } : {}}>{value}</div>
      <div className="stat-label">{label}</div>
    </div>
  );
}

function scoreColor(score) {
  if (score >= 80) return '#22c55e';
  if (score >= 55) return '#f59e0b';
  if (score > 0) return '#ef4444';
  return undefined;
}
