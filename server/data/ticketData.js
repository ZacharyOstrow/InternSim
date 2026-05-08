// Prebuilt ticket scenarios for InternSim
const tickets = [
  {
    order: 1,
    title: 'TICKET-104: /api/users/profile returns 500 on every request',
    difficulty: 'Easy',
    category: 'Backend Bug',
    description: `A user opened a support ticket saying their profile page stopped loading after yesterday's deployment. The DevOps team confirmed no infrastructure changes were made. You've been assigned to investigate the \`/api/users/profile\` route.

The previous engineer left a note: "I refactored the user routes to use async/await last Thursday."

Your job: read the code, identify the bug, and explain the fix clearly enough that a teammate could apply it without your help.`,
    codeSnippet: `// routes/users.js
router.get('/profile', async (req, res) => {
  try {
    const userId = req.query.userId;
    const user = User.findById(userId);  // line 6
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }
    res.json({ user });
  } catch (err) {
    res.status(500).json({ error: 'Internal server error' });
  }
});`,
    expectedBehavior: 'GET /api/users/profile?userId=<id> returns the user object as JSON with status 200.',
    actualBehavior: 'The route always hits the catch block and returns 500 Internal Server Error, even for valid user IDs.',
    acceptanceCriteria: [
      'GET /api/users/profile?userId=<valid_id> returns HTTP 200 with user JSON',
      'GET /api/users/profile?userId=<nonexistent_id> returns HTTP 404 with { error: "User not found" }',
      'No 500 errors appear in server logs for valid or invalid user IDs',
      'The fix does not change the function signature or route path',
    ],
    comments: [
      {
        author: 'Priya Nair',
        role: 'QA Engineer',
        initials: 'PN',
        avatarColor: '#a855f7',
        timestamp: '2 days ago',
        text: 'Confirmed 100% repro on staging. Any valid userId returns 500. I tried 5 different IDs — same result every time. Logging shows it hits the catch block immediately.',
      },
      {
        author: 'Marcus Webb',
        role: 'Senior Engineer',
        initials: 'MW',
        avatarColor: '#3b82f6',
        timestamp: '2 days ago',
        text: 'I did the async/await refactor Thursday. Can you check if I accidentally missed an await somewhere? That would be my first guess — the catch block fires when a promise resolves unexpectedly.',
      },
      {
        author: 'Jordan Kim',
        role: 'Engineering Manager',
        initials: 'JK',
        avatarColor: '#10b981',
        timestamp: '1 day ago',
        text: 'This is blocking 3 enterprise users from accessing their dashboards. Flagging as high priority. Can we get a fix + deploy by EOD?',
      },
      {
        author: 'Marcus Webb',
        role: 'Senior Engineer',
        initials: 'MW',
        avatarColor: '#3b82f6',
        timestamp: '1 day ago',
        text: "@intern — assigning this to you as a good first bug. Hint: check what `User.findById()` returns before it resolves. The answer is in the async/await docs.",
      },
    ],
    hints: [
      'What does User.findById() return before it resolves?',
      'The refactor note says "async/await" — is it used consistently on every async call in the function?',
      'Try logging the value of `user` right after line 6. What type would it be?',
    ],
    solutionExplanation: `The bug is on line 6: \`User.findById(userId)\` is missing \`await\`.

Without \`await\`, the variable \`user\` holds a pending Mongoose Query object — not the resolved document. Because a Query object is truthy, the \`if (!user)\` guard never fires. When Express tries to serialize the Query object into JSON for \`res.json()\`, it either throws or produces garbage, which lands in the catch block as a 500.

**Fix:** Change line 6 to:
\`\`\`js
const user = await User.findById(userId);
\`\`\`

This is one of the most common async/await migration bugs. The refactor introduced \`async\` on the function but forgot to add \`await\` to the call inside it — a subtle mistake that compiles fine and only fails at runtime.`,
    scoringKeywords: ['await', 'promise', 'async', 'pending', 'query', 'truthy', 'not resolved', 'missing await', 'findById'],
    industryLesson: 'When refactoring callbacks to async/await, audit every async call inside the function — missing a single await is silent at compile time but catastrophic at runtime.',
  },

  {
    order: 2,
    title: 'TICKET-217: Shopping cart count shows stale number after adding items',
    difficulty: 'Easy',
    category: 'Frontend Bug',
    description: `Users on the e-commerce frontend are reporting that after they click "Add to Cart," the cart icon in the navbar still shows the old count. A hard refresh fixes it, but that's obviously not acceptable.

You've been handed the CartContext file. The previous intern wrote it last sprint. Figure out why the count never updates and explain how to fix it.`,
    codeSnippet: `// context/CartContext.jsx
const CartContext = createContext();

export function CartProvider({ children }) {
  const [cart, setCart] = useState([]);

  function addToCart(item) {
    cart.push(item);       // line 8
    setCart(cart);         // line 9
  }

  return (
    <CartContext.Provider value={{ cart, addToCart }}>
      {children}
    </CartContext.Provider>
  );
}`,
    expectedBehavior: 'After calling addToCart(item), any component subscribed to CartContext re-renders and displays the updated item count.',
    actualBehavior: 'The cart array is updated internally but React does not re-render subscribed components. The count stays at its previous value.',
    acceptanceCriteria: [
      'Clicking "Add to Cart" immediately updates the cart count in the navbar without a refresh',
      'addToCart() does not mutate the existing state array',
      'Multiple items can be added in sequence and each addition reflects in the UI',
      'Removing an item also triggers a re-render correctly',
    ],
    comments: [
      {
        author: 'Taylor Brooks',
        role: 'Product Manager',
        initials: 'TB',
        avatarColor: '#f59e0b',
        timestamp: '3 days ago',
        text: 'We got 12 reports of this in the last week. Users are adding items and then going straight to checkout only to find an empty cart. This is causing abandoned purchases.',
      },
      {
        author: 'Aisha Patel',
        role: 'Frontend Lead',
        initials: 'AP',
        avatarColor: '#ec4899',
        timestamp: '3 days ago',
        text: 'A hard refresh fixes it, which tells me this is almost certainly a React state issue rather than a network problem. The data is there, React just doesn\'t know to re-render.',
      },
      {
        author: 'Dev Sharma',
        role: 'Senior Frontend Engineer',
        initials: 'DS',
        avatarColor: '#6366f1',
        timestamp: '2 days ago',
        text: 'I took a quick look at CartContext — the addToCart function looks suspicious to me. @intern can you look at how it\'s modifying state and think about React\'s re-render rules?',
      },
      {
        author: 'Aisha Patel',
        role: 'Frontend Lead',
        initials: 'AP',
        avatarColor: '#ec4899',
        timestamp: '2 days ago',
        text: 'Also worth noting: our cart animation is also broken when this happens. Probably the same root cause. Fix the state issue and we likely fix both.',
      },
    ],
    hints: [
      'React uses reference equality to decide whether to re-render. Does setCart(cart) give React a new reference?',
      'What is the React rule about mutating state directly?',
      'How would you create a new array that includes the existing items plus the new one?',
    ],
    solutionExplanation: `The bug is state mutation on line 8: \`cart.push(item)\` modifies the existing array in place.

On line 9, \`setCart(cart)\` passes the same array reference back to React. React performs a shallow reference check — the reference hasn't changed, so it bails out of re-rendering.

**Fix:**
\`\`\`jsx
function addToCart(item) {
  setCart([...cart, item]);
}
\`\`\`

The spread operator creates a brand-new array containing all existing items plus the new one. React sees a different reference, schedules a re-render, and all subscribed components update.

Never mutate state directly in React. This is one of the most common beginner bugs and one of the first things a code reviewer will flag.`,
    scoringKeywords: ['mutation', 'mutate', 'reference', 'shallow', 'spread', 'new array', 'push', 'immutable', 'same reference', 're-render'],
    industryLesson: 'React state must be treated as immutable. Always create a new object or array rather than mutating the existing one — otherwise React cannot detect the change.',
  },

  {
    order: 3,
    title: 'TICKET-331: Contact form silently fails on submit — no error, no success',
    difficulty: 'Easy',
    category: 'Frontend Bug',
    description: `The marketing team reports that the contact form on the landing page does nothing when you click Submit. No network request is made, no success message appears, and the page just refreshes. Users think they submitted something but nothing is saved.

You have been given the form component. The API integration was added last week. Find the bug.`,
    codeSnippet: `// components/ContactForm.jsx
export default function ContactForm() {
  const [name, setName] = useState('');
  const [message, setMessage] = useState('');

  function handleSubmit() {        // line 6
    fetch('/api/contact', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, message }),
    });
  }

  return (
    <form onSubmit={handleSubmit}>
      <input value={name} onChange={e => setName(e.target.value)} />
      <textarea value={message} onChange={e => setMessage(e.target.value)} />
      <button type="submit">Submit</button>
    </form>
  );
}`,
    expectedBehavior: "Clicking Submit sends a POST request to /api/contact with the form data. The page does not refresh. A success or error message is shown to the user.",
    actualBehavior: "The page refreshes immediately when Submit is clicked. No network request reaches the server.",
    acceptanceCriteria: [
      'Clicking Submit does not cause a page reload',
      'A POST request is sent to /api/contact with the name and message fields',
      'The user sees a success message after a successful submission',
      'The user sees an error message if the request fails',
      'The form fields clear after a successful submission',
    ],
    comments: [
      {
        author: 'Nina Torres',
        role: 'Marketing Manager',
        initials: 'NT',
        avatarColor: '#f97316',
        timestamp: '1 day ago',
        text: 'We ran a campaign yesterday and sent 200 people to the contact page. None of those submissions made it to our CRM. We have no idea how many leads we lost.',
      },
      {
        author: 'Chris Owens',
        role: 'Backend Engineer',
        initials: 'CO',
        avatarColor: '#14b8a6',
        timestamp: '1 day ago',
        text: 'Checked server logs — zero requests hit /api/contact in the last 24 hours. This is definitely a frontend issue, nothing is reaching us.',
      },
      {
        author: 'Aisha Patel',
        role: 'Frontend Lead',
        initials: 'AP',
        avatarColor: '#ec4899',
        timestamp: '23 hours ago',
        text: 'Page is refreshing on submit which means the browser default form behavior is running. The event handler isn\'t stopping it. @intern — look at the handleSubmit function signature closely.',
      },
      {
        author: 'Nina Torres',
        role: 'Marketing Manager',
        initials: 'NT',
        avatarColor: '#f97316',
        timestamp: '20 hours ago',
        text: 'How fast can we get a fix? We want to re-run the campaign but not until this is resolved.',
      },
    ],
    hints: [
      'What is the default behavior of a submit button inside an HTML <form> element?',
      'What parameter does the handleSubmit function need to receive, and what method should be called on it?',
      'The fetch call looks correct — the problem is happening before it even runs.',
    ],
    solutionExplanation: `The bug is on line 6: \`handleSubmit\` does not accept the event object, so it cannot call \`event.preventDefault()\`.

When a form submits in HTML, the default browser behavior is to navigate (or reload) the page. That page reload happens before the JavaScript fetch runs.

**Fix:**
\`\`\`jsx
function handleSubmit(e) {
  e.preventDefault();
  fetch('/api/contact', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name, message }),
  });
}
\`\`\`

Additionally, the fetch promise should be awaited and the function should be \`async\` so you can handle errors and show the user feedback.`,
    scoringKeywords: ['preventDefault', 'default behavior', 'page refresh', 'reload', 'event', 'form submit', 'navigation', 'browser default'],
    industryLesson: "Always call e.preventDefault() in React form submit handlers. The browser's default form behavior will cancel your JavaScript if you forget.",
  },

  {
    order: 4,
    title: 'TICKET-445: User account balance is wrong after transfers',
    difficulty: 'Medium',
    category: 'Debugging',
    description: `A fintech client flagged that user balances are incorrect after a sequence of transfers. A QA engineer reproduced it: start with $1000, make three $100 transfers to different users, and the sender ends up with $750 instead of $700.

The backend engineer says "the math looks fine to me." You've been asked for a second opinion. Review the transfer logic and identify exactly where the calculation goes wrong.`,
    codeSnippet: `// services/transferService.js
async function processTransfer(senderId, recipientId, amount) {
  const sender = await User.findById(senderId);
  const recipient = await User.findById(recipientId);

  if (sender.balance < amount) {
    throw new Error('Insufficient funds');
  }

  sender.balance = sender.balance - amount;
  recipient.balance = recipient.balance + amount;

  // Save both users
  await sender.save();
  await recipient.save();

  // Log the transaction
  await Transaction.create({
    from: senderId,
    to: recipientId,
    amount,
    senderBalance: sender.balance - amount,  // line 18
  });
}`,
    expectedBehavior: "After each transfer, the Transaction log records the sender's balance *after* the deduction. Starting at $1000 with three $100 transfers: logs show $900, $800, $700.",
    actualBehavior: "The sender's actual balance is correct ($700) but the Transaction log shows $800, $700, $600 — off by $100 each time. A separate code path reads `senderBalance` from the log to build the UI, causing the displayed balance to be wrong.",
    acceptanceCriteria: [
      'Transaction log records the correct post-transfer sender balance',
      'Starting at $1000 with a $100 transfer: log shows senderBalance of $900',
      'Three sequential $100 transfers log $900, $800, $700 — not $800, $700, $600',
      'The actual user.balance in the database is unaffected (it was already correct)',
      'No change to the transfer logic itself — only the logging line needs fixing',
    ],
    comments: [
      {
        author: 'Reyna Castillo',
        role: 'QA Engineer',
        initials: 'RC',
        avatarColor: '#a855f7',
        timestamp: '4 days ago',
        text: 'Repro steps: create user with balance $1000, make 3 transfers of $100 each. The actual DB balance is correct at $700 but the transaction history in the UI shows the wrong running balance. Attaching screen recording.',
      },
      {
        author: 'Ben Harlow',
        role: 'Backend Engineer',
        initials: 'BH',
        avatarColor: '#3b82f6',
        timestamp: '4 days ago',
        text: 'The math looks right to me — sender.balance is decremented correctly before save(). Not sure where the display is going wrong. Maybe the frontend is calculating it wrong?',
      },
      {
        author: 'Sarah Chen',
        role: 'Senior Engineer',
        initials: 'SC',
        avatarColor: '#10b981',
        timestamp: '3 days ago',
        text: 'I traced the data flow. The frontend is reading `senderBalance` directly from the Transaction records — it\'s not recalculating. So the bug is in how we write that field, not how we display it. @Ben look at line 18 specifically.',
      },
      {
        author: 'Ben Harlow',
        role: 'Backend Engineer',
        initials: 'BH',
        avatarColor: '#3b82f6',
        timestamp: '3 days ago',
        text: 'Oh no. I see it. I\'ll let @intern work through it but I think I know exactly what\'s happening on that line.',
      },
      {
        author: 'Jordan Kim',
        role: 'Engineering Manager',
        initials: 'JK',
        avatarColor: '#f59e0b',
        timestamp: '2 days ago',
        text: 'This is in our fintech module — we need a fix + a data correction script to patch the bad transaction records already in prod. Treat as P1.',
      },
    ],
    hints: [
      'On line 18, sender.balance has already been updated. What does subtracting amount again produce?',
      'Trace through manually: sender starts at $1000, amount is $100. What is sender.balance at the time line 18 runs?',
      'Is line 18 trying to record the balance before or after the deduction?',
    ],
    solutionExplanation: `The bug is on line 18: \`senderBalance: sender.balance - amount\`.

By the time this line runs, \`sender.balance\` has already been decremented on line 9. So the log records \`(balance - amount) - amount\` — one extra deduction. Starting at $1000 transferring $100: sender.balance is $900 at line 18, then another $100 is subtracted, logging $800 instead of $900.

**Fix:**
\`\`\`js
await Transaction.create({
  from: senderId,
  to: recipientId,
  amount,
  senderBalance: sender.balance,   // already updated — just use it directly
});
\`\`\`

Or if you need the pre-transfer balance, capture it before mutating:
\`\`\`js
const previousBalance = sender.balance;
sender.balance -= amount;
// ...
await Transaction.create({ senderBalance: previousBalance, ... });
\`\`\`

Always be explicit about whether you're recording a pre-operation or post-operation snapshot.`,
    scoringKeywords: ['already updated', 'already decremented', 'double subtraction', 'subtract twice', 'pre-transfer', 'post-transfer', 'snapshot', 'order of operations', 'line 18', 'redundant'],
    industryLesson: "When logging state after mutations, be precise about the moment in time you're capturing. Always trace through the code manually with a concrete example to verify financial calculations.",
  },

  {
    order: 5,
    title: 'TICKET-512: Auth middleware lets unauthenticated requests through to protected routes',
    difficulty: 'Hard',
    category: 'Backend Bug',
    description: `A security audit found that authenticated routes are reachable without a valid JWT token. The auth middleware is in place and appears to be applied, but somehow requests still get through. The middleware was written by a contractor who has since left the company.

This is marked P1 — investigate immediately and explain the exact failure.`,
    codeSnippet: `// middleware/auth.js
const jwt = require('jsonwebtoken');

function authenticate(req, res, next) {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ error: 'No token provided' });
  }

  jwt.verify(token, process.env.JWT_SECRET, (err, decoded) => {
    if (err) {
      res.status(403).json({ error: 'Invalid token' });   // line 13
      return;
    }
    req.user = decoded;
  });

  next();   // line 18
}

module.exports = authenticate;`,
    expectedBehavior: 'Requests with an invalid or expired JWT return 403. Requests without a token return 401. Only valid token requests reach the route handler.',
    actualBehavior: 'Requests with invalid tokens receive a 403 response body BUT the route handler also executes. In some cases both responses are sent, causing "Cannot set headers after they are sent" crashes.',
    acceptanceCriteria: [
      'Requests with no Authorization header receive HTTP 401',
      'Requests with an invalid or expired JWT receive HTTP 403 and do NOT reach the route handler',
      'Requests with a valid JWT reach the route handler with req.user populated',
      'No "Cannot set headers after they are sent" errors appear in logs',
      'The fix does not change the function signature or how it is applied to routes',
    ],
    comments: [
      {
        author: 'Leo Vasquez',
        role: 'Security Engineer',
        initials: 'LV',
        avatarColor: '#ef4444',
        timestamp: '6 hours ago',
        text: 'Our pentest found that sending a request with an obviously fake token like "Bearer abc123" still reaches the protected handler. The 403 is sent but so is the route response. This is a critical security gap.',
      },
      {
        author: 'Marcus Webb',
        role: 'Senior Engineer',
        initials: 'MW',
        avatarColor: '#3b82f6',
        timestamp: '5 hours ago',
        text: 'The middleware was written by the contractor we used in Q2. I\'m seeing "Cannot set headers after they are sent" errors in the logs which usually means two responses are being sent for one request. Something is calling next() at the wrong time.',
      },
      {
        author: 'Leo Vasquez',
        role: 'Security Engineer',
        initials: 'LV',
        avatarColor: '#ef4444',
        timestamp: '4 hours ago',
        text: 'We\'re temporarily blocking external traffic to the /admin routes while this is being investigated. We need a fix and a hotfix deploy within the hour.',
      },
      {
        author: 'Sarah Chen',
        role: 'Senior Engineer',
        initials: 'SC',
        avatarColor: '#10b981',
        timestamp: '3 hours ago',
        text: '@intern this is a great one to learn from. Focus on the relationship between jwt.verify\'s callback and where next() is called. Draw out the execution order on paper if it helps.',
      },
    ],
    hints: [
      "jwt.verify() with a callback is asynchronous. Where is next() called relative to the callback?",
      "Draw the execution order: what runs first — the callback body or line 18?",
      "The fix involves moving next() into the callback's success branch.",
    ],
    solutionExplanation: `The bug is a classic async callback ordering mistake. \`jwt.verify()\` is asynchronous — it invokes its callback later. But \`next()\` on line 18 is called synchronously, immediately after \`jwt.verify()\` is initiated, before the callback runs.

Execution order:
1. \`jwt.verify()\` is called (callback queued, not run yet)
2. \`next()\` on line 18 fires immediately — the route handler starts executing
3. Eventually the callback runs and sends the 403 — but headers were already sent

**Fix:** Move \`next()\` inside the callback's success branch:
\`\`\`js
jwt.verify(token, process.env.JWT_SECRET, (err, decoded) => {
  if (err) {
    return res.status(403).json({ error: 'Invalid token' });
  }
  req.user = decoded;
  next();   // only proceed if token is valid
});
// Do NOT call next() out here
\`\`\`

Alternatively, use the promise-based version: \`jwt.verify(token, secret)\` returns a promise when no callback is passed, making the async flow obvious.`,
    scoringKeywords: ['asynchronous', 'async', 'callback', 'next() called', 'before callback', 'synchronous', 'execution order', 'outside callback', 'move next', 'headers already sent', 'promise'],
    industryLesson: "Never call next() outside of an async callback in Express middleware. If the auth check is asynchronous, next() must live inside the success branch of that callback.",
  },

  {
    order: 6,
    title: 'TICKET-608: Email notifications are sent in wrong order — last action triggers first',
    difficulty: 'Medium',
    category: 'Debugging',
    description: `Users report receiving email notifications out of order. If they complete actions A, B, then C, they receive the C email first, then B, then A. The notification service was recently updated to use async/await.

The engineer who made the change says "I just wrapped the callbacks in async functions, nothing should have changed." Review the notification queue processor and find the ordering bug.`,
    codeSnippet: `// services/notificationService.js
async function processQueue(notifications) {
  notifications.forEach(async (notification) => {
    await sendEmail(notification.to, notification.subject, notification.body);
    await markAsSent(notification.id);
    console.log(\`Sent: \${notification.subject}\`);
  });

  console.log('All notifications processed');
}`,
    expectedBehavior: 'Notifications are sent in the order they appear in the array. "All notifications processed" logs only after every email has been sent.',
    actualBehavior: '"All notifications processed" logs immediately, before any emails are sent. Emails arrive in an unpredictable order depending on how quickly each sendEmail() resolves.',
    acceptanceCriteria: [
      '"All notifications processed" only logs after all emails are confirmed sent',
      'Notifications are delivered in the order they appear in the input array',
      'markAsSent() is called for each notification before moving to the next',
      'If sendEmail() throws, the error is surfaced — not silently swallowed',
    ],
    comments: [
      {
        author: 'Taylor Brooks',
        role: 'Product Manager',
        initials: 'TB',
        avatarColor: '#f59e0b',
        timestamp: '2 days ago',
        text: 'Users are confused — they get an email saying "Your order was delivered" before they get "Your order shipped." This is making us look unreliable. Can we get this fixed before the weekend?',
      },
      {
        author: 'Fatima Al-Rashid',
        role: 'Backend Engineer',
        initials: 'FA',
        avatarColor: '#8b5cf6',
        timestamp: '2 days ago',
        text: 'I did the async/await migration last week. I just converted the callback-based forEach to use async callbacks — I didn\'t think that would change the behavior. Must be something subtle about how async functions interact with forEach.',
      },
      {
        author: 'Marcus Webb',
        role: 'Senior Engineer',
        initials: 'MW',
        avatarColor: '#3b82f6',
        timestamp: '1 day ago',
        text: 'Classic gotcha. forEach doesn\'t know or care about Promises. The outer function sees forEach return undefined immediately and moves on. @intern — research how async/await behaves inside forEach vs for...of.',
      },
      {
        author: 'Fatima Al-Rashid',
        role: 'Backend Engineer',
        initials: 'FA',
        avatarColor: '#8b5cf6',
        timestamp: '1 day ago',
        text: 'Oh wow. I had no idea forEach worked that way. I always assumed await would pause the loop. Lesson learned.',
      },
    ],
    hints: [
      'What does forEach do with the return value of its callback?',
      'When you put async/await inside forEach, does the outer function await each iteration?',
      'What alternative iteration method respects async/await sequentially?',
    ],
    solutionExplanation: `The bug: \`forEach\` does not understand or await async callbacks. Each iteration fires the async callback and immediately moves to the next one — the \`await\` inside only pauses within that callback, not the \`forEach\` loop itself. \`forEach\` returns \`undefined\`, so the outer function resolves instantly.

**Fix — sequential (one at a time, preserves order):**
\`\`\`js
async function processQueue(notifications) {
  for (const notification of notifications) {
    await sendEmail(notification.to, notification.subject, notification.body);
    await markAsSent(notification.id);
    console.log(\`Sent: \${notification.subject}\`);
  }
  console.log('All notifications processed');
}
\`\`\`

**Fix — parallel (faster, order not guaranteed):**
\`\`\`js
async function processQueue(notifications) {
  await Promise.all(
    notifications.map(async (notification) => {
      await sendEmail(notification.to, notification.subject, notification.body);
      await markAsSent(notification.id);
    })
  );
  console.log('All notifications processed');
}
\`\`\`

For ordered delivery, use \`for...of\`. For maximum throughput without order guarantee, use \`Promise.all\` with \`map\`.`,
    scoringKeywords: ['forEach', 'async foreach', 'not awaited', 'for...of', 'for of', 'Promise.all', 'sequential', 'parallel', 'loop', 'iteration', 'callback not awaited', 'returns undefined'],
    industryLesson: 'async/await inside forEach does not pause the loop. Use for...of to process async operations sequentially, or Promise.all with .map() for parallel execution.',
  },

  {
    order: 7,
    title: 'TICKET-719: Product search returns 500 when query contains special characters',
    difficulty: 'Medium',
    category: 'API Issue',
    description: `Customer support has escalated three tickets this week where users searching for products with apostrophes or quotes in the name (e.g., "O'Reilly books", "12\\" cable") get a 500 error instead of results.

A quick look at the server logs shows the error originates in the search route. Inspect the code below and explain both the bug and the security risk it introduces.`,
    codeSnippet: `// routes/products.js
router.get('/search', async (req, res) => {
  try {
    const query = req.query.q;

    // Build a dynamic search query
    const results = await db.query(
      \`SELECT * FROM products WHERE name LIKE '%\${query}%'\`  // line 8
    );

    res.json({ results });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Search failed' });
  }
});`,
    expectedBehavior: "Search returns matching products for any input, including inputs with quotes, apostrophes, and special characters.",
    actualBehavior: "Queries with apostrophes or double quotes cause a SQL syntax error, hitting the catch block and returning 500.",
    acceptanceCriteria: [
      "Search with input \"O'Reilly\" returns matching products without error",
      'Search with input containing double quotes or backslashes returns results without error',
      'User input is never directly interpolated into the SQL string',
      'Parameterized queries or prepared statements are used for all user-supplied values',
      'A malicious input like `\'; DROP TABLE products; --` does not execute as SQL',
    ],
    comments: [
      {
        author: 'Priya Nair',
        role: 'QA Engineer',
        initials: 'PN',
        avatarColor: '#a855f7',
        timestamp: '3 days ago',
        text: 'Searched for "O\'Reilly" and got a 500. Server logs show: `SyntaxError: Unexpected token`. Seems like the apostrophe is breaking something in how the query is built.',
      },
      {
        author: 'Leo Vasquez',
        role: 'Security Engineer',
        initials: 'LV',
        avatarColor: '#ef4444',
        timestamp: '3 days ago',
        text: 'Heads up — this isn\'t just a bug. If user input is going directly into a SQL query, this is a textbook SQL injection vulnerability. Anyone who can reach the search endpoint could potentially read or destroy data. Escalating to P1.',
      },
      {
        author: 'Ben Harlow',
        role: 'Backend Engineer',
        initials: 'BH',
        avatarColor: '#3b82f6',
        timestamp: '2 days ago',
        text: 'Leo is right. I can reproduce the crash with a simple apostrophe and I confirmed you can extract data with a crafted payload. We need this fixed immediately — and we should audit all other routes that touch user input.',
      },
      {
        author: 'Sarah Chen',
        role: 'Senior Engineer',
        initials: 'SC',
        avatarColor: '#10b981',
        timestamp: '2 days ago',
        text: '@intern this is one of the OWASP Top 10 vulnerabilities. Make sure your explanation covers both the crash *and* the security risk — a reviewer will expect you to call out both.',
      },
    ],
    hints: [
      "What happens to the SQL string when query is \"O'Reilly\"? Write it out.",
      "Beyond the crash, what could a malicious user do with this input?",
      "How do parameterized queries solve both problems?",
    ],
    solutionExplanation: `There are two problems here: a bug and a critical security vulnerability.

**The bug:** When \`query\` contains an apostrophe (e.g., "O'Reilly"), the resulting SQL is:
\`SELECT * FROM products WHERE name LIKE '%O'Reilly%'\`
The apostrophe breaks the string literal, causing a syntax error and a 500 response.

**The security vulnerability:** This is a SQL injection vulnerability. A malicious user could send \`q='; DROP TABLE products; --\` and destroy data, or \`q=' OR '1'='1\` to return all records.

**Fix — use parameterized queries:**
\`\`\`js
const results = await db.query(
  'SELECT * FROM products WHERE name LIKE ?',
  [\`%\${query}%\`]
);
\`\`\`

Or with named parameters (depending on your DB driver):
\`\`\`js
const results = await db.query(
  'SELECT * FROM products WHERE name LIKE :pattern',
  { pattern: \`%\${query}%\` }
);
\`\`\`

The driver handles escaping — special characters become literal search terms, not syntax.`,
    scoringKeywords: ['sql injection', 'injection', 'parameterized', 'prepared statement', 'escape', 'apostrophe', 'special character', 'syntax error', 'template literal', 'user input', 'sanitize', 'malicious'],
    industryLesson: 'Never interpolate user input directly into SQL strings. Always use parameterized queries or an ORM. SQL injection is the #1 web vulnerability and entirely preventable.',
  },

  {
    order: 8,
    title: 'TICKET-823: Dashboard data takes 8 seconds to load — users are dropping off',
    difficulty: 'Hard',
    category: 'Database Issue',
    description: `The analytics team flagged that the admin dashboard is taking 8–12 seconds to load user activity data. A performance profiler shows the API call to \`/api/dashboard\` is slow. The database has about 50,000 users, each with multiple activity records.

The engineer who wrote the route says "I fetch each user and then get their activity — seems fine to me." Identify the performance problem and explain the correct approach.`,
    codeSnippet: `// routes/dashboard.js
router.get('/', async (req, res) => {
  const users = await User.find({}).limit(100);

  const result = [];
  for (const user of users) {
    // Fetch activity for each user individually
    const activity = await Activity.find({ userId: user._id });
    result.push({
      userId: user._id,
      name: user.name,
      activityCount: activity.length,
      lastActive: activity[activity.length - 1]?.createdAt,
    });
  }

  res.json({ result });
});`,
    expectedBehavior: 'Dashboard loads in under 1 second with aggregated user activity data.',
    actualBehavior: 'Dashboard takes 8–12 seconds. Server logs show 101 database queries for a single page load.',
    acceptanceCriteria: [
      'Dashboard API responds in under 500ms for 100 users',
      'The endpoint makes at most 1–2 database queries (not 101)',
      'activityCount and lastActive are still present and accurate in the response',
      'An index exists on Activity.userId to support the lookup efficiently',
      'The fix works correctly as the user count scales beyond 100',
    ],
    comments: [
      {
        author: 'Reyna Castillo',
        role: 'QA Engineer',
        initials: 'RC',
        avatarColor: '#a855f7',
        timestamp: '5 days ago',
        text: 'Admin team reports the dashboard is nearly unusable. I profiled it with Chrome DevTools — the /api/dashboard call takes 9.2 seconds. Everything else on the page is instant.',
      },
      {
        author: 'Jordan Kim',
        role: 'Engineering Manager',
        initials: 'JK',
        avatarColor: '#f59e0b',
        timestamp: '5 days ago',
        text: 'We have a 3-second performance SLA for all dashboard endpoints. This is 3x that. The dashboard is used by every account manager, every day. This is urgent.',
      },
      {
        author: 'Sarah Chen',
        role: 'Senior Engineer',
        initials: 'SC',
        avatarColor: '#10b981',
        timestamp: '4 days ago',
        text: 'I added a DB query counter to the logs. One request to /api/dashboard is making 101 separate database queries. There\'s a name for this pattern — @intern, research "N+1 query problem."',
      },
      {
        author: 'Marcus Webb',
        role: 'Senior Engineer',
        initials: 'MW',
        avatarColor: '#3b82f6',
        timestamp: '4 days ago',
        text: 'The fix is MongoDB aggregation with $lookup. It joins the data server-side in a single query. Also make sure Activity has an index on userId or even the aggregation will be slow.',
      },
      {
        author: 'Reyna Castillo',
        role: 'QA Engineer',
        initials: 'RC',
        avatarColor: '#a855f7',
        timestamp: '3 days ago',
        text: 'Adding acceptance criteria: we need this under 500ms, which is our internal target for admin endpoints. I\'ll test after the fix is deployed.',
      },
    ],
    hints: [
      'Count how many database queries this code makes for 100 users. Is that efficient?',
      'Can you get all the activity data in a single query instead of one per user?',
      'MongoDB has an aggregation pipeline. What if you joined (looked up) activity data in one operation?',
    ],
    solutionExplanation: `This is the classic N+1 query problem. The code makes 1 query to get 100 users, then 1 query per user for activity = 101 total queries. At scale, this is catastrophic.

**Fix — use MongoDB aggregation with \$lookup:**
\`\`\`js
router.get('/', async (req, res) => {
  const result = await User.aggregate([
    { $limit: 100 },
    {
      $lookup: {
        from: 'activities',
        localField: '_id',
        foreignField: 'userId',
        as: 'activities',
      },
    },
    {
      $project: {
        name: 1,
        activityCount: { $size: '$activities' },
        lastActive: { $max: '$activities.createdAt' },
      },
    },
  ]);

  res.json({ result });
});
\`\`\`

This executes as a single database operation. Also add an index on \`Activity.userId\` if one doesn't exist:
\`\`\`js
ActivitySchema.index({ userId: 1, createdAt: -1 });
\`\`\``,
    scoringKeywords: ['n+1', 'n+1 query', 'single query', 'aggregate', 'aggregation', 'lookup', '$lookup', 'join', 'index', 'one query per', 'too many queries', '101 queries', 'batch'],
    industryLesson: 'Never fetch related data inside a loop. This is the N+1 query problem and will destroy performance at scale. Use aggregation, joins, or batch queries to load all data in one operation.',
  },

  {
    order: 9,
    title: 'TICKET-931: Password reset emails are not being sent — no errors in logs',
    difficulty: 'Medium',
    category: 'Debugging',
    description: `Users say they never receive password reset emails. The route returns 200 OK, and there are zero errors in the server logs. The email service was working last month. A teammate swapped the email provider library two weeks ago.

Review the password reset service below and explain why emails are silently not being sent.`,
    codeSnippet: `// services/emailService.js
const mailer = require('new-mailer-lib');

async function sendPasswordReset(email, resetToken) {
  const resetUrl = \`https://app.example.com/reset?token=\${resetToken}\`;

  mailer.send({          // line 6 — no await
    to: email,
    subject: 'Reset your password',
    html: \`<a href="\${resetUrl}">Click here to reset</a>\`,
  });

  console.log('Password reset email queued');
}

// routes/auth.js
router.post('/forgot-password', async (req, res) => {
  const { email } = req.body;
  const token = generateResetToken();
  await saveResetToken(email, token);
  await sendPasswordReset(email, token);
  res.status(200).json({ message: 'Check your email' });
});`,
    expectedBehavior: 'Calling POST /forgot-password sends a password reset email and returns 200.',
    actualBehavior: 'Returns 200 immediately. Logs show "Password reset email queued" but no email arrives. No errors thrown.',
    acceptanceCriteria: [
      'POST /forgot-password triggers a real email delivery before responding with 200',
      'If mailer.send() fails, the error is logged and the route returns 500 (not 200)',
      'The "queued" log message is removed or replaced with a "sent" confirmation',
      'The function correctly handles the new library\'s promise-based API',
    ],
    comments: [
      {
        author: 'Nina Torres',
        role: 'Marketing Manager',
        initials: 'NT',
        avatarColor: '#f97316',
        timestamp: '1 week ago',
        text: 'We\'ve had 40+ support tickets this week from users who can\'t log in. They request a password reset and nothing arrives. Some users have been locked out for days.',
      },
      {
        author: 'Chris Owens',
        role: 'Backend Engineer',
        initials: 'CO',
        avatarColor: '#14b8a6',
        timestamp: '1 week ago',
        text: 'I swapped the email library two weeks ago because the old one was deprecated. The new one has a slightly different API but I thought the change was straightforward. Looking at my diff now...',
      },
      {
        author: 'Chris Owens',
        role: 'Backend Engineer',
        initials: 'CO',
        avatarColor: '#14b8a6',
        timestamp: '1 week ago',
        text: 'The old library used callbacks and fired-and-forgot. The new one returns a Promise. I think I may have missed adding await somewhere but I can\'t find it. Can someone else take a look?',
      },
      {
        author: 'Sarah Chen',
        role: 'Senior Engineer',
        initials: 'SC',
        avatarColor: '#10b981',
        timestamp: '6 days ago',
        text: '@intern — this is a great example of why you always read the migration guide when switching libraries. The API shape changed and a missing await is all it takes to silently break everything.',
      },
    ],
    hints: [
      'Line 6 calls mailer.send() — what happens if this returns a rejected promise that nobody awaits?',
      'The outer function awaits sendPasswordReset() — but does sendPasswordReset itself await the mailer?',
      'An unhandled promise rejection is swallowed silently in some Node versions. How would you surface it?',
    ],
    solutionExplanation: `The bug is on line 6: \`mailer.send()\` is not awaited. The new library returns a Promise; the old one used callbacks. Since no one awaits the promise, any rejection is silently swallowed.

The function logs "queued" and returns immediately. The outer route awaits \`sendPasswordReset\`, but that function resolves before the mailer actually sends anything.

**Fix:**
\`\`\`js
async function sendPasswordReset(email, resetToken) {
  const resetUrl = \`https://app.example.com/reset?token=\${resetToken}\`;

  await mailer.send({
    to: email,
    subject: 'Reset your password',
    html: \`<a href="\${resetUrl}">Click here to reset</a>\`,
  });

  console.log('Password reset email sent');
}
\`\`\`

Also add error handling so failures surface instead of being silent:
\`\`\`js
try {
  await mailer.send({ ... });
} catch (err) {
  console.error('Email send failed:', err);
  throw err;
}
\`\`\``,
    scoringKeywords: ['await', 'missing await', 'promise', 'unhandled', 'rejected', 'swallowed', 'silent failure', 'not awaited', 'mailer.send', 'resolves immediately', 'callback vs promise', 'library change'],
    industryLesson: "When switching libraries, always check the new API's return type. A function that used callbacks now returns a Promise — every call site needs await. Unhandled promise rejections are silent killers.",
  },

  {
    order: 10,
    title: 'TICKET-1047: API returns 200 for every request, even when validation fails',
    difficulty: 'Medium',
    category: 'Requirements',
    description: `A frontend engineer filed this ticket after spending two hours confused about why their error handling never triggered. They were sending requests with missing required fields and always getting 200 back with an empty response body.

You've been given the ticket creation endpoint. The PM's original requirement was: "Return clear validation errors so the client knows exactly what field is missing." Review the code and identify what's wrong with both the behavior and the approach.`,
    codeSnippet: `// routes/tickets.js
router.post('/create', async (req, res) => {
  const { title, description, priority } = req.body;

  if (!title) {
    console.log('Missing title');
  }
  if (!description) {
    console.log('Missing description');
  }
  if (!priority) {
    console.log('Missing priority');
  }

  const ticket = await Ticket.create({ title, description, priority });
  res.status(200).json({ ticket });
});`,
    expectedBehavior: 'Missing required fields return HTTP 400 with a JSON body listing which fields are missing. Successful creation returns 201 with the created ticket.',
    actualBehavior: 'Missing fields are logged to the server console but the request continues. The client receives either a 200 with partial data or a 500 — never a useful 400.',
    acceptanceCriteria: [
      'POST /create with missing title returns HTTP 400 with { error: "Validation failed", missingFields: ["title"] }',
      'POST /create with all fields missing returns HTTP 400 listing all missing fields',
      'POST /create with all valid fields returns HTTP 201 with the created ticket',
      'The route returns early after sending a 400 — Ticket.create() is never called for invalid requests',
      'console.log is not used as a substitute for returning an error response',
    ],
    comments: [
      {
        author: 'Dev Sharma',
        role: 'Senior Frontend Engineer',
        initials: 'DS',
        avatarColor: '#6366f1',
        timestamp: '2 days ago',
        text: 'I spent 2 hours debugging my frontend error handling today. My catch block never fired, my error state never showed, and I couldn\'t figure out why. Then I checked the Network tab — the server is returning 200 for requests where I\'m intentionally omitting fields. Something is very wrong with the validation.',
      },
      {
        author: 'Taylor Brooks',
        role: 'Product Manager',
        initials: 'TB',
        avatarColor: '#f59e0b',
        timestamp: '2 days ago',
        text: 'The original requirement was explicit: "return a 400 with the specific field names that failed validation." That was in the spec doc. This implementation doesn\'t match that at all.',
      },
      {
        author: 'Ben Harlow',
        role: 'Backend Engineer',
        initials: 'BH',
        avatarColor: '#3b82f6',
        timestamp: '1 day ago',
        text: 'I\'m also seeing Mongoose validation errors in the logs when title is undefined — it\'s throwing a 500 sometimes. So the current behavior is: either 200 with null fields, or 500. Never a useful 400. Classic.',
      },
      {
        author: 'Marcus Webb',
        role: 'Senior Engineer',
        initials: 'MW',
        avatarColor: '#3b82f6',
        timestamp: '1 day ago',
        text: '@intern — two things to look for: (1) is the validation actually stopping the request? (2) are the correct HTTP status codes being used? Both are wrong here. Good learning opportunity.',
      },
    ],
    hints: [
      'What is the difference between logging an error and returning an error response?',
      'Does the validation code ever stop the request from continuing to the Ticket.create() call?',
      'What HTTP status code should a validation failure return, and what should the body contain?',
    ],
    solutionExplanation: `Two bugs: validation is logged but not enforced, and the response codes are wrong.

**Problems:**
1. \`console.log\` informs the developer but does nothing to stop execution — the request flows straight into \`Ticket.create()\` with undefined fields.
2. Using \`200 OK\` for creation is incorrect — it should be \`201 Created\`.
3. Errors are not communicated back to the client at all.

**Fix:**
\`\`\`js
router.post('/create', async (req, res) => {
  const { title, description, priority } = req.body;

  const missing = [];
  if (!title) missing.push('title');
  if (!description) missing.push('description');
  if (!priority) missing.push('priority');

  if (missing.length > 0) {
    return res.status(400).json({
      error: 'Validation failed',
      missingFields: missing,
    });
  }

  const ticket = await Ticket.create({ title, description, priority });
  res.status(201).json({ ticket });
});
\`\`\`

The \`return\` before the 400 response is critical — it stops the function from continuing to \`Ticket.create()\`.`,
    scoringKeywords: ['return', 'early return', 'stop execution', 'console.log', '400', 'bad request', '201', 'created', 'validation', 'error response', 'missing fields', 'status code', 'client'],
    industryLesson: 'Validation errors must be returned to the client, not just logged on the server. Use 400 for client errors, 201 for successful creation, and always return early after sending an error response.',
  },
];

module.exports = tickets;
