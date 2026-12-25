import type { Availability, CollaborationType, ExperienceLevel, PriceWillingness, ProjectStatus, ProjectUpdateType, Skill } from "../graphql/types.js";
import type { Person } from "./sampleProblems.js";

export const PEOPLE: Record<Person, { name: string; bio: string; location: string; joinedDaysAgo: number; interests: string[] }> = {
  ananya: { name: "Ananya Iyer", bio: "Product designer in Bengaluru. I care about the empty screen, the error message and the long surname.", location: "Bengaluru", joinedDaysAgo: 96, interests: ["design", "creators", "handoff"] },
  rohan: { name: "Rohan Deshmukh", bio: "Backend engineer from Pune. Grew up around my father's distribution business, which is where most of my ideas come from.", location: "Pune", joinedDaysAgo: 92, interests: ["testing", "devops", "sales"] },
  priya: { name: "Priya Nair", bio: "Product manager. Six years of asking 'which client, and why?'", location: "Kochi", joinedDaysAgo: 90, interests: ["product", "onboarding", "hr"] },
  arjun: { name: "Arjun Mehta", bio: "Full stack developer in Mumbai. I like boring tools that people still use after a year.", location: "Mumbai", joinedDaysAgo: 88, interests: ["databases", "api", "invoicing"] },
  kavya: { name: "Kavya Reddy", bio: "Frontend developer, was in Berlin for a year, back in Hyderabad. Writes too many bug reports.", location: "Hyderabad", joinedDaysAgo: 83, interests: ["frontend", "support", "saas"] },
  vikram: { name: "Vikram Patil", bio: "Runs a small software company in Nashik. Does sales, support and the invoices.", location: "Nashik", joinedDaysAgo: 81, interests: ["small-business", "payments", "farming"] },
  sneha: { name: "Sneha Kulkarni", bio: "Freelance writer and marketer. Works with four or five small brands at a time.", location: "Pune", joinedDaysAgo: 77, interests: ["freelance", "education", "languages"] },
  aditya: { name: "Aditya Banerjee", bio: "Data analyst from Kolkata. Usually the person who asks what the number means.", location: "Kolkata", joinedDaysAgo: 74, interests: ["metrics", "data", "health"] },
  meera: { name: "Meera Joshi", bio: "Owns a salon in Ahmedabad and helps out at my sister's clinic. Not a developer, plenty of problems.", location: "Ahmedabad", joinedDaysAgo: 70, interests: ["rosters", "appointments", "food"] },
  farhan: { name: "Farhan Qureshi", bio: "Mobile developer in Lucknow. Builds for cheap phones and slow networks first.", location: "Lucknow", joinedDaysAgo: 66, interests: ["mobile", "languages", "community"] },
};

export const BUILDERS: { by: Person; skills: Skill[]; level: ExperienceLevel; availability: Availability; bio: string; lookingFor: CollaborationType[]; focus: string[] }[] = [
  { by: "ananya", skills: ["DESIGN", "PRODUCT"], level: "ADVANCED", availability: "PART_TIME", bio: "Five years of product design, mostly for small business tools. Good at turning a messy process into three screens. I would like to join someone who already talks to users.", lookingFor: ["CO_FOUNDER", "SIDE_PROJECT"], focus: ["design-tools", "content-creation"] },
  { by: "rohan", skills: ["BACKEND", "DEVOPS"], level: "EXPERT", availability: "WEEKENDS", bio: "Eight years with Go, Postgres and queues. I can get a first version running in a weekend and keep it running afterwards.", lookingFor: ["SIDE_PROJECT", "OPEN_SOURCE"], focus: ["dev-tools", "automation"] },
  { by: "priya", skills: ["PRODUCT", "MARKETING"], level: "ADVANCED", availability: "PART_TIME", bio: "I run the interviews, cut the scope and write the text. Looking for a builder who enjoys shipping small things.", lookingFor: ["CO_FOUNDER"], focus: ["onboarding", "team-collaboration"] },
  { by: "arjun", skills: ["FULLSTACK", "BACKEND", "DATA"], level: "EXPERT", availability: "FULL_TIME", bio: "Left my job in September to build invoicing tools for small companies. TypeScript, Postgres and a lot of bank statements.", lookingFor: ["CO_FOUNDER", "CONTRACTOR"], focus: ["saas-billing", "dev-tools"] },
  { by: "kavya", skills: ["FRONTEND", "DESIGN"], level: "ADVANCED", availability: "WEEKENDS", bio: "React and accessibility. I like forms, tables and other things nobody else wants to do.", lookingFor: ["SIDE_PROJECT", "CONTRACTOR"], focus: ["automation", "team-collaboration"] },
  { by: "vikram", skills: ["MARKETING", "PRODUCT"], level: "INTERMEDIATE", availability: "PART_TIME", bio: "I can find the first twenty customers. I have sold software to small businesses for nine years and know what they will not pay for.", lookingFor: ["CO_FOUNDER"], focus: ["saas-billing", "automation"] },
  { by: "aditya", skills: ["DATA", "BACKEND"], level: "ADVANCED", availability: "WEEKENDS", bio: "SQL, Python and clear charts. Happy to help a project find out whether anyone uses it.", lookingFor: ["SIDE_PROJECT", "OPEN_SOURCE"], focus: ["analytics"] },
  { by: "farhan", skills: ["MOBILE", "FRONTEND"], level: "ADVANCED", availability: "FULL_TIME", bio: "Android and Flutter. Apps that work offline, in several languages, on phones with 2 GB of memory.", lookingFor: ["CO_FOUNDER", "CONTRACTOR"], focus: ["automation", "scheduling", "content-creation"] },
];

export type SampleProject = {
  id: string; problem: string; idea: string; by: Person; title: string; text: string; status: ProjectStatus; tags: string[];
  daysAgo: number; team: Person[]; followers: Person[]; waitlist: number;
  pay: { by: Person; price: PriceWillingness; note?: string }[];
  updates: { type: ProjectUpdateType; title: string; text: string; daysAgo: number }[];
};

export const PROJECTS: SampleProject[] = [
  {
    id: "milaan", problem: "invoice-payment-matching", idea: "idea-statement-matcher", by: "arjun", title: "Milaan", status: "ACTIVE", daysAgo: 50, waitlist: 64,
    text: "Upload a bank statement and your open invoices. Milaan suggests which payment belongs to which invoice, handles TDS and combined transfers, and leaves only the unsure ones to you.",
    tags: ["invoicing", "payments", "accounting"], team: ["vikram"], followers: ["vikram", "sneha", "meera", "aditya", "rohan", "priya", "ananya"],
    pay: [{ by: "vikram", price: "UNDER_50", note: "It saves me a day a month. Must handle TDS." }, { by: "meera", price: "UNDER_10" }, { by: "sneha", price: "UNDER_10", note: "Only if one invoice a week is fine on the small plan." }, { by: "aditya", price: "UNDER_50" }],
    updates: [
      { type: "MILESTONE_DAY1", title: "Starting with two banks", text: "I asked 12 small companies which bank they use. Two banks cover nine of them, so the first version reads those two statement formats and nothing else. The sample statements people sent already broke my first parser three times.", daysAgo: 48 },
      { type: "GENERIC", title: "TDS is in", text: "Payments that arrive short by a usual deduction rate are now matched and marked. On the test data this took the share of automatic matches from 61 to 83 percent. Thanks to Sneha for pointing at it in the comments.", daysAgo: 36 },
      { type: "MILESTONE_MVP", title: "Five companies used it for month end", text: "Vikram and four others ran their real month end with it. The average went from most of a day to 50 minutes. The part people disliked was the upload screen, so that comes next.", daysAgo: 19 },
      { type: "GENERIC", title: "One transfer, several invoices", text: "You can now see which invoices a combined transfer covers and change it with one click. If two combinations fit, both are shown and you choose.", daysAgo: 6 },
    ],
  },
  {
    id: "shadowcopy", problem: "staging-data-out-of-date", idea: "idea-masked-copy", by: "rohan", title: "Shadowcopy", status: "ACTIVE", daysAgo: 44, waitlist: 47,
    text: "A small service that copies a slice of production into staging every night with personal details replaced. Works with Postgres first. Runs in your own cloud, so no data leaves it.",
    tags: ["testing", "databases", "privacy"], team: ["kavya"], followers: ["arjun", "kavya", "farhan", "aditya", "priya", "vikram"],
    pay: [{ by: "arjun", price: "UNDER_200", note: "Per team, not per database please." }, { by: "farhan", price: "UNDER_50" }, { by: "kavya", price: "UNDER_50" }],
    updates: [
      { type: "MILESTONE_DAY1", title: "Mask everything first", text: "The first decision: every text column is masked unless you allow it. It makes the first run look dull, but nobody has to explain a leak to their security team.", daysAgo: 42 },
      { type: "MILESTONE_MVP", title: "First nightly run on a real schema", text: "214 tables, 5 percent of the rows, 11 minutes. Relations are intact. Kavya wrote the screen where you see which columns are masked and why.", daysAgo: 23 },
      { type: "GENERIC", title: "Free text got safer", text: "Notes and message fields are now replaced by text of the same length and language. Before this, one test run kept a phone number inside a delivery note.", daysAgo: 9 },
    ],
  },
  {
    id: "next-chair", problem: "clinic-no-shows", idea: "idea-reminder-waitlist", by: "priya", title: "Next Chair", status: "ACTIVE", daysAgo: 38, waitlist: 52,
    text: "One reminder the evening before, two buttons, and the freed slot goes to the next person who is waiting. Made for clinics with one to five doctors.",
    tags: ["healthcare", "appointments", "reminders"], team: ["farhan", "meera"], followers: ["meera", "farhan", "sneha", "aditya", "ananya"],
    pay: [{ by: "meera", price: "UNDER_50", note: "Would sign up both the clinic and my salon." }, { by: "sneha", price: "FREE_ONLY" }],
    updates: [
      { type: "MILESTONE_DAY1", title: "A week at the reception desk", text: "I sat at the clinic for a week. The surprise: people who cancel feel bad and simply do not pick up. A button lets them cancel without talking to anyone.", daysAgo: 35 },
      { type: "MILESTONE_MVP", title: "Three clinics, 410 appointments", text: "Empty slots went from 19 to 11 percent in three weeks. Of the slots that opened up, a little over half were taken by somebody from the waiting list.", daysAgo: 12 },
    ],
  },
  {
    id: "pinback", problem: "design-feedback-scattered", idea: "idea-feedback-inbox", by: "kavya", title: "Pinback", status: "ACTIVE", daysAgo: 31, waitlist: 38,
    text: "Forward feedback from chat, email or a screenshot and it is pinned to the right screen. Designers work through one list. Clients do not install anything.",
    tags: ["feedback", "design", "clients"], team: ["ananya"], followers: ["ananya", "sneha", "priya", "farhan"],
    pay: [{ by: "ananya", price: "UNDER_50" }, { by: "sneha", price: "UNDER_10" }],
    updates: [
      { type: "MILESTONE_DAY1", title: "Email first, chat later", text: "Forwarding an email is the simplest thing that can work. Ananya uses it with two of her clients from today.", daysAgo: 29 },
      { type: "GENERIC", title: "Screenshots find their screen", text: "A screenshot is now compared with the screens in the project and pinned to the closest one. It is right about 8 times out of 10, and moving it takes one drag.", daysAgo: 8 },
    ],
  },
  {
    id: "ginti", problem: "field-sales-reporting", idea: "idea-chat-to-orders", by: "farhan", title: "Ginti", status: "ACTIVE", daysAgo: 27, waitlist: 41,
    text: "Sales people keep writing in their chat group. Ginti reads the messages and voice notes, picks out the shop, items and quantity, and gives the owner one table every evening.",
    tags: ["sales", "distribution", "small-business"], team: ["rohan"], followers: ["rohan", "vikram", "meera", "arjun", "aditya"],
    pay: [{ by: "rohan", price: "UNDER_50", note: "My father said yes before I finished explaining." }, { by: "vikram", price: "UNDER_200" }, { by: "meera", price: "UNDER_10" }],
    updates: [
      { type: "MILESTONE_DAY1", title: "2,300 real messages", text: "Rohan's father shared a month of group messages with the team's permission. A third of them are greetings and photos. Orders come in Hindi, Marathi and English, often in the same line.", daysAgo: 25 },
      { type: "MILESTONE_MVP", title: "The first evening table", text: "Six sales people, 84 visits, one table at 7 pm. 9 lines needed a question back. The owner found two shops nobody had visited in a month.", daysAgo: 4 },
    ],
  },
  {
    id: "second-try", problem: "failed-subscription-payments", idea: "idea-payment-recovery", by: "vikram", title: "Second Try", status: "PAUSED", daysAgo: 24, waitlist: 23,
    text: "Retries a failed subscription payment when it is likely to work and shows a one tap payment link inside your product before anyone loses access.",
    tags: ["subscriptions", "payments", "retention"], team: [], followers: ["kavya", "arjun", "priya"],
    pay: [{ by: "kavya", price: "UNDER_50" }],
    updates: [
      { type: "MILESTONE_DAY1", title: "Trying it on my own product", text: "Our own failed renewals are the test. 31 last month. I note why each one failed before I write any code.", daysAgo: 22 },
      { type: "GENERIC", title: "Taking a break until February", text: "Month end and year end at my company need all my time. The notes are complete and the retry rules work on our own product. If somebody wants to take over the code side, send me a request.", daysAgo: 7 },
    ],
  },
  {
    id: "dobhasha", problem: "short-video-captions-indian-languages", idea: "idea-mixed-captions", by: "farhan", title: "Dobhasha", status: "ACTIVE", daysAgo: 16, waitlist: 34,
    text: "Captions for videos where people switch between two languages. Choose the pair, choose the script, correct a name once and it stays correct.",
    tags: ["video", "captions", "languages"], team: ["ananya"], followers: ["ananya", "sneha", "aditya", "rohan"],
    pay: [{ by: "ananya", price: "UNDER_10", note: "Per month, for about ten short videos." }, { by: "sneha", price: "UNDER_10", note: "As soon as Marathi is there." }],
    updates: [
      { type: "MILESTONE_DAY1", title: "Hindi and English in Roman letters", text: "One pair and one script to start with. Ananya sent 20 of her videos with captions she wrote by hand, so I can measure how far off we are.", daysAgo: 14 },
      { type: "GENERIC", title: "It remembers names now", text: "Correct a word once and it is used for every later video. Editing a 60 second clip went from 20 minutes to about 6 in Ananya's test.", daysAgo: 3 },
    ],
  },
  {
    id: "friday-log", problem: "portfolio-case-studies", idea: "idea-weekly-snapshot", by: "ananya", title: "Friday Log", status: "COMPLETED", daysAgo: 6, waitlist: 18,
    text: "A two minute note every Friday: one screenshot, one sentence. When you need a case study, your work is already there in order. Private until you share it.",
    tags: ["portfolio", "design", "writing"], team: [], followers: ["kavya", "sneha", "priya"],
    pay: [{ by: "kavya", price: "FREE_ONLY" }],
    updates: [
      { type: "MILESTONE_LAUNCH", title: "It is done and it is small", text: "One reminder, one form, one export. I have used it on my own for months and tidied it up this week. I do not plan to add much, which is the point.", daysAgo: 2 },
    ],
  },
];

export const JOIN_REQUESTS: { project: string; by: Person; message: string; daysAgo: number; status: "PENDING" | "ACCEPTED" | "REJECTED" }[] = [
  { project: "milaan", by: "vikram", message: "I can bring the first ten companies and test every month end on my own books.", daysAgo: 46, status: "ACCEPTED" },
  { project: "shadowcopy", by: "kavya", message: "Happy to build the screens. I had this exact problem at my last two jobs.", daysAgo: 40, status: "ACCEPTED" },
  { project: "next-chair", by: "farhan", message: "I can do the messages and make sure they work on old phones and in several languages.", daysAgo: 34, status: "ACCEPTED" },
  { project: "next-chair", by: "meera", message: "I am at the clinic twice a week and can try every version with real patients.", daysAgo: 33, status: "ACCEPTED" },
  { project: "pinback", by: "ananya", message: "I have four clients who send feedback in every way possible. Let me design and test it.", daysAgo: 30, status: "ACCEPTED" },
  { project: "ginti", by: "rohan", message: "My father's team can be the first users and I can take care of the backend.", daysAgo: 26, status: "ACCEPTED" },
  { project: "dobhasha", by: "ananya", message: "I make a video a week and have captions I typed by hand to compare with.", daysAgo: 15, status: "ACCEPTED" },
  { project: "dobhasha", by: "sneha", message: "I would like to help with Marathi. I can write the examples and check the results.", daysAgo: 2, status: "PENDING" },
  { project: "milaan", by: "aditya", message: "I can help measure how good the matches are and find the cases where they fail.", daysAgo: 1, status: "PENDING" },
];
