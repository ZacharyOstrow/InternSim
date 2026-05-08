import { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { api } from '../services/api';
import DifficultyBadge from '../components/DifficultyBadge';

const HINT_COST = 10;

export default function TicketPage() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [ticket, setTicket] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [viewMode, setViewMode] = useState('standard'); // 'standard' | 'jira' | 'servicenow'

  const [answer, setAnswer] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState(null);
  const [hintsRevealed, setHintsRevealed] = useState(0);

  const resultRef = useRef(null);

  useEffect(() => { loadTicket(); }, [id]);

  useEffect(() => {
    if (result && resultRef.current) {
      resultRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, [result]);

  async function loadTicket() {
    setLoading(true);
    setError('');
    setResult(null);
    setAnswer('');
    setHintsRevealed(0);
    try {
      const data = await api.getTicket(id);
      setTicket(data.ticket);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!answer.trim()) return;
    setSubmitting(true);
    try {
      const data = await api.submitAnswer(id, answer);
      const finalScore = Math.max(0, data.score - hintsRevealed * HINT_COST);
      setResult({ ...data, score: finalScore });
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) {
    return (
      <div className="loading-screen">
        <div className="spinner" />
        <p>Loading ticket…</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="ticket-page">
        <div className="alert alert-error">{error}</div>
        <button className="btn btn-secondary" onClick={() => navigate('/')}>← Back to Dashboard</button>
      </div>
    );
  }

  if (!ticket) return null;

  const scoreClass = result?.score >= 80 ? 'score-high' : result?.score >= 55 ? 'score-mid' : 'score-low';

  return (
    <div className="ticket-page">
      {/* Breadcrumb */}
      <nav className="breadcrumb">
        <button className="btn-link" onClick={() => navigate('/')}>Dashboard</button>
        <span className="breadcrumb-sep">›</span>
        <span>{ticket.title}</span>
      </nav>

      {/* Ticket header */}
      <div className="ticket-header">
        <div className="ticket-meta-row">
          <DifficultyBadge difficulty={ticket.difficulty} />
          <span className="category-badge">{ticket.category}</span>
        </div>
        <h1 className="ticket-title">{ticket.title}</h1>
      </div>

      {/* View mode tabs */}
      <div className="view-tabs">
        <button
          className={`view-tab${viewMode === 'standard' ? ' view-tab--active' : ''}`}
          onClick={() => setViewMode('standard')}
        >
          Standard
        </button>
        <button
          className={`view-tab${viewMode === 'jira' ? ' view-tab--active' : ''}`}
          onClick={() => setViewMode('jira')}
        >
          Jira Format
        </button>
        <button
          className={`view-tab${viewMode === 'servicenow' ? ' view-tab--active' : ''}`}
          onClick={() => setViewMode('servicenow')}
        >
          ServiceNow Format
        </button>
      </div>

      {/* Main content grid */}
      <div className="ticket-grid-2col">

        {/* Left column — swaps based on viewMode */}
        {viewMode === 'standard' && (
          <div className="ticket-details">
            <Section label="Description">
              <p className="ticket-description">{ticket.description}</p>
            </Section>

            {ticket.codeSnippet && (
              <Section label="Code">
                <pre className="code-block"><code>{ticket.codeSnippet}</code></pre>
              </Section>
            )}

            <div className="behavior-grid">
              <BehaviorCard label="✅ Expected Behavior" text={ticket.expectedBehavior} variant="expected" />
              <BehaviorCard label="❌ Actual Behavior" text={ticket.actualBehavior} variant="actual" />
            </div>

            {ticket.acceptanceCriteria?.length > 0 && (
              <Section label="Acceptance Criteria">
                <div className="ac-list">
                  {ticket.acceptanceCriteria.map((item, i) => (
                    <div key={i} className="ac-item">
                      <span className="ac-checkbox">☐</span>
                      <span>{item}</span>
                    </div>
                  ))}
                </div>
                <p className="ac-note">These are the conditions your fix must satisfy before this ticket can be closed.</p>
              </Section>
            )}

            {ticket.hints?.length > 0 && !result && (
              <Section label="Hints">
                <p className="hint-cost-note">Each hint revealed deducts {HINT_COST} points from your score.</p>
                <div className="hints-list">
                  {ticket.hints.map((hint, i) => (
                    <div key={i} className="hint-item">
                      {i < hintsRevealed ? (
                        <div className="hint-revealed">
                          <span className="hint-num">Hint {i + 1}</span>
                          <p>{hint}</p>
                        </div>
                      ) : (
                        <button className="btn btn-hint" onClick={() => setHintsRevealed(i + 1)}>
                          Reveal Hint {i + 1} (−{HINT_COST} pts)
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </Section>
            )}

            {ticket.comments?.length > 0 && (
              <Section label="Comments">
                <div className="comments-thread">
                  {ticket.comments.map((comment, i) => (
                    <CommentItem key={i} comment={comment} />
                  ))}
                  <div className="comment-you-row">
                    <div className="comment-avatar" style={{ background: '#5b6af5' }}>YOU</div>
                    <div className="comment-you-prompt">Your analysis goes in the answer box →</div>
                  </div>
                </div>
              </Section>
            )}
          </div>
        )}

        {viewMode === 'jira' && <JiraView ticket={ticket} hintsRevealed={hintsRevealed} setHintsRevealed={setHintsRevealed} result={result} />}
        {viewMode === 'servicenow' && <ServiceNowView ticket={ticket} hintsRevealed={hintsRevealed} setHintsRevealed={setHintsRevealed} result={result} />}

        {/* Right column: answer (always visible) */}
        <div className="answer-column">
          {!result ? (
            <div className="answer-card">
              <h2 className="answer-heading">Your Analysis</h2>
              <p className="answer-subtext">
                Explain the root cause, why it happens, and the specific fix. Write as if
                posting a comment that a teammate can act on.
              </p>
              <form onSubmit={handleSubmit}>
                <textarea
                  className="answer-textarea"
                  value={answer}
                  onChange={(e) => setAnswer(e.target.value)}
                  placeholder="Describe the root cause, the mechanism that triggers it, and the specific code change needed…"
                  rows={12}
                  disabled={submitting}
                />
                <div className="answer-footer">
                  <span className="word-count">{answer.trim() ? answer.trim().split(/\s+/).length : 0} words</span>
                  <button type="submit" className="btn btn-primary" disabled={!answer.trim() || submitting}>
                    {submitting ? 'Submitting…' : 'Submit Answer →'}
                  </button>
                </div>
              </form>
            </div>
          ) : (
            <div className="answer-card answer-submitted">
              <h2 className="answer-heading">Your Submitted Answer</h2>
              <p className="submitted-answer-text">{answer}</p>
            </div>
          )}
        </div>
      </div>

      {/* Results */}
      {result && (
        <div className="result-section" ref={resultRef}>
          <div className={`score-card ${scoreClass}`}>
            <div className="score-number">{result.score}</div>
            <div className="score-label">/ 100</div>
            <div className="score-feedback">{result.feedback}</div>
            {hintsRevealed > 0 && (
              <div className="hint-penalty-note">
                ({hintsRevealed} hint{hintsRevealed > 1 ? 's' : ''} used — −{hintsRevealed * HINT_COST} pts applied)
              </div>
            )}
          </div>

          <div className="result-grid">
            {result.strengths?.length > 0 && (
              <ResultPanel title="What You Did Well" icon="✓" variant="strengths">
                <ul>{result.strengths.map((s, i) => <li key={i}>{s}</li>)}</ul>
              </ResultPanel>
            )}
            {result.improvements?.length > 0 && (
              <ResultPanel title="What You Missed" icon="△" variant="improvements">
                <ul>{result.improvements.map((s, i) => <li key={i}>{s}</li>)}</ul>
              </ResultPanel>
            )}
          </div>

          {ticket.acceptanceCriteria?.length > 0 && (
            <div className="ac-result-card">
              <h3 className="solution-title">Acceptance Criteria Review</h3>
              <div className="ac-list">
                {ticket.acceptanceCriteria.map((item, i) => (
                  <div key={i} className={`ac-item ${result.score >= 60 ? 'ac-pass' : 'ac-needs-work'}`}>
                    <span className="ac-checkbox">{result.score >= 60 ? '✓' : '○'}</span>
                    <span>{item}</span>
                  </div>
                ))}
              </div>
              {result.score < 60 && (
                <p className="ac-note ac-note-warn">Review the solution below and make sure your fix satisfies all criteria before marking this ticket done.</p>
              )}
            </div>
          )}

          <div className="solution-card">
            <h3 className="solution-title">Solution Explanation</h3>
            <div className="solution-body">
              {result.solutionExplanation.split('\n').map((line, i) =>
                line.startsWith('```') || line.endsWith('```') ? null : (
                  <p key={i} className={line.startsWith('**') ? 'solution-bold' : ''}>
                    {line.replace(/\*\*/g, '')}
                  </p>
                )
              )}
            </div>
            <CodeBlocks text={result.solutionExplanation} />
          </div>

          <div className="lesson-card">
            <div className="lesson-icon">💡</div>
            <div>
              <div className="lesson-label">Industry Lesson</div>
              <p className="lesson-text">{result.industryLesson}</p>
            </div>
          </div>

          <div className="result-nav">
            <button className="btn btn-secondary" onClick={() => navigate('/')}>← Back to Dashboard</button>
            <button className="btn btn-primary" onClick={() => {
              setResult(null);
              setAnswer('');
              setHintsRevealed(0);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}>Try Again</button>
          </div>
        </div>
      )}
    </div>
  );
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

function jiraPriority(difficulty) {
  if (difficulty === 'Hard')   return { label: 'High',   color: '#ef4444', icon: '↑' };
  if (difficulty === 'Medium') return { label: 'Medium', color: '#f59e0b', icon: '→' };
  return                              { label: 'Low',    color: '#22c55e', icon: '↓' };
}

function snPriority(difficulty) {
  if (difficulty === 'Hard')   return '1 - Critical';
  if (difficulty === 'Medium') return '2 - High';
  return                              '3 - Moderate';
}

function snState() { return 'In Progress'; }

// ─── Jira View ────────────────────────────────────────────────────────────────

function JiraView({ ticket, hintsRevealed, setHintsRevealed, result }) {
  const issueKey = `INTERN-${ticket.order || 1}`;
  const priority = jiraPriority(ticket.difficulty);
  const reporter = ticket.comments?.[0] ?? { author: 'PM Team', role: 'Product Manager', initials: 'PM', avatarColor: '#6366f1' };

  return (
    <div className="jira-view">
      {/* Jira issue header */}
      <div className="jira-header">
        <div className="jira-breadcrumb">
          <span className="jira-project">INTERN</span>
          <span className="jira-sep">/</span>
          <span className="jira-issue-key">{issueKey}</span>
        </div>
        <div className="jira-status-row">
          <div className="jira-type-badge">
            <span className="jira-type-icon">🐛</span> Bug
          </div>
          <div className="jira-status-badge jira-status-inprogress">IN PROGRESS</div>
        </div>
        <h2 className="jira-title">{ticket.title}</h2>
      </div>

      {/* Two-column Jira layout */}
      <div className="jira-body">
        {/* Main content */}
        <div className="jira-main">
          <div className="jira-section">
            <div className="jira-section-label">Description</div>
            <p className="jira-text">{ticket.description}</p>
          </div>

          {ticket.codeSnippet && (
            <div className="jira-section">
              <div className="jira-section-label">Code Snippet</div>
              <pre className="code-block"><code>{ticket.codeSnippet}</code></pre>
            </div>
          )}

          <div className="jira-section">
            <div className="jira-section-label">Steps to Reproduce / Observed Behavior</div>
            <div className="jira-behavior-row">
              <div className="jira-behavior jira-behavior-expected">
                <div className="jira-behavior-head">✅ Expected</div>
                <p>{ticket.expectedBehavior}</p>
              </div>
              <div className="jira-behavior jira-behavior-actual">
                <div className="jira-behavior-head">❌ Actual</div>
                <p>{ticket.actualBehavior}</p>
              </div>
            </div>
          </div>

          {ticket.acceptanceCriteria?.length > 0 && (
            <div className="jira-section">
              <div className="jira-section-label">Acceptance Criteria</div>
              <div className="jira-ac-list">
                {ticket.acceptanceCriteria.map((item, i) => (
                  <div key={i} className="jira-ac-item">
                    <span className="jira-ac-check">☐</span>
                    <span>{item}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {ticket.hints?.length > 0 && !result && (
            <div className="jira-section">
              <div className="jira-section-label">Hints (−{10} pts each)</div>
              <div className="hints-list">
                {ticket.hints.map((hint, i) => (
                  <div key={i}>
                    {i < hintsRevealed ? (
                      <div className="hint-revealed">
                        <span className="hint-num">Hint {i + 1}</span>
                        <p>{hint}</p>
                      </div>
                    ) : (
                      <button className="btn btn-hint" onClick={() => setHintsRevealed(i + 1)}>
                        Reveal Hint {i + 1} (−10 pts)
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Activity / Comments */}
          {ticket.comments?.length > 0 && (
            <div className="jira-section">
              <div className="jira-section-label">Activity</div>
              <div className="jira-activity">
                {ticket.comments.map((c, i) => (
                  <div key={i} className="jira-comment">
                    <div className="jira-comment-avatar" style={{ background: c.avatarColor }}>{c.initials}</div>
                    <div className="jira-comment-body">
                      <div className="jira-comment-meta">
                        <span className="jira-comment-author">{c.author}</span>
                        <span className="jira-comment-role">{c.role}</span>
                        <span className="jira-comment-time">{c.timestamp}</span>
                      </div>
                      <p className="jira-comment-text">{c.text}</p>
                    </div>
                  </div>
                ))}
                <div className="jira-comment">
                  <div className="jira-comment-avatar" style={{ background: '#5b6af5' }}>YOU</div>
                  <div className="jira-comment-prompt">Your comment goes in the answer box →</div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Jira sidebar */}
        <div className="jira-sidebar">
          <div className="jira-field">
            <div className="jira-field-label">Assignee</div>
            <div className="jira-field-value jira-assignee">
              <div className="jira-avatar jira-avatar-you">ME</div>
              <span>You (Intern)</span>
            </div>
          </div>
          <div className="jira-field">
            <div className="jira-field-label">Reporter</div>
            <div className="jira-field-value jira-assignee">
              <div className="jira-avatar" style={{ background: reporter.avatarColor }}>{reporter.initials}</div>
              <span>{reporter.author}</span>
            </div>
          </div>
          <div className="jira-field">
            <div className="jira-field-label">Priority</div>
            <div className="jira-field-value">
              <span className="jira-priority-icon" style={{ color: priority.color }}>{priority.icon}</span>
              <span style={{ color: priority.color, fontWeight: 600 }}>{priority.label}</span>
            </div>
          </div>
          <div className="jira-field">
            <div className="jira-field-label">Labels</div>
            <div className="jira-field-value jira-labels">
              <span className="jira-label-chip">{ticket.category}</span>
              <span className="jira-label-chip">{ticket.difficulty}</span>
            </div>
          </div>
          <div className="jira-field">
            <div className="jira-field-label">Story Points</div>
            <div className="jira-field-value">
              <span className="jira-points">
                {ticket.difficulty === 'Hard' ? 8 : ticket.difficulty === 'Medium' ? 5 : 3}
              </span>
            </div>
          </div>
          <div className="jira-field">
            <div className="jira-field-label">Sprint</div>
            <div className="jira-field-value">Sprint 4 · Active</div>
          </div>
          <div className="jira-field">
            <div className="jira-field-label">Created</div>
            <div className="jira-field-value">2 days ago</div>
          </div>
          <div className="jira-field">
            <div className="jira-field-label">Updated</div>
            <div className="jira-field-value">3 hours ago</div>
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── ServiceNow View ──────────────────────────────────────────────────────────

function ServiceNowView({ ticket, hintsRevealed, setHintsRevealed, result }) {
  const incNumber = `INC${String((ticket.order || 1) * 1000 + 7438).padStart(7, '0')}`;
  const priority = snPriority(ticket.difficulty);
  const caller = ticket.comments?.[0] ?? { author: 'System', initials: 'SY', avatarColor: '#475569' };

  return (
    <div className="sn-view">
      {/* ServiceNow header bar */}
      <div className="sn-header">
        <div className="sn-header-top">
          <div className="sn-number">{incNumber}</div>
          <div className="sn-state-badge">{snState()}</div>
        </div>
        <div className="sn-short-desc">{ticket.title}</div>
      </div>

      {/* Form fields grid */}
      <div className="sn-form">
        <div className="sn-form-row">
          <SnField label="Caller" value={caller.author} />
          <SnField label="Category" value={ticket.category} />
        </div>
        <div className="sn-form-row">
          <SnField label="Priority" value={priority} highlight />
          <SnField label="Assignment Group" value="Engineering — Backend" />
        </div>
        <div className="sn-form-row">
          <SnField label="Assigned To" value="You (Intern)" />
          <SnField label="Impact" value={ticket.difficulty === 'Hard' ? '1 - High' : ticket.difficulty === 'Medium' ? '2 - Medium' : '3 - Low'} />
        </div>
        <div className="sn-form-row">
          <SnField label="Opened" value="2 days ago" />
          <SnField label="Updated" value="3 hours ago" />
        </div>
      </div>

      {/* Description */}
      <div className="sn-section">
        <div className="sn-section-label">Description</div>
        <div className="sn-textarea-box">{ticket.description}</div>
      </div>

      {/* Code */}
      {ticket.codeSnippet && (
        <div className="sn-section">
          <div className="sn-section-label">Attached Code</div>
          <pre className="code-block"><code>{ticket.codeSnippet}</code></pre>
        </div>
      )}

      {/* Expected / Actual */}
      <div className="sn-section">
        <div className="sn-section-label">Impact Analysis</div>
        <div className="sn-form-row">
          <div className="sn-field">
            <div className="sn-field-label">Expected Behavior</div>
            <div className="sn-textarea-box sn-expected">{ticket.expectedBehavior}</div>
          </div>
          <div className="sn-field">
            <div className="sn-field-label">Actual Behavior</div>
            <div className="sn-textarea-box sn-actual">{ticket.actualBehavior}</div>
          </div>
        </div>
      </div>

      {/* Acceptance Criteria */}
      {ticket.acceptanceCriteria?.length > 0 && (
        <div className="sn-section">
          <div className="sn-section-label">Resolution Criteria</div>
          <div className="sn-criteria-list">
            {ticket.acceptanceCriteria.map((item, i) => (
              <div key={i} className="sn-criteria-item">
                <span className="sn-criteria-check">☐</span>
                <span>{item}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Hints */}
      {ticket.hints?.length > 0 && !result && (
        <div className="sn-section">
          <div className="sn-section-label">Knowledge Base Suggestions (−10 pts each)</div>
          <div className="hints-list">
            {ticket.hints.map((hint, i) => (
              <div key={i}>
                {i < hintsRevealed ? (
                  <div className="hint-revealed">
                    <span className="hint-num">Suggestion {i + 1}</span>
                    <p>{hint}</p>
                  </div>
                ) : (
                  <button className="btn btn-hint" onClick={() => setHintsRevealed(i + 1)}>
                    View Suggestion {i + 1} (−10 pts)
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Work Notes */}
      {ticket.comments?.length > 0 && (
        <div className="sn-section">
          <div className="sn-section-label">Work Notes</div>
          <div className="sn-worknotes">
            {ticket.comments.map((c, i) => (
              <div key={i} className="sn-note">
                <div className="sn-note-header">
                  <div className="sn-note-avatar" style={{ background: c.avatarColor }}>{c.initials}</div>
                  <span className="sn-note-author">{c.author}</span>
                  <span className="sn-note-role">{c.role}</span>
                  <span className="sn-note-time">{c.timestamp}</span>
                </div>
                <p className="sn-note-text">{c.text}</p>
              </div>
            ))}
            <div className="sn-note sn-note-you">
              <div className="sn-note-header">
                <div className="sn-note-avatar" style={{ background: '#5b6af5' }}>YOU</div>
                <span className="sn-note-author">You (Intern)</span>
                <span className="sn-note-role">Assignee</span>
              </div>
              <p className="sn-note-prompt">Your work note goes in the answer box →</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function SnField({ label, value, highlight }) {
  return (
    <div className="sn-field">
      <div className="sn-field-label">{label}</div>
      <div className={`sn-field-value${highlight ? ' sn-field-highlight' : ''}`}>{value}</div>
    </div>
  );
}

// ─── Standard sub-components ──────────────────────────────────────────────────

function Section({ label, children }) {
  return (
    <div className="ticket-section">
      <h3 className="section-label">{label}</h3>
      {children}
    </div>
  );
}

function BehaviorCard({ label, text, variant }) {
  return (
    <div className={`behavior-card behavior-${variant}`}>
      <div className="behavior-label">{label}</div>
      <p>{text}</p>
    </div>
  );
}

function CommentItem({ comment }) {
  return (
    <div className="comment-item">
      <div className="comment-avatar" style={{ background: comment.avatarColor }}>
        {comment.initials}
      </div>
      <div className="comment-body">
        <div className="comment-meta">
          <span className="comment-author">{comment.author}</span>
          <span className="comment-role">{comment.role}</span>
          <span className="comment-time">{comment.timestamp}</span>
        </div>
        <p className="comment-text">{comment.text}</p>
      </div>
    </div>
  );
}

function ResultPanel({ title, icon, variant, children }) {
  return (
    <div className={`result-panel result-panel-${variant}`}>
      <div className="result-panel-title">
        <span className="result-panel-icon">{icon}</span>
        {title}
      </div>
      {children}
    </div>
  );
}

function CodeBlocks({ text }) {
  const blocks = [];
  const regex = /```(?:\w+)?\n([\s\S]*?)```/g;
  let match;
  while ((match = regex.exec(text)) !== null) blocks.push(match[1]);
  if (blocks.length === 0) return null;
  return (
    <div className="solution-code-blocks">
      {blocks.map((block, i) => (
        <pre key={i} className="code-block code-block-solution"><code>{block}</code></pre>
      ))}
    </div>
  );
}
