import { computeScore } from "../graphql/lib/validationScore.js";
import { DEFAULT_NOTIF_PREFS } from "../graphql/types.js";
import { PROBLEMS, type Person } from "./sampleProblems.js";
import { BUILDERS, JOIN_REQUESTS, PEOPLE, PROJECTS } from "./sampleProjects.js";

const EVERYONE = Object.keys(PEOPLE) as Person[];
const WAITLIST_NAMES = [
  "aarav", "aisha", "akash", "amrita", "anil", "asha", "bhavna", "chetan", "deepa", "dev", "divya", "esha", "gaurav", "geeta", "harish", "imran",
  "isha", "jaya", "karan", "kiran", "lakshmi", "madhav", "manish", "naina", "neeraj", "nikhil", "nisha", "omkar", "pallavi", "pooja", "rahul", "ritu",
  "sagar", "salma", "sandeep", "shreya", "siddharth", "sunita", "tanvi", "tarun", "uma", "varun", "vidya", "yash", "zoya",
];

const userId = (p: Person) => `user-${PEOPLE[p].name.toLowerCase().replace(/\s+/g, "-")}`;

/** The same numbers on every run, so running the script twice writes the same data. */
function randomFrom(seed: string) {
  let state = 2166136261;
  for (const ch of seed) state = Math.imul(state ^ ch.charCodeAt(0), 16777619) >>> 0;
  return () => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

/** Every document of the sample data, keyed by its path. */
export function sampleDocs(now = Date.now()): Map<string, Record<string, unknown>> {
  const docs = new Map<string, Record<string, unknown>>();
  // A fraction puts it at some hour of that day instead of the same minute for everything.
  const ago = (days: number, seed: string) => new Date(now - Math.max(0.02, days - randomFrom(seed)() * 0.9) * 86_400_000).toISOString();
  const between = (days: number, seed: string) => ago(days * (0.05 + 0.9 * randomFrom(`${seed}?`)()), seed);

  for (const p of EVERYONE) {
    const { name, bio, location, joinedDaysAgo, interests } = PEOPLE[p];
    const id = userId(p);
    docs.set(`users/${id}`, {
      id, displayName: name, email: `${id.slice(5)}@example.com`, bio, location, website: null, github: null, twitter: null,
      createdAt: ago(joinedDaysAgo, id), onboarded: true, interests, profileVisibility: "PUBLIC",
      notificationPrefs: { ...DEFAULT_NOTIF_PREFS, weeklyDigest: false },
    });
  }

  for (const b of BUILDERS) {
    const id = userId(b.by);
    const createdAt = ago(PEOPLE[b.by].joinedDaysAgo - 2, `builder-${id}`);
    docs.set(`builderProfiles/${id}`, {
      userId: id, skills: b.skills, experienceLevel: b.level, availability: b.availability, bio: b.bio, links: [],
      lookingFor: b.lookingFor, focusAreas: b.focus, timezone: "Asia/Kolkata", createdAt, updatedAt: createdAt,
    });
  }

  const projectByIdea = new Map(PROJECTS.map((p) => [p.idea, p.id]));
  const ideaVotes = new Map<string, number>();
  const commentCounts = new Map<string, number>();

  for (const p of PROBLEMS) {
    const random = randomFrom(p.id);
    const voters = EVERYONE.filter((e) => e !== p.by && random() < 0.55);
    for (const v of voters) docs.set(`problems/${p.id}/validations/${userId(v)}`, { userId: userId(v), type: "FACE_THIS", createdAt: between(p.daysAgo, `${p.id}-${v}`) });

    const createdAt = ago(p.daysAgo, p.id);
    const age = (now - Date.parse(createdAt)) / 86_400_000;
    let comments = 0;
    const addComment = (by: Person, text: string, parentId: string | null, daysAgo: number) => {
      const id = `${p.id}-c${++comments}`;
      docs.set(`comments/${id}`, { id, problemId: p.id, userId: userId(by), text, parentId, mentionedUserIds: [], createdAt: new Date(now - daysAgo * 86_400_000).toISOString() });
      return id;
    };
    for (const [i, c] of (p.comments ?? []).entries()) {
      const days = age * (0.9 - i * 0.17);
      const parent = addComment(c.by, c.text, null, days);
      for (const [j, r] of (c.replies ?? []).entries()) addComment(r.by, r.text, parent, days * (1 - 0.06 * (j + 1)));
    }
    commentCounts.set(p.id, comments);

    for (const idea of p.ideas ?? []) {
      const postedAt = new Date(now - age * (0.86 + 0.1 * randomFrom(idea.id)()) * 86_400_000).toISOString();
      docs.set(`ideas/${idea.id}`, {
        id: idea.id, problemId: p.id, userId: userId(idea.by), title: idea.title, description: idea.text, link: null,
        voteCount: idea.votes, projectId: projectByIdea.get(idea.id) ?? null, createdAt: postedAt,
      });
      ideaVotes.set(idea.id, idea.votes);
      const fans = randomFrom(`${idea.id}!`);
      for (const v of EVERYONE.filter((e) => e !== idea.by && fans() < 0.45)) {
        docs.set(`ideaVotes/${idea.id}_${userId(v)}`, { ideaId: idea.id, userId: userId(v), createdAt: between(p.daysAgo * 0.8, `${idea.id}-${v}`) });
      }
    }

    docs.set(`problems/${p.id}`, {
      id: p.id, userId: userId(p.by), title: p.title, description: p.text, category: p.category, tags: p.tags, audience: p.audience,
      frequency: p.frequency, severity: p.severity, workaround: p.workaround ?? null, validationCount: p.votes,
      notRelevantCount: Math.round(p.votes * (0.02 + random() * 0.05)), commentCount: comments, ideaCount: p.ideas?.length ?? 0,
      bestIdeaId: p.ideas?.find((i) => i.best)?.id ?? null, createdAt,
    });
  }

  for (const p of PROJECTS) {
    const random = randomFrom(p.id);
    for (let i = 0; i < p.waitlist; i++) {
      const name = WAITLIST_NAMES[(i * 7 + p.id.length * 3) % WAITLIST_NAMES.length];
      const id = `${p.id}-w${i + 1}`;
      docs.set(`waitlistEntries/${id}`, {
        id, projectId: p.id, email: `${name}.${p.id}${i + 1}@example.com`, userId: null, isVerified: false,
        source: random() < 0.8 ? "PROJECT_PAGE" : random() < 0.6 ? "ACTIVITY_FEED" : "OTHER",
        // Skewed towards the last days, the way a list grows once people talk about it.
        createdAt: new Date(now - (0.02 + random() ** 1.6 * (p.daysAgo - 1)) * 86_400_000).toISOString(),
      });
    }
    for (const f of p.followers) {
      docs.set(`projectFollowers/${p.id}_${userId(f)}`, { projectId: p.id, userId: userId(f), createdAt: between(p.daysAgo - 1, `${p.id}-f-${f}`) });
    }
    for (const pay of p.pay) {
      const createdAt = between(p.daysAgo - 1, `${p.id}-p-${pay.by}`);
      docs.set(`payIntents/${p.id}_${userId(pay.by)}`, {
        projectId: p.id, userId: userId(pay.by), priceWillingness: pay.price, note: pay.note ?? null, createdAt, updatedAt: createdAt,
      });
    }
    const updateDates: string[] = [];
    for (const [i, u] of p.updates.entries()) {
      const id = `${p.id}-u${i + 1}`;
      const createdAt = ago(u.daysAgo, id);
      updateDates.push(createdAt);
      docs.set(`projectUpdates/${id}`, {
        id, projectId: p.id, authorId: userId(p.by), type: u.type, title: u.title, body: u.text, imageUrls: [], links: [], createdAt, updatedAt: createdAt, deletedAt: null,
      });
    }
    const { total } = computeScore({
      voteCount: ideaVotes.get(p.idea) ?? 0, waitlistCount: p.waitlist, followerCount: p.followers.length,
      commentCount: commentCounts.get(p.problem) ?? 0, payIntentCount: p.pay.length,
    });
    const createdAt = ago(p.daysAgo, p.id);
    const last = updateDates.sort().at(-1) ?? null;
    docs.set(`projects/${p.id}`, {
      id: p.id, problemId: p.problem, ideaId: p.idea, builderId: userId(p.by), status: p.status, title: p.title, description: p.text, tags: p.tags,
      collaboratorIds: p.team.map(userId), followerCount: p.followers.length, updateCount: p.updates.length, lastUpdateAt: last,
      waitlistCount: p.waitlist, payIntentCount: p.pay.length, validationScore: total, scoreUpdatedAt: new Date(now).toISOString(), createdAt, updatedAt: last ?? createdAt,
    });
  }

  for (const j of JOIN_REQUESTS) {
    const id = `${j.project}_${userId(j.by)}`;
    docs.set(`joinRequests/${id}`, {
      id, projectId: j.project, userId: userId(j.by), message: j.message, status: j.status, createdAt: ago(j.daysAgo, id),
      resolvedAt: j.status === "PENDING" ? null : ago(j.daysAgo - 1, `${id}!`),
    });
  }
  return docs;
}
