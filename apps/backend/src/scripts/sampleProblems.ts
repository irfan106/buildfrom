import type { ProblemFrequency, ProblemSeverity } from "../graphql/types.js";

export type Person =
  | "ananya" | "rohan" | "priya" | "arjun" | "kavya"
  | "vikram" | "sneha" | "aditya" | "meera" | "farhan";

export type SampleComment = { by: Person; text: string; replies?: { by: Person; text: string }[] };
export type SampleIdea = { id: string; by: Person; title: string; text: string; votes: number; best?: boolean };

export type SampleProblem = {
  id: string;
  by: Person;
  title: string;
  text: string;
  category: string;
  tags: string[];
  audience: string;
  frequency: ProblemFrequency;
  severity: ProblemSeverity;
  workaround?: string;
  votes: number;
  daysAgo: number;
  ideas?: SampleIdea[];
  comments?: SampleComment[];
};

export const PROBLEMS: SampleProblem[] = [
  {
    id: "invoice-payment-matching", by: "vikram", votes: 412, daysAgo: 61,
    title: "Matching bank payments to invoices takes a full day every month",
    text: "Clients pay by UPI, NEFT and sometimes two invoices in one transfer. The bank statement only shows a reference number and half a name. Every month end I sit with the statement on one screen and the invoice sheet on the other and tick them off by hand. One wrong match and I end up chasing someone who already paid.",
    category: "saas-billing", tags: ["invoicing", "payments", "accounting", "small-business"],
    audience: "Small agencies and shops that send 30 or more invoices a month", frequency: "MONTHLY", severity: "HIGH",
    workaround: "Colour coded spreadsheet and a lot of phone calls",
    ideas: [
      { id: "idea-statement-matcher", by: "arjun", votes: 148, best: true, title: "Upload a statement, get suggested matches", text: "Read the bank statement, compare amount, date and name against open invoices, and suggest matches with a confidence level. You only check the unsure ones. Split and combined payments show up as their own group." },
      { id: "idea-virtual-accounts", by: "farhan", votes: 57, title: "Give every client their own payment address", text: "Create a separate virtual account or UPI address per client so the money arrives already labelled. No matching needed, but clients have to save new details once." },
    ],
    comments: [
      { by: "sneha", text: "The combined transfers are what get me. One client pays three invoices in one go and deducts TDS, so the amount matches nothing.", replies: [
        { by: "vikram", text: "Yes, TDS is half of my mismatches. Anything that ignores it is useless here." },
        { by: "arjun", text: "Good point. Checking the amount at the usual deduction rates would catch most of those." },
      ] },
      { by: "meera", text: "We pay an accountant four hours a month only for this. Would happily pay for a tool instead." },
      { by: "aditya", text: "Which banks do you use? Statement formats differ so much that I would start with two and do those properly." },
    ],
  },
  {
    id: "staging-data-out-of-date", by: "arjun", votes: 386, daysAgo: 54,
    title: "Staging never has realistic data, so bugs only show up in production",
    text: "Our staging database was copied once, two years ago. It has 40 users, most called Test. Slow queries, long names and odd currencies only turn up after release. Copying production is not allowed because of customer details, and writing a masking script always loses to the next feature.",
    category: "dev-tools", tags: ["testing", "databases", "devops", "privacy"],
    audience: "Backend teams with 3 to 30 engineers", frequency: "WEEKLY", severity: "HIGH",
    workaround: "A seed script that nobody has updated since the schema changed",
    ideas: [
      { id: "idea-masked-copy", by: "rohan", votes: 132, best: true, title: "Nightly masked copy of production", text: "Connect to a read replica, spot columns that look personal, replace them with believable values and load a 5 percent slice into staging every night. Relations stay intact so the app still works." },
      { id: "idea-schema-seeds", by: "kavya", votes: 61, title: "Generate data from the schema and real distributions", text: "Never read a row. Only collect counts, lengths and ranges from production, then generate data with the same shape. Easier to get past a security review." },
    ],
    comments: [
      { by: "rohan", text: "We found a query that took 9 seconds in production and 4 ms on staging. Same code, same index, different row count." },
      { by: "kavya", text: "Security will ask how you know a column is personal. A free text notes field is the scary one.", replies: [
        { by: "arjun", text: "Agree. I would mask every free text column by default and let people allow specific ones." },
      ] },
      { by: "farhan", text: "Same story in mobile. Every tester account has one order and a two word address, then real users arrive with eight line addresses." },
    ],
  },
  {
    id: "clinic-no-shows", by: "meera", votes: 341, daysAgo: 47,
    title: "One in five patients at small clinics does not turn up",
    text: "I help run my sister's dental clinic. People book on the phone, forget, and the chair sits empty for 40 minutes. Calling everyone the evening before takes the receptionist an hour, and half the calls go unanswered. Hospital software has reminders but costs more than the rent of a small clinic.",
    category: "scheduling", tags: ["healthcare", "appointments", "reminders", "small-business"],
    audience: "Clinics with one to five doctors", frequency: "DAILY", severity: "HIGH",
    workaround: "Receptionist calls everyone after 6 pm",
    ideas: [
      { id: "idea-reminder-waitlist", by: "priya", votes: 119, best: true, title: "Reminders that offer the empty slot to someone else", text: "Send a message the day before with two buttons: coming or cannot come. If someone cancels, the next person on the waiting list gets the slot offered automatically. The reception only sees changes." },
      { id: "idea-booking-deposit", by: "vikram", votes: 38, title: "Small deposit that comes off the bill", text: "Ask for 100 rupees at booking and take it off the final bill. People who paid something tend to turn up." },
    ],
    comments: [
      { by: "sneha", text: "My physiotherapist does the deposit thing. It works but older patients hated it." },
      { by: "ananya", text: "Please keep it to one message. My clinic sends four and I now ignore all of them.", replies: [
        { by: "meera", text: "One the evening before, that is all. Two would annoy me too." },
      ] },
      { by: "aditya", text: "Do you know why people miss? If they forgot, reminders fix it. If they found another clinic, they will not." },
    ],
  },
  {
    id: "design-feedback-scattered", by: "ananya", votes: 318, daysAgo: 43,
    title: "Design feedback arrives in five places and half of it gets lost",
    text: "The founder replies on WhatsApp with a circled screenshot, the PM comments in the design file, the client sends an email, and engineering says it in standup. I keep a personal list and still miss things. Then someone says 'I told you this last week' and they are right.",
    category: "design-tools", tags: ["feedback", "design", "collaboration", "clients"],
    audience: "Designers who work with clients or non design teams", frequency: "DAILY", severity: "MEDIUM",
    workaround: "A notes page where I paste everything by hand",
    ideas: [
      { id: "idea-feedback-inbox", by: "kavya", votes: 104, best: true, title: "One inbox that you forward feedback to", text: "Forward a message, email or screenshot and it becomes an item pinned to the right screen. People keep using whatever they like. The designer works from one list and can reply back to where it came from." },
      { id: "idea-review-rounds", by: "ananya", votes: 42, title: "Review rounds with a closing date", text: "Share a link that is open until Thursday. Everyone comments there, then it locks and turns into a task list. Late feedback goes to the next round." },
    ],
    comments: [
      { by: "sneha", text: "The circled WhatsApp screenshot is painfully accurate." },
      { by: "priya", text: "As the PM in this story, I would use one place if the client did too. They will not install anything.", replies: [
        { by: "kavya", text: "That is why forwarding matters. Nobody on the other side has to change a thing." },
      ] },
    ],
  },
  {
    id: "new-hire-access-requests", by: "priya", votes: 294, daysAgo: 58,
    title: "New hires wait three days for access to the tools they need",
    text: "Someone joins on Monday. They get email on Monday, the repo on Tuesday, analytics on Wednesday and the billing tool when they first need it and find out they cannot log in. Every manager keeps a different list, and nobody removes access when people leave either.",
    category: "onboarding", tags: ["hr", "access", "onboarding", "security"],
    audience: "Companies with 20 to 200 people and no IT team", frequency: "MONTHLY", severity: "MEDIUM",
    workaround: "A checklist document copied from the last person who joined",
    ideas: [
      { id: "idea-role-access-kit", by: "rohan", votes: 88, best: true, title: "Access kits by role", text: "Pick 'backend engineer' and see every tool that role needs, who approves each one and what is still open. The same list runs in reverse when somebody leaves." },
    ],
    comments: [
      { by: "farhan", text: "We found eleven active accounts of people who had left. That is the part that should worry everyone." },
      { by: "vikram", text: "In my company the answer is always 'ask Suresh'. Suresh goes on leave.", replies: [{ by: "priya", text: "Every company has a Suresh." }] },
    ],
  },
  {
    id: "field-sales-reporting", by: "rohan", votes: 276, daysAgo: 39,
    title: "Field sales teams report visits on WhatsApp and nobody can count them",
    text: "My father distributes electrical goods. His six sales people visit 15 shops a day and post updates in a WhatsApp group. Orders, complaints and good morning messages are all mixed together. At the end of the week he cannot say which shops were visited or who ordered less than usual.",
    category: "automation", tags: ["sales", "whatsapp", "distribution", "small-business"],
    audience: "Distributors with 5 to 50 sales people on the road", frequency: "DAILY", severity: "HIGH",
    workaround: "My cousin reads the group on Sunday and fills a sheet",
    ideas: [
      { id: "idea-chat-to-orders", by: "farhan", votes: 97, best: true, title: "Read the group messages and fill the sheet", text: "Sales people keep typing in chat. The tool picks out the shop, items and quantity, asks back when something is unclear, and gives the owner one table by evening." },
      { id: "idea-visit-app", by: "arjun", votes: 29, title: "A visit app with three buttons", text: "Visited, ordered, complaint. Works offline and picks the shop from location. Less typing than a message." },
    ],
    comments: [
      { by: "farhan", text: "Tried a proper CRM at my uncle's company. Sales people stopped using it in a week. Chat is the only thing they open." },
      { by: "meera", text: "Voice notes too. Ours send 40 second voice notes with the order in the last five seconds.", replies: [{ by: "rohan", text: "Same here, in three languages." }] },
      { by: "aditya", text: "What would the owner look at first, missed shops or falling orders? I would build that one screen before anything else." },
    ],
  },
  {
    id: "metrics-definitions-disagree", by: "aditya", votes: 263, daysAgo: 35,
    title: "Two dashboards show two different numbers for active users",
    text: "Marketing counts anyone who opened the app. Product counts people who did something. Finance counts paying accounts. All three charts say 'active users'. We lost half a board meeting working out which one was right, and the answer was that all of them were.",
    category: "analytics", tags: ["metrics", "dashboards", "data", "reporting"],
    audience: "Companies with more than one team building charts", frequency: "WEEKLY", severity: "MEDIUM",
    ideas: [
      { id: "idea-metric-dictionary", by: "aditya", votes: 83, best: true, title: "A dictionary that charts have to link to", text: "Each metric has one owner, one plain sentence and one query. Charts that use the name but a different query get flagged. Start with ten metrics, not two hundred." },
    ],
    comments: [
      { by: "priya", text: "We renamed ours to 'opened', 'used' and 'paid'. Boring and it fixed most of the arguments." },
      { by: "arjun", text: "Who owns the dictionary though? Without an owner it will be stale in a month.", replies: [{ by: "aditya", text: "Whoever presents the number to the board. They care the most when it is wrong." }] },
    ],
  },
  {
    id: "failed-subscription-payments", by: "vikram", votes: 251, daysAgo: 30,
    title: "Subscriptions end because a card payment failed, not because people left",
    text: "About 7 percent of our monthly renewals fail. The card expired, the bank wanted an extra approval, or the limit was reached. The customer has no idea until their account stops. Some come back, most do not bother. We email them once and the email looks like spam.",
    category: "saas-billing", tags: ["subscriptions", "payments", "retention", "saas"],
    audience: "Small SaaS products with monthly plans", frequency: "WEEKLY", severity: "HIGH",
    workaround: "One of us checks failed payments on Friday and writes to people",
    ideas: [
      { id: "idea-payment-recovery", by: "vikram", votes: 91, best: true, title: "Retry at the right time, then ask in the right place", text: "Retry a few days later when salaries have landed. If that fails, show a banner inside the product with a one tap payment link and keep the account open for ten days." },
    ],
    comments: [
      { by: "kavya", text: "Keeping the account open for a few days made the biggest difference for us. People fix it when they are not already annoyed." },
      { by: "sneha", text: "Please say which card failed. 'Your payment failed' with no detail is why I ignored mine." },
    ],
  },
  {
    id: "exam-prep-doubt-solving", by: "sneha", votes: 239, daysAgo: 26,
    title: "Students preparing alone have nobody to ask when they get stuck at 11 pm",
    text: "My brother is preparing for entrance exams from a small town. He watches free lectures, which are good, but when he is stuck on a step he posts in a group with 80,000 people and gets three memes and a wrong answer. A tutor costs more than his monthly budget.",
    category: "other", tags: ["education", "exams", "students", "community"],
    audience: "Students preparing at home without coaching", frequency: "DAILY", severity: "HIGH",
    workaround: "Big chat groups and old forum posts",
    ideas: [
      { id: "idea-doubt-circles", by: "sneha", votes: 76, title: "Circles of twelve who answer each other", text: "Twelve students at the same stage. You earn questions by answering questions. A mentor looks in once a day and corrects what went wrong." },
      { id: "idea-photo-steps", by: "arjun", votes: 49, title: "Photograph the step you are stuck on", text: "Take a photo of your working. The reply starts from your step and gives the next hint, not the full solution." },
    ],
    comments: [
      { by: "ananya", text: "Hints and not solutions, please. The full solution apps made me worse at maths." },
      { by: "farhan", text: "The small circle idea is how I got through my exams, except it was six of us on a hostel terrace." },
    ],
  },
  {
    id: "meeting-decisions-lost", by: "kavya", votes: 227, daysAgo: 51,
    title: "We make a decision in a meeting and argue about it again two weeks later",
    text: "Notes exist, recordings exist, summaries exist. But the actual decision, who made it and why, is buried on page two. New people ask why we did something, nobody remembers, and we have the same discussion again with the same result.",
    category: "team-collaboration", tags: ["meetings", "documentation", "decisions", "remote-work"],
    audience: "Remote and hybrid teams", frequency: "WEEKLY", severity: "MEDIUM",
    ideas: [
      { id: "idea-decision-log", by: "priya", votes: 72, best: true, title: "A log with decisions only", text: "One line per decision: what, who, why and when to look at it again. Search it before you book a meeting. Everything else stays in the notes." },
    ],
    comments: [
      { by: "arjun", text: "We do this for architecture and it works. Never thought of doing it for product." },
      { by: "aditya", text: "The 'when to look at it again' part is what is missing in every template I have seen." },
    ],
  },
  {
    id: "short-video-captions-indian-languages", by: "ananya", votes: 214, daysAgo: 22,
    title: "Captions for videos that mix Hindi and English are always wrong",
    text: "I make short design videos and speak the way everyone around me speaks, half Hindi and half English. Caption tools pick one language and turn the other half into nonsense. Correcting a 60 second clip takes me 20 minutes, which is longer than recording it.",
    category: "content-creation", tags: ["video", "captions", "languages", "creators"],
    audience: "Creators who speak in more than one language", frequency: "WEEKLY", severity: "MEDIUM",
    workaround: "Typing captions by hand",
    ideas: [
      { id: "idea-mixed-captions", by: "farhan", votes: 81, best: true, title: "Captions that expect two languages", text: "Let people pick two languages and a script, for example Hindi in Roman letters. Remember corrected names and words so the same mistake never comes back." },
    ],
    comments: [
      { by: "sneha", text: "Marathi and English for me. Every tool thinks I am speaking Spanish." },
      { by: "farhan", text: "Do you want Hindi in Devanagari or in Roman letters?", replies: [{ by: "ananya", text: "Roman. Most people who follow me read it faster on a phone." }] },
    ],
  },
  {
    id: "flaky-tests-ignored", by: "rohan", votes: 203, daysAgo: 45,
    title: "Everyone reruns failing tests until they pass and real bugs slip through",
    text: "About one build in four fails for no reason. The habit is to press rerun. Last month a real failure was rerun three times, passed once by luck and went out. Nobody knows which tests are unreliable, so nobody trusts any of them.",
    category: "dev-tools", tags: ["testing", "ci", "developer-experience"],
    audience: "Teams with more than a few hundred automated tests", frequency: "DAILY", severity: "HIGH",
    ideas: [
      { id: "idea-flaky-score", by: "rohan", votes: 69, best: true, title: "Track each test and set the unreliable ones aside", text: "Watch results over time. A test that changes its answer on the same code moves to a separate list with an owner, and stops blocking everyone else. It has two weeks to be fixed or removed." },
    ],
    comments: [
      { by: "arjun", text: "Two weeks to fix or delete is the rule we needed. Ours has 60 skipped tests from 2023." },
      { by: "kavya", text: "How do you tell a flaky test from a flaky feature? We had one of each last sprint.", replies: [{ by: "rohan", text: "Fair. A person has to look before anything is removed." }] },
    ],
  },
  {
    id: "housing-society-maintenance", by: "farhan", votes: 196, daysAgo: 33,
    title: "Nobody in our housing society knows who has paid maintenance",
    text: "The treasurer is a volunteer with a register. Payments come by cash, cheque and UPI. Every quarter there is a fight on the residents group because someone is marked unpaid who paid in March. The apps we tried wanted to manage gates, visitors and pets when we only wanted this one thing.",
    category: "other", tags: ["housing", "payments", "community", "accounting"],
    audience: "Residents committees with 20 to 150 flats", frequency: "MONTHLY", severity: "MEDIUM",
    workaround: "A paper register and photos of receipts",
    ideas: [
      { id: "idea-society-ledger", by: "vikram", votes: 64, best: true, title: "A shared ledger and nothing else", text: "Each flat sees its own balance, the treasurer sees everyone, and every payment has a receipt with a number. No gates, no visitors, no ads." },
    ],
    comments: [
      { by: "meera", text: "Our treasurer resigned over exactly this. Nobody has volunteered since." },
      { by: "vikram", text: "The receipt number is the key bit. It ends the argument." },
    ],
  },
  {
    id: "handoff-spacing-guesses", by: "ananya", votes: 184, daysAgo: 28,
    title: "Developers still guess spacing and states after a design handoff",
    text: "The file shows the perfect screen. It does not show what happens with a long name, no data, an error or a slow connection. The developer guesses, I find out in review, and we both lose a day. We have a checklist, and I forget it when I am in a hurry.",
    category: "design-tools", tags: ["handoff", "design", "frontend", "components"],
    audience: "Designers and frontend developers on the same team", frequency: "WEEKLY", severity: "MEDIUM",
    ideas: [
      { id: "idea-state-checker", by: "ananya", votes: 58, best: true, title: "A check that lists the missing states", text: "Run it on a screen before handoff. It lists what has not been drawn: empty, loading, error, long text, small phone. You can mark one as not needed and say why." },
    ],
    comments: [
      { by: "kavya", text: "From the developer side: I would rather get a note saying 'no error design yet' than nothing." },
      { by: "rohan", text: "Long names. Every single time. My surname plus a middle name breaks most cards." },
    ],
  },
  {
    id: "salon-staff-rosters", by: "meera", votes: 171, daysAgo: 19,
    title: "Weekly staff rosters for a salon fall apart by Tuesday",
    text: "I plan the week on Sunday. By Tuesday someone is sick, someone swapped with a friend without telling me, and a regular customer asks for a person who is off. The plan is a photo of a whiteboard, so every change means a new photo and people look at the old one.",
    category: "scheduling", tags: ["rosters", "staff", "small-business", "salons"],
    audience: "Salons, cafes and shops with 5 to 25 staff", frequency: "WEEKLY", severity: "MEDIUM",
    workaround: "A photo of the whiteboard in a chat group",
    ideas: [
      { id: "idea-swap-requests", by: "meera", votes: 47, best: true, title: "Swaps that both people and the owner accept", text: "Staff ask for a swap from their phone, the other person accepts, the owner taps yes. The plan everyone sees is always the current one." },
    ],
    comments: [
      { by: "farhan", text: "It has to work on a cheap phone in Hindi, Tamil or Marathi, otherwise only the owner will use it." },
      { by: "priya", text: "How often do people swap in a normal week?", replies: [{ by: "meera", text: "Four or five times with twelve staff. More around festivals." }] },
    ],
  },
  {
    id: "api-docs-drift", by: "arjun", votes: 166, daysAgo: 17,
    title: "API docs are wrong within a month of being written",
    text: "We write good docs at launch. Then a field becomes optional, an error code changes, and the docs stay as they were. Partners build against the docs, it breaks, and support gets the ticket. Generated docs are accurate but read like a phone book.",
    category: "dev-tools", tags: ["api", "documentation", "developer-experience"],
    audience: "Teams with an API that other companies use", frequency: "WEEKLY", severity: "MEDIUM",
    ideas: [
      { id: "idea-docs-tested", by: "arjun", votes: 52, best: true, title: "Run the examples in the docs as tests", text: "Every request in the docs runs against staging each night. If the response no longer matches the page, the page gets flagged and the last person who changed that endpoint is told." },
    ],
    comments: [
      { by: "rohan", text: "We shipped a rename and the docs had the old name for five months. A partner found it." },
      { by: "aditya", text: "Would also love a 'last checked' date on each page. I trust a page from yesterday more than one from launch day." },
    ],
  },
  {
    id: "freelancer-late-payments", by: "sneha", votes: 159, daysAgo: 15,
    title: "Freelancers wait 60 days for money and feel rude asking for it",
    text: "I finish the work, send the invoice, and then nothing. I write a polite reminder after two weeks, then feel awkward for a week. One client paid after 94 days and thanked me for my patience. The awkward part is that it is always me asking, never a system.",
    category: "saas-billing", tags: ["freelance", "invoicing", "reminders", "cash-flow"],
    audience: "Freelancers with a handful of regular clients", frequency: "MONTHLY", severity: "HIGH",
    workaround: "Calendar reminders to write a reminder",
    ideas: [
      { id: "idea-polite-chaser", by: "priya", votes: 55, best: true, title: "Reminders that come from the invoice and not from you", text: "You set the tone and the dates once. The invoice sends its own reminders and stops when it is paid. The client sees a system message, so nobody feels chased by a person." },
    ],
    comments: [
      { by: "ananya", text: "94 days and 'thank you for your patience'. I would frame that email." },
      { by: "vikram", text: "From the other side: half the time the invoice is sitting with someone who left. Ask for a second contact when you start." },
    ],
  },
  {
    id: "support-tickets-repeat", by: "kavya", votes: 148, daysAgo: 24,
    title: "Support answers the same ten questions while the help page stays empty",
    text: "I counted last week. 61 of 140 tickets were ten questions. Everyone agrees we should write help articles, but the people who know the answers are the ones buried in tickets. The three articles we do have describe the old settings page.",
    category: "automation", tags: ["support", "documentation", "customer-service"],
    audience: "Support teams of one to five people", frequency: "DAILY", severity: "MEDIUM",
    ideas: [
      { id: "idea-tickets-to-articles", by: "kavya", votes: 46, best: true, title: "Draft articles from good replies", text: "Group similar tickets, take the reply that solved it and turn it into a draft. A person checks it and presses publish. When tickets on a topic come back, the article gets marked as out of date." },
    ],
    comments: [
      { by: "priya", text: "Fixing the settings page would remove four of our ten questions. Worth checking before writing articles." },
      { by: "farhan", text: "I only read help pages that have a picture of the exact button." },
    ],
  },
  {
    id: "onboarding-drop-off-why", by: "aditya", votes: 141, daysAgo: 13,
    title: "I can see where people leave the signup but not why",
    text: "The chart says 38 percent leave at step three. Step three asks for a phone number. Is it the phone number, the wording, a slow code, or did the bus arrive? I have numbers for everything and an explanation for nothing. Interviews help but the people who left do not answer.",
    category: "analytics", tags: ["funnels", "onboarding", "user-research", "product"],
    audience: "Product people at early stage startups", frequency: "WEEKLY", severity: "MEDIUM",
    ideas: [
      { id: "idea-exit-question", by: "ananya", votes: 39, best: true, title: "One question at the moment someone leaves", text: "When someone goes back or stays still for a while on a step, ask one short question with three likely reasons. Show the answers next to the funnel step." },
    ],
    comments: [
      { by: "farhan", text: "In our case the code took 40 seconds to arrive on one network. No chart showed it, a friend did." },
      { by: "ananya", text: "Watching five people do it on a call told me more than a month of charts." },
    ],
  },
  {
    id: "small-shop-stock-counting", by: "vikram", votes: 137, daysAgo: 41,
    title: "Small shops find out an item is finished when a customer asks for it",
    text: "My uncle's stationery shop has around 2,000 items. Billing software exists, but half of what is sold never gets scanned because there is a queue. So the stock numbers are fiction. He orders by looking at the shelf, and forgets whatever is behind the door.",
    category: "other", tags: ["retail", "inventory", "small-business"],
    audience: "Neighbourhood shops with one or two people at the counter", frequency: "DAILY", severity: "MEDIUM",
    workaround: "Walking along the shelves with a notebook on Saturday",
    ideas: [
      { id: "idea-shelf-photo", by: "farhan", votes: 44, title: "Photograph the shelf once a week", text: "Take ten photos on Saturday. Compare them with last week and list what looks low. No scanning, and good enough to write the order." },
    ],
    comments: [
      { by: "rohan", text: "Accurate stock is a dream here. 'Probably low' would already be a big step." },
      { by: "sneha", text: "The notebook on Saturday is my mother's shop too." },
    ],
  },
  {
    id: "release-notes-nobody-writes", by: "priya", votes: 129, daysAgo: 4,
    title: "Customers find out about new features by accident",
    text: "We ship every week and tell nobody. Writing release notes means going through 30 merged changes and working out which ones a customer would notice. By then the next release is out. Sales asked last week when we would build something that has been live since August.",
    category: "content-creation", tags: ["release-notes", "product", "communication"],
    audience: "Product teams that ship every week", frequency: "WEEKLY", severity: "LOW",
    ideas: [
      { id: "idea-notes-from-merges", by: "rohan", votes: 36, best: true, title: "Sort merged changes into 'tell people' and 'do not bother'", text: "Read the merged changes, drop the internal ones and draft two sentences for the rest in plain language. A person edits and sends." },
    ],
    comments: [
      { by: "vikram", text: "Sales asking for something that already exists happens to us once a month." },
    ],
  },
  {
    id: "wedding-vendor-coordination", by: "sneha", votes: 124, daysAgo: 37,
    title: "Planning a wedding means repeating the same details to 14 vendors",
    text: "Caterer, decorator, photographer, two halls, transport. Each asks for the date, timings, guest count and address. The guest count changed three times, so I made 42 calls. The decorator still arrived with flowers for the old hall.",
    category: "scheduling", tags: ["events", "weddings", "vendors", "planning"],
    audience: "Families planning without a wedding planner", frequency: "RARELY", severity: "HIGH",
    workaround: "A shared document that vendors never open",
    ideas: [
      { id: "idea-vendor-sheet", by: "meera", votes: 41, best: true, title: "One plan, one link per vendor", text: "Each vendor sees only their part. When a detail changes they get a message and have to confirm. You see who has not confirmed yet." },
    ],
    comments: [
      { by: "ananya", text: "Flowers at the old hall. I felt that." },
      { by: "meera", text: "Confirming matters more than seeing. Ours said 'ok' to everything and read nothing." },
    ],
  },
  {
    id: "meeting-across-time-zones", by: "farhan", votes: 118, daysAgo: 29,
    title: "Finding a meeting time across four time zones takes longer than the meeting",
    text: "Two of us are in Bengaluru, one in Berlin, one in Toronto and one in Singapore. Calendars show free slots but not that it is 11 pm for someone, or that Friday afternoon is prayer time. The same person always ends up with the bad slot and is too polite to say so.",
    category: "scheduling", tags: ["remote-work", "time-zones", "meetings"],
    audience: "Remote teams spread over three or more time zones", frequency: "WEEKLY", severity: "LOW",
    ideas: [
      { id: "idea-fair-slots", by: "aditya", votes: 33, best: true, title: "Share the bad slots fairly", text: "Everyone marks good, possible and never. The tool suggests a time and remembers who took the late one last time, so it rotates." },
    ],
    comments: [
      { by: "kavya", text: "I was the person in Berlin taking the 6 am call for a year. Rotation should be the default." },
      { by: "rohan", text: "Half of those meetings could be a written update. But for the other half, yes please." },
    ],
  },
  {
    id: "secrets-in-chat", by: "rohan", votes: 113, daysAgo: 3,
    title: "Passwords and API keys still get shared in team chat",
    text: "Someone needs a key right now, the vault asks for a login they do not have, so a colleague pastes it in chat. It stays there for years and is searchable by everyone who joins. We ran a search last month and stopped counting at 50.",
    category: "dev-tools", tags: ["security", "secrets", "teams"],
    audience: "Engineering teams without a security person", frequency: "WEEKLY", severity: "HIGH",
    ideas: [
      { id: "idea-one-time-links", by: "rohan", votes: 31, best: true, title: "Turn a pasted key into a link that opens once", text: "Watch for messages that look like a key, remove them and send a link that works one time for the person it was meant for. As quick as pasting, without the history." },
    ],
    comments: [
      { by: "arjun", text: "Quick is the whole point. If the safe way takes 30 seconds more, chat wins." },
    ],
  },
  {
    id: "home-cooks-orders", by: "meera", votes: 109, daysAgo: 20,
    title: "Home cooks take tiffin orders over chat and lose track by lunchtime",
    text: "My neighbour cooks for 35 people. Orders, skips and 'no onion today' arrive between 7 and 10 in the morning while she is cooking. She writes on the wall calendar. Once a week someone gets the wrong box and once a month someone does not get billed.",
    category: "automation", tags: ["food", "orders", "whatsapp", "home-business"],
    audience: "Home kitchens serving 10 to 100 people a day", frequency: "DAILY", severity: "MEDIUM",
    workaround: "A wall calendar in the kitchen",
    ideas: [
      { id: "idea-tiffin-list", by: "priya", votes: 35, best: true, title: "A morning list that writes itself", text: "Customers send skip or change in chat. At 10 the cook gets one list by route with the special requests in bold, and the monthly bill counts itself." },
    ],
    comments: [
      { by: "rohan", text: "I am a customer of someone exactly like this. I would love a skip button that does not feel like bothering her." },
      { by: "farhan", text: "Read the list aloud. Her hands are busy.", replies: [{ by: "meera", text: "That is a lovely idea, she would use that." }] },
    ],
  },
  {
    id: "portfolio-case-studies", by: "ananya", votes: 104, daysAgo: 7,
    title: "Designers do great work and never manage to write the case study",
    text: "By the time a project ships I have forgotten why we chose option B, the early sketches are gone and the numbers sit with someone who left. Then I need a portfolio in a week and write 'I led the redesign', which says nothing.",
    category: "content-creation", tags: ["portfolio", "design", "careers", "writing"],
    audience: "Designers and product people looking for the next job", frequency: "RARELY", severity: "MEDIUM",
    ideas: [
      { id: "idea-weekly-snapshot", by: "ananya", votes: 34, best: true, title: "Two minutes every Friday", text: "One screenshot and one sentence about what changed and why. When you need the case study, the material is already there in order." },
    ],
    comments: [
      { by: "sneha", text: "Same for developers. I could not tell you what I did in March." },
      { by: "kavya", text: "I would want it to stay private until I decide. A lot of my work is under an NDA." },
    ],
  },
  {
    id: "bug-reports-missing-details", by: "kavya", votes: 98, daysAgo: 48,
    title: "Bug reports say 'it does not work' and nothing else",
    text: "Then the questions start. Which page? Which browser? Were you logged in? By the third message the person has given up and so have I. The details were on their screen the whole time.",
    category: "team-collaboration", tags: ["bugs", "support", "qa"],
    audience: "Developers who get reports from non technical colleagues", frequency: "DAILY", severity: "MEDIUM",
    ideas: [
      { id: "idea-report-button", by: "kavya", votes: 28, best: true, title: "A report button that fills in the details", text: "Press it, write one sentence. The page, browser, last clicks and a screenshot are attached, with typed text hidden." },
    ],
    comments: [
      { by: "arjun", text: "Hide typed text by default, please. I once received a screenshot with somebody's full card number." },
    ],
  },
  {
    id: "rental-deposit-disputes", by: "farhan", votes: 96, daysAgo: 14,
    title: "Getting a rental deposit back turns into an argument about old scratches",
    text: "I moved out after two years. The owner kept 18,000 rupees for wall marks that were there when I moved in. I had no photos. He had no photos either, but he had the deposit.",
    category: "other", tags: ["renting", "housing", "disputes"],
    audience: "Tenants in big cities and their landlords", frequency: "RARELY", severity: "HIGH",
    ideas: [
      { id: "idea-move-in-record", by: "aditya", votes: 30, best: true, title: "A move in record both sides sign", text: "Walk through the flat with a phone, room by room. Both people sign the same dated record. Do it again when moving out and compare." },
    ],
    comments: [
      { by: "sneha", text: "Lost half of mine in Pune the same way. I film everything now." },
      { by: "vikram", text: "I rent out one flat and would want this too. It protects both sides." },
    ],
  },
  {
    id: "interview-feedback-late", by: "priya", votes: 91, daysAgo: 32,
    title: "Interview feedback comes a week late and says 'good, but not sure'",
    text: "Five people interview a candidate. Two write notes the same day, one writes 'good', two forget. By the time we talk, everyone remembers the last person better than the first. Good candidates have accepted something else by then.",
    category: "team-collaboration", tags: ["hiring", "interviews", "hr"],
    audience: "Startups hiring without a recruiting team", frequency: "WEEKLY", severity: "MEDIUM",
    comments: [
      { by: "aditya", text: "We book 15 minutes right after each interview for writing. It is the only thing that has worked." },
      { by: "rohan", text: "As a candidate, two weeks of silence after five rounds told me enough about the company." },
    ],
  },
  {
    id: "cloud-bill-surprises", by: "arjun", votes: 88, daysAgo: 3,
    title: "We learn about a jump in the cloud bill four weeks after it happened",
    text: "Somebody left a big test machine running on the 3rd. We saw it on the invoice on the 1st of the next month. The cost page has 200 lines with names only the provider understands, and nobody could say which team it belonged to.",
    category: "analytics", tags: ["cloud", "costs", "devops"],
    audience: "Startups spending between 500 and 20,000 dollars a month on cloud", frequency: "MONTHLY", severity: "HIGH",
    ideas: [
      { id: "idea-daily-cost-note", by: "arjun", votes: 27, best: true, title: "One message a day, only when something changed", text: "Compare yesterday with a normal day. If it is unusual, send one sentence: what went up, since when, and who started it." },
    ],
    comments: [
      { by: "vikram", text: "We paid for a database for five months that belonged to a hackathon." },
    ],
  },
  {
    id: "podcast-clips", by: "ananya", votes: 84, daysAgo: 38,
    title: "Finding the good 40 seconds in a two hour podcast takes all evening",
    text: "We record for two hours, and maybe four moments are worth sharing. I listen to it again at double speed with a notebook. Automatic clip tools choose the loudest part, which is usually us laughing at something nobody else understands.",
    category: "content-creation", tags: ["podcasts", "audio", "creators", "editing"],
    audience: "Small podcasts without an editor", frequency: "WEEKLY", severity: "LOW",
    ideas: [
      { id: "idea-live-markers", by: "farhan", votes: 22, title: "A button to press while recording", text: "Hosts and guests press a button when something good is said. After the recording you get those moments with a minute on either side." },
    ],
  },
  {
    id: "government-forms-status", by: "vikram", votes: 82, daysAgo: 23,
    title: "Applying for a licence means checking the same portal every day for weeks",
    text: "I applied to renew a trade licence. The portal shows 'in process'. No message when something is missing. I found out after 25 days that one scan was unclear, and the clock started again.",
    category: "automation", tags: ["government", "licences", "small-business", "notifications"],
    audience: "Small business owners who do their own paperwork", frequency: "RARELY", severity: "HIGH",
    comments: [
      { by: "meera", text: "We pay an agent 2,000 rupees only to go and ask what the status is." },
      { by: "aditya", text: "Checking scans for quality before uploading would already save a lot of people." },
    ],
  },
  {
    id: "code-review-waiting", by: "rohan", votes: 79, daysAgo: 2,
    title: "Pull requests wait two days because nobody feels responsible",
    text: "I ask the whole team for a review, so everyone assumes someone else will do it. After two days I write in the channel, someone looks for four minutes and approves. Meanwhile I started something new and now have to remember what the first one was about.",
    category: "dev-tools", tags: ["code-review", "teams", "developer-experience"],
    audience: "Engineering teams of 4 to 20 people", frequency: "DAILY", severity: "MEDIUM",
    comments: [
      { by: "arjun", text: "Name one person. Always. It fixed this for us in a week." },
      { by: "kavya", text: "And small changes. I open a 40 line one right away and a 900 line one never.", replies: [{ by: "rohan", text: "Guilty. Mine are usually around 600." }] },
    ],
  },
  {
    id: "elder-medicine-tracking", by: "aditya", votes: 77, daysAgo: 16,
    title: "I cannot tell from another city whether my parents took their medicine",
    text: "My father takes seven tablets at four times of the day. I call in the evening and he says yes to everything. Reminder apps need him to use an app, and he does not. My mother keeps a strip of paper on the fridge, which works until the doctor changes something.",
    category: "other", tags: ["health", "family", "elder-care", "reminders"],
    audience: "People who look after parents from a distance", frequency: "DAILY", severity: "HIGH",
    workaround: "A phone call every evening",
    ideas: [
      { id: "idea-medicine-call", by: "meera", votes: 40, best: true, title: "A phone call in their own language", text: "An ordinary call at the right time that asks and waits for an answer. The family gets a message only when two in a row are missed. No app for the parents." },
    ],
    comments: [
      { by: "sneha", text: "No app for the parents is the right rule. My mother has 14,000 unread notifications." },
      { by: "farhan", text: "Would he answer honestly to a machine? Mine might be more honest than he is with me." },
    ],
  },
  {
    id: "feature-requests-no-context", by: "priya", votes: 74, daysAgo: 27,
    title: "Feature requests from sales have no context, so we build the wrong thing",
    text: "'Client needs export.' Which client? Export of what? For whom? I ask, and the answer takes a week because sales asks the client. By then it is on the roadmap with a date. We built three exports last year and one gets used.",
    category: "team-collaboration", tags: ["product", "sales", "roadmap"],
    audience: "Product managers who work with a sales team", frequency: "WEEKLY", severity: "MEDIUM",
    ideas: [
      { id: "idea-request-call-clip", by: "aditya", votes: 24, title: "Attach the part of the call where they asked for it", text: "Link the request to the 60 seconds of the call where the customer describes the problem. It answers most questions without another meeting." },
    ],
    comments: [{ by: "vikram", text: "I sit in sales and I will admit it. We write the request in the car." }],
  },
  {
    id: "free-trial-timing", by: "kavya", votes: 71, daysAgo: 12,
    title: "Free trials end before people have had time to try anything",
    text: "Our trial is 14 days. The data shows most people do the first real thing on day 9, because setting it up needs a colleague. Then the trial ends and they ask for more time by email. We say yes every time, so why does it end at all?",
    category: "saas-billing", tags: ["trials", "pricing", "saas", "onboarding"],
    audience: "SaaS products that need setup before they are useful", frequency: "WEEKLY", severity: "LOW",
    ideas: [
      { id: "idea-trial-by-use", by: "kavya", votes: 26, best: true, title: "Start the trial at the first real use", text: "Setup time does not count. The 14 days begin when the first report is made or the first message goes out." },
    ],
    comments: [{ by: "vikram", text: "We switched to this in spring. Fewer extension emails, and people know what they are paying for." }],
  },
  {
    id: "local-language-news-podcasts", by: "farhan", votes: 68, daysAgo: 44,
    title: "Good writing in Indian languages is hard to find if you do not know where to look",
    text: "I read Urdu and Hindi. The recommendations I get are English or film gossip. There are wonderful small magazines, and I find them by accident when a friend shares a photo of a page.",
    category: "content-creation", tags: ["reading", "languages", "discovery", "magazines"],
    audience: "People who read in Hindi, Urdu, Tamil, Bengali and other languages", frequency: "WEEKLY", severity: "LOW",
    comments: [
      { by: "sneha", text: "Same with Marathi. My father has a shelf of magazines that do not exist online." },
      { by: "aditya", text: "Bengali has a huge number of little magazines. Someone should start with a simple list." },
    ],
  },
  {
    id: "icon-export-routine", by: "ananya", votes: 63, daysAgo: 21,
    title: "Exporting icons in every size is still a manual job",
    text: "One icon changes and I export it in six sizes for three platforms, rename the files because each platform wants something else, and send a zip. The developer has a different version already and asks which one is newer.",
    category: "design-tools", tags: ["icons", "assets", "design-systems"],
    audience: "Designers who look after an icon set", frequency: "MONTHLY", severity: "LOW",
    ideas: [
      { id: "idea-icon-sync", by: "rohan", votes: 19, best: true, title: "Changing the icon opens a pull request", text: "Watch the icon page, export what changed with the right names and open a pull request with a before and after picture." },
    ],
  },
  {
    id: "survey-answers-unread", by: "aditya", votes: 59, daysAgo: 31,
    title: "We ask customers for feedback and then nobody reads the text answers",
    text: "The score goes on a slide. The 600 written answers stay in the export. I read them all once and found a billing bug that 23 people had described. It took two evenings and I have not done it since.",
    category: "analytics", tags: ["surveys", "feedback", "customers"],
    audience: "Teams that send a survey every quarter", frequency: "MONTHLY", severity: "MEDIUM",
    ideas: [
      { id: "idea-answers-grouped", by: "aditya", votes: 21, best: true, title: "Group the answers and keep the original words", text: "Sort answers into themes, show how many people said it and three real quotes for each. Point out what is new since the last survey." },
    ],
    comments: [{ by: "priya", text: "Real quotes convince people. A theme called 'usability' convinces nobody." }],
  },
  {
    id: "first-day-remote", by: "kavya", votes: 56, daysAgo: 4,
    title: "The first day at a remote job is eight hours of not knowing whom to ask",
    text: "I started in March. Laptop worked, accounts worked, and then there was silence. I had a list of documents and no idea which mattered. I did not want to disturb anyone, so I read a wiki page from 2021 about an office that has closed.",
    category: "onboarding", tags: ["remote-work", "onboarding", "hr"],
    audience: "People who join a remote team", frequency: "RARELY", severity: "MEDIUM",
    ideas: [
      { id: "idea-first-week-people", by: "priya", votes: 18, best: true, title: "A first week made of people instead of documents", text: "Three short calls a day, each with one question to ask. 'Ask Rohan how a release works.' After a week you know the team and the wiki can wait." },
    ],
    comments: [{ by: "rohan", text: "I still remember who talked to me on day one. That should tell companies something." }],
  },
  {
    id: "farm-price-information", by: "vikram", votes: 53, daysAgo: 25,
    title: "Farmers sell at the nearest market without knowing the price in the next one",
    text: "My family grows onions near Nashik. The market 30 km away sometimes pays 4 rupees more per kilo. We hear about it in the evening, from the person who went there. Price websites exist, but they show yesterday's price for the wrong variety.",
    category: "other", tags: ["farming", "prices", "agriculture"],
    audience: "Farmers with a small truck and two or three markets nearby", frequency: "DAILY", severity: "HIGH",
    comments: [
      { by: "sneha", text: "Transport cost has to be in the same number. 4 rupees more is nothing if diesel eats it." },
      { by: "rohan", text: "Could the traders at the market post the price themselves in the morning?", replies: [{ by: "vikram", text: "They could, but why would they? It has to come from other farmers." }] },
    ],
  },
  {
    id: "contracts-nobody-reads", by: "sneha", votes: 51, daysAgo: 36,
    title: "I sign client contracts I do not fully understand",
    text: "They send 14 pages. I look for the money and the date and sign. Last year I found out that I had given away the right to show my own work. A lawyer costs more than the small projects bring in.",
    category: "other", tags: ["contracts", "freelance", "legal"],
    audience: "Freelancers working without a lawyer", frequency: "MONTHLY", severity: "HIGH",
    ideas: [
      { id: "idea-unusual-clauses", by: "arjun", votes: 23, best: true, title: "Show me only what is unusual", text: "Compare the contract with a normal freelance contract and list the clauses that differ, with a question you can send to the client. It does not replace a lawyer but tells you when you need one." },
    ],
    comments: [{ by: "ananya", text: "The portfolio clause got me as well. I ask about it before anything else now." }],
  },
  {
    id: "app-store-screenshots", by: "farhan", votes: 48, daysAgo: 10,
    title: "Making app store screenshots takes longer than the feature they show",
    text: "Five screens, three phone sizes, four languages. That is 60 pictures for one small change in the button colour. I update them twice a year, so the store shows an app that no longer exists.",
    category: "design-tools", tags: ["mobile", "app-store", "screenshots", "localisation"],
    audience: "Mobile developers without a design team", frequency: "MONTHLY", severity: "LOW",
    ideas: [
      { id: "idea-screenshot-run", by: "farhan", votes: 17, best: true, title: "Take them automatically on every release", text: "Run the app, open the five screens in each size and language, put them in a frame and upload them as a draft. You only check." },
    ],
  },
  {
    id: "apartment-tools-sharing", by: "meera", votes: 44, daysAgo: 18,
    title: "Every flat in our building owns a drill that is used once a year",
    text: "Sixty flats, probably forty drills and ten ladders. When I need one I ask in the building group, get two replies on the next day, and by then I have bought one.",
    category: "other", tags: ["sharing", "community", "neighbours"],
    audience: "Apartment buildings with an active residents group", frequency: "RARELY", severity: "LOW",
    comments: [{ by: "farhan", text: "People would lend. Getting it back is the actual problem to solve." }],
  },
  {
    id: "spreadsheet-owner-left", by: "aditya", votes: 42, daysAgo: 8,
    title: "Our most important spreadsheet was made by someone who left",
    text: "It works out commissions for 80 people. It has 31 tabs and a cell that says 'do not touch'. Nobody knows why. Last month it gave a wrong number and we checked everything by hand for two days.",
    category: "automation", tags: ["spreadsheets", "finance", "operations"],
    audience: "Finance and operations teams", frequency: "MONTHLY", severity: "HIGH",
    ideas: [
      { id: "idea-sheet-explainer", by: "aditya", votes: 20, best: true, title: "A map of the spreadsheet in plain words", text: "Follow the formulas and draw what feeds what. Explain each tab in one sentence and mark cells where someone typed a number over a formula." },
    ],
    comments: [
      { by: "priya", text: "'Do not touch' in red. We have the same cell." },
    ],
  },
  {
    id: "gym-form-check", by: "farhan", votes: 39, daysAgo: 5,
    title: "I have trained for a year and nobody has ever told me my squat is wrong",
    text: "A trainer costs as much as my rent share. Videos show how it should look, not how mine looks. I filmed myself once and had no idea what I was looking at. Then my knee told me.",
    category: "other", tags: ["fitness", "health", "coaching"],
    audience: "People who train without a coach", frequency: "WEEKLY", severity: "MEDIUM",
    comments: [{ by: "ananya", text: "Would pay a little for a real coach to look at one video a month. No app opinion, a person." }],
  },
  {
    id: "test-coverage-old-code", by: "arjun", votes: 34, daysAgo: 8,
    title: "Nobody dares to change the old part of the codebase",
    text: "There is a pricing module from 2019 without a single test. Every estimate that touches it doubles. The person who wrote it is now a manager and says 'it made sense at the time'. We build around it, which makes it worse.",
    category: "dev-tools", tags: ["legacy-code", "testing", "refactoring"],
    audience: "Teams with a product older than five years", frequency: "WEEKLY", severity: "MEDIUM",
    ideas: [
      { id: "idea-record-replay", by: "arjun", votes: 14, title: "Record what it does today and compare", text: "Record inputs and outputs in production for a week. Replay them against the new version and show only the differences. You do not need to understand the old code to know that you did not break it." },
    ],
    comments: [{ by: "rohan", text: "'It made sense at the time' should be printed on a mug." }],
  },
  {
    id: "volunteer-event-coordination", by: "priya", votes: 31, daysAgo: 12,
    title: "Half the volunteers say yes and a third of those show up",
    text: "We organise beach clean ups in Kochi. 80 people say yes in the group, 25 come. We bought gloves for 80. The next time we bought 30 and 60 came. There is no way to know until 7 in the morning.",
    category: "scheduling", tags: ["volunteering", "events", "community"],
    audience: "Small groups that organise free events", frequency: "MONTHLY", severity: "LOW",
    comments: [
      { by: "meera", text: "Ask the evening before with a yes or no. People are more honest at 8 pm than a week ahead." },
    ],
  },
  {
    id: "language-switch-settings", by: "sneha", votes: 27, daysAgo: 6,
    title: "Apps switch language halfway and I cannot find my way back",
    text: "My mother's banking app is in Marathi on the first screen and in English from the second. The error messages are only in English. When something goes wrong is exactly when she needs her own language, and that is when it disappears.",
    category: "onboarding", tags: ["languages", "accessibility", "mobile"],
    audience: "People who do not use English every day", frequency: "WEEKLY", severity: "MEDIUM",
    comments: [{ by: "farhan", text: "Error messages get translated last because nobody on the team ever sees them." }],
  },
  {
    id: "webhook-debugging", by: "kavya", votes: 22, daysAgo: 9,
    title: "When a webhook fails I have no idea what was sent",
    text: "The provider says 'delivered'. Our log says nothing. Somewhere in between a payment went missing. I add a log line, wait for it to happen again and hope that I am awake.",
    category: "dev-tools", tags: ["webhooks", "api", "debugging", "payments"],
    audience: "Developers who connect payment or messaging services", frequency: "WEEKLY", severity: "HIGH",
  },
];
