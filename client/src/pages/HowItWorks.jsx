export default function HowItWorks() {
  return (
    <div className="hiw-page">
      <div className="hiw-hero">
        <span className="hero-eyebrow">Intern Survival Guide</span>
        <h1>How Professional Ticketing Works</h1>
        <p className="hiw-hero-sub">
          Most CS programs never cover this. Here's everything you need to know before your first
          day so you don't spend the first week confused about what a "sprint" is.
        </p>
      </div>

      {/* ── What is a ticket ── */}
      <HiwSection id="what-is-a-ticket" icon="🎫" title="What is a Ticket?">
        <p>
          A <strong>ticket</strong> (also called an <em>issue</em> or <em>task</em>) is the atomic
          unit of work at a software company. Every bug fix, new feature, refactor, and doc update
          lives in a ticket. Think of it as a self-contained work order: it says what needs to be
          done, why, how to know when it's done, and who's doing it.
        </p>
        <p>
          Tickets exist so that nothing gets lost in Slack, work can be prioritized and scheduled,
          and anyone on the team can understand the context without asking the person who filed it.
        </p>
        <Callout variant="tip">
          A well-written ticket means the engineer who picks it up can start working with zero
          questions. Writing good tickets is a skill senior engineers respect.
        </Callout>
      </HiwSection>

      {/* ── Anatomy of a ticket ── */}
      <HiwSection id="anatomy" icon="🔬" title="Anatomy of a Ticket">
        <p>Most tickets share these fields, regardless of the tool:</p>
        <div className="hiw-field-list">
          <FieldRow name="Title" desc="One sentence, specific enough to act on. Bad: 'login broken'. Good: 'POST /auth/login returns 500 when email contains uppercase letters'." />
          <FieldRow name="Description" desc="Context: what were you doing, what did you expect, what actually happened? Include steps to reproduce for bugs, user story for features." />
          <FieldRow name="Acceptance Criteria" desc="Testable conditions that must ALL be true before the ticket can be closed. Written as: 'Given X, when Y, then Z.' These are your definition of done." />
          <FieldRow name="Priority" desc="How urgent is this? P0/Critical (wake someone up), P1/High (do today), P2/Medium (this sprint), P3/Low (backlog)." />
          <FieldRow name="Assignee" desc="Who is responsible for completing this ticket. Usually one person." />
          <FieldRow name="Labels / Tags" desc="Categorize the ticket: bug, feature, tech-debt, security, documentation. Used for filtering and reporting." />
          <FieldRow name="Sprint / Milestone" desc="Which 2-week block of work does this belong to? Helps the team know when to expect it." />
          <FieldRow name="Story Points" desc="An estimate of effort (1, 2, 3, 5, 8…). Not hours — relative complexity. A 5-point ticket is roughly twice as hard as a 3-point ticket." />
        </div>
      </HiwSection>

      {/* ── Ticket lifecycle ── */}
      <HiwSection id="lifecycle" icon="🔄" title="The Ticket Lifecycle">
        <p>
          Every ticket moves through a set of <strong>statuses</strong> as work progresses. The
          exact names differ by team, but the flow is always the same:
        </p>
        <div className="hiw-lifecycle">
          <LifecycleStep status="To Do" color="#5b6af5" desc="Filed and prioritized — no one has started work yet." />
          <LifecycleArrow />
          <LifecycleStep status="In Progress" color="#f59e0b" desc="An engineer has picked it up and is actively working on it." />
          <LifecycleArrow />
          <LifecycleStep status="In Review" color="#a855f7" desc="Code is written and a Pull Request is open. Waiting for code review." />
          <LifecycleArrow />
          <LifecycleStep status="Done" color="#22c55e" desc="PR merged, acceptance criteria verified, ticket closed." />
        </div>
        <p style={{ marginTop: '20px' }}>
          Some teams add extra columns like <em>Blocked</em> (waiting on someone else), <em>QA</em>
          (waiting for manual testing), or <em>Ready for Deploy</em> (merged but not yet in
          production). Don't be afraid to ask your team what their specific columns mean.
        </p>
        <Callout variant="warn">
          <strong>Blocked</strong> is a real status — use it. If you're waiting on another team,
          a design file, or access permissions, move the ticket to Blocked and comment explaining
          why. Never let a ticket sit silently in "In Progress" while you wait.
        </Callout>
      </HiwSection>

      {/* ── Common tools ── */}
      <HiwSection id="tools" icon="🛠" title="The Tools You'll Actually Use">
        <div className="hiw-tools-grid">
          <ToolCard
            name="Jira"
            tag="Most common in big companies"
            color="#0052cc"
            desc="The industry standard at larger orgs. Very powerful, very complex. Tickets are called 'issues', boards are per-project, and sprints are managed in Jira. You'll learn it fast by doing."
          />
          <ToolCard
            name="Linear"
            tag="Common at startups"
            color="#5e6ad2"
            desc="A modern, fast alternative to Jira. Clean interface, keyboard-first. Tickets are called 'issues', grouped into cycles (sprints). Heavily used at YC-backed startups."
          />
          <ToolCard
            name="GitHub Issues"
            tag="Open source & small teams"
            color="#238636"
            desc="Built into GitHub repos. Simple: a title, body, labels, and assignees. Good for OSS projects and small teams. Issues are tightly linked to PRs and commits."
          />
          <ToolCard
            name="Notion"
            tag="Docs + lightweight PM"
            color="#ffffff"
            dark
            desc="More of a wiki than a ticket system, but many small teams use Notion databases as a lightweight board. Good for roadmaps and planning docs alongside code work."
          />
          <ToolCard
            name="Asana / Monday"
            tag="Non-engineering teams"
            color="#f06a6a"
            desc="Used more by product, design, and marketing teams. You may get tickets here from a PM or designer. Work the same way conceptually — check status, update when done."
          />
          <ToolCard
            name="Slack"
            tag="Not a ticket system — but used like one"
            color="#4a154b"
            desc="People will ask you things in Slack and expect them to get done. The discipline: if it's real work, file a ticket immediately. 'Slack tasks' that never get ticketed almost always get dropped."
          />
        </div>
      </HiwSection>

      {/* ── Agile & sprints ── */}
      <HiwSection id="agile" icon="⚡" title="Agile, Sprints & the Backlog">
        <p>
          Most software teams run on <strong>Agile</strong>, a development philosophy centered on
          shipping in short cycles, adapting based on feedback, and working as a cross-functional
          team. The most common Agile framework you'll encounter is <strong>Scrum</strong>.
        </p>
        <div className="hiw-concept-grid">
          <ConceptCard term="Sprint" def="A fixed 2-week period during which the team commits to completing a specific set of tickets. At the end, you ship what's done — incomplete work rolls to the next sprint." />
          <ConceptCard term="Backlog" def="The master list of all tickets that haven't been scheduled into a sprint yet. The PM and tech lead prioritize the backlog during planning meetings." />
          <ConceptCard term="Sprint Planning" def="A meeting at the start of each sprint where the team picks which backlog tickets to commit to. You'll estimate story points for your assigned tickets here." />
          <ConceptCard term="Sprint Review" def="At the end of a sprint, the team demos what was built to stakeholders. Shows real, working software — not slides." />
          <ConceptCard term="Retrospective (Retro)" def="A meeting after the sprint review where the team reflects on process: what went well, what to improve, what to change. Blame-free and honest." />
          <ConceptCard term="Kanban" def="An alternative to Scrum with no fixed sprints — work flows continuously. Common in ops/support teams. Same ticket lifecycle, but no sprint commitment." />
        </div>
        <Callout variant="tip">
          As an intern, you probably won't plan the sprint — but you will be asked for estimates.
          Don't guess in hours. Think in complexity relative to other tickets: is this simpler or
          harder than the last thing you finished?
        </Callout>
      </HiwSection>

      {/* ── Standups ── */}
      <HiwSection id="standup" icon="🧍" title="Daily Standups">
        <p>
          Most engineering teams have a <strong>daily standup</strong> — a short (15 min max)
          synchronous or async check-in. Three questions, every day:
        </p>
        <div className="hiw-standup-cards">
          <StandupCard num="1" q="What did I do yesterday?" hint="Name specific tickets or PRs, not vague tasks." />
          <StandupCard num="2" q="What am I doing today?" hint="Be specific. 'Finishing the auth migration and opening the PR' beats 'working on auth'." />
          <StandupCard num="3" q="Is anything blocking me?" hint="This is your daily opportunity to surface blockers. Use it — don't silently struggle." />
        </div>
        <p>
          Standups aren't a status report to your manager — they're for the team to coordinate.
          Keep it tight: no deep technical explanations, no problem-solving in standup. Take
          longer discussions to a follow-up thread.
        </p>
      </HiwSection>

      {/* ── Priority levels ── */}
      <HiwSection id="priority" icon="🚨" title="Priority Levels">
        <p>
          Priority tells the team how urgently a ticket needs attention. Different companies use
          different naming schemes, but they all map to the same four levels:
        </p>
        <div className="hiw-priority-table">
          <PriorityRow
            label="P0 / Critical"
            color="#ef4444"
            meaning="Production is down or data is being corrupted right now. Drop everything."
            example="Payment processing is returning 500 for all users."
          />
          <PriorityRow
            label="P1 / High"
            color="#f97316"
            meaning="Major functionality broken for real users. Fix today, in this sprint."
            example="Users can't reset their passwords — the email is never sent."
          />
          <PriorityRow
            label="P2 / Medium"
            color="#f59e0b"
            meaning="Impactful but has a workaround. Plan for this sprint or next."
            example="Search results are sorted incorrectly when a filter is applied."
          />
          <PriorityRow
            label="P3 / Low"
            color="#22c55e"
            meaning="Nice to fix, no real urgency. Lives in the backlog."
            example="The tooltip on the settings page has a typo."
          />
        </div>
      </HiwSection>

      {/* ── Writing comments ── */}
      <HiwSection id="comments" icon="💬" title="How to Write Good Ticket Comments">
        <p>
          Comments are the paper trail of a ticket. Future you — and your teammates — will read
          them to understand what happened, what was tried, and why decisions were made. Treat
          every comment like a permanent record.
        </p>
        <div className="hiw-compare">
          <CommentExample
            variant="bad"
            label="Bad comment"
            text="I looked into it and it's complicated. Still working on it."
          />
          <CommentExample
            variant="good"
            label="Good comment"
            text={`Root cause: the \`formatDate()\` helper in \`utils/date.ts\` doesn't account for UTC offset on Safari.\n\nRepro: open the app on Safari 17, go to /dashboard. All timestamps show 1 hour early.\n\nFix: switching to \`toLocaleDateString(undefined, { timeZone: 'UTC' })\` in formatDate. PR #412 is up for review.`}
          />
        </div>
        <div className="hiw-comment-tips">
          <CommentTip icon="→" text="Always say what you found, not just what you did." />
          <CommentTip icon="→" text="If you're blocked, name who/what you're waiting on and when you expect a response." />
          <CommentTip icon="→" text="Link to relevant PRs, Slack threads, or docs inline." />
          <CommentTip icon="→" text="If you close a ticket as 'won't fix' or 'not a bug', explain the decision." />
          <CommentTip icon="→" text="Use code formatting for anything technical — error messages, file paths, function names." />
        </div>
      </HiwSection>

      {/* ── Intern tips ── */}
      <HiwSection id="intern-tips" icon="🎓" title="Tips for Your First Week">
        <div className="hiw-tips-list">
          <TipItem
            num="01"
            title="Ask for a ticket before starting any work"
            desc="If your manager asks you to 'look into' something, ask 'should I file a ticket for this?' It shows maturity and ensures the work gets tracked. They will almost always say yes."
          />
          <TipItem
            num="02"
            title="Understand the ticket before opening your editor"
            desc="Read the description, the acceptance criteria, and every comment. Look at linked tickets. 20 minutes of reading saves hours of building the wrong thing."
          />
          <TipItem
            num="03"
            title="Update your ticket as you go"
            desc="Leave comments when you find the root cause, when you open a PR, or when you hit a blocker. Your manager should be able to check the ticket and know exactly where you are."
          />
          <TipItem
            num="04"
            title="Move tickets through statuses — don't leave them stale"
            desc="When you start work, move to 'In Progress'. When your PR is open, move to 'In Review'. Stale tickets in the wrong column confuse everyone and make sprints look broken."
          />
          <TipItem
            num="05"
            title="Estimate high, deliver early"
            desc="When estimating story points, add a point if you're unsure. Missing a sprint commitment because you underestimated is far more disruptive than finishing a day early."
          />
          <TipItem
            num="06"
            title="Surface blockers the moment you hit them"
            desc="Don't wait until standup. If you're blocked at 2pm, post in Slack immediately. Every hour you wait is an hour of lost progress the team could have unstuck."
          />
          <TipItem
            num="07"
            title="Write clear PR descriptions"
            desc="Link back to the ticket. Explain what you changed and why (not what Git already shows). Include a screenshot for UI changes. Make the reviewer's job easy."
          />
        </div>
      </HiwSection>

      {/* ── Glossary ── */}
      <HiwSection id="glossary" icon="📖" title="Quick Glossary">
        <div className="hiw-glossary">
          {[
            ['Epic', 'A large body of work made up of many tickets (e.g., "Revamp onboarding flow").'],
            ['Story', 'A ticket written from the user\'s perspective: "As a user, I want to reset my password so that I can regain access to my account."'],
            ['Bug', 'A ticket documenting a defect in existing behavior.'],
            ['Spike', 'A time-boxed research ticket — "investigate X, report findings." Has a time limit, not a deliverable.'],
            ['Hotfix', 'An urgent fix deployed directly to production, bypassing normal sprint cycle. Usually for P0 issues.'],
            ['Tech Debt', 'Code that works but was written quickly or poorly. Tech debt tickets are improvements that don\'t add features.'],
            ['DoD', 'Definition of Done — the team-wide criteria that all tickets must meet before being closed (tests pass, code reviewed, deployed, etc.).'],
            ['WIP Limit', 'Work in Progress limit — a constraint on how many tickets can be "In Progress" at once, to prevent context-switching overload.'],
            ['Velocity', 'The number of story points a team completes per sprint. Used to predict how much work fits in future sprints.'],
          ].map(([term, def]) => (
            <GlossaryRow key={term} term={term} def={def} />
          ))}
        </div>
      </HiwSection>
    </div>
  );
}

// ─── Sub-components ───────────────────────────────────────────────────────────

function HiwSection({ icon, title, children }) {
  return (
    <section className="hiw-section">
      <div className="hiw-section-header">
        <span className="hiw-section-icon">{icon}</span>
        <h2 className="hiw-section-title">{title}</h2>
      </div>
      <div className="hiw-section-body">{children}</div>
    </section>
  );
}

function Callout({ variant, children }) {
  return <div className={`hiw-callout hiw-callout-${variant}`}>{children}</div>;
}

function FieldRow({ name, desc }) {
  return (
    <div className="hiw-field-row">
      <div className="hiw-field-name">{name}</div>
      <div className="hiw-field-desc">{desc}</div>
    </div>
  );
}

function LifecycleStep({ status, color, desc }) {
  return (
    <div className="lifecycle-step">
      <div className="lifecycle-badge" style={{ background: `${color}1a`, border: `1px solid ${color}55`, color }}>
        {status}
      </div>
      <p className="lifecycle-desc">{desc}</p>
    </div>
  );
}

function LifecycleArrow() {
  return <div className="lifecycle-arrow">→</div>;
}

function ToolCard({ name, tag, color, desc, dark }) {
  return (
    <div className="hiw-tool-card">
      <div className="hiw-tool-top">
        <div className="hiw-tool-dot" style={{ background: color, border: dark ? '1px solid #444' : 'none' }} />
        <div>
          <div className="hiw-tool-name">{name}</div>
          <div className="hiw-tool-tag">{tag}</div>
        </div>
      </div>
      <p className="hiw-tool-desc">{desc}</p>
    </div>
  );
}

function ConceptCard({ term, def }) {
  return (
    <div className="hiw-concept-card">
      <div className="hiw-concept-term">{term}</div>
      <p className="hiw-concept-def">{def}</p>
    </div>
  );
}

function StandupCard({ num, q, hint }) {
  return (
    <div className="hiw-standup-card">
      <div className="standup-num">{num}</div>
      <div>
        <div className="standup-q">{q}</div>
        <div className="standup-hint">{hint}</div>
      </div>
    </div>
  );
}

function PriorityRow({ label, color, meaning, example }) {
  return (
    <div className="hiw-priority-row">
      <div className="priority-label" style={{ color, background: `${color}18`, border: `1px solid ${color}40` }}>
        {label}
      </div>
      <div className="priority-content">
        <p className="priority-meaning">{meaning}</p>
        <p className="priority-example"><em>Example: {example}</em></p>
      </div>
    </div>
  );
}

function CommentExample({ variant, label, text }) {
  return (
    <div className={`hiw-comment-example hiw-comment-${variant}`}>
      <div className="hce-label">{label}</div>
      <pre className="hce-text">{text}</pre>
    </div>
  );
}

function CommentTip({ icon, text }) {
  return (
    <div className="hiw-comment-tip">
      <span className="hct-icon">{icon}</span>
      <span>{text}</span>
    </div>
  );
}

function TipItem({ num, title, desc }) {
  return (
    <div className="hiw-tip-item">
      <div className="tip-num">{num}</div>
      <div>
        <div className="tip-title">{title}</div>
        <p className="tip-desc">{desc}</p>
      </div>
    </div>
  );
}

function GlossaryRow({ term, def }) {
  return (
    <div className="hiw-glossary-row">
      <dt className="glossary-term">{term}</dt>
      <dd className="glossary-def">{def}</dd>
    </div>
  );
}
