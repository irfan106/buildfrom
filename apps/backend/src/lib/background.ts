const pending = new Set<Promise<unknown>>();

/** Runs work nobody waits for, such as notifications. A failure there never breaks the request. */
export function inBackground(work: Promise<unknown>): void {
  const tracked: Promise<unknown> = work.catch((error) => console.error("[background]", error)).finally(() => pending.delete(tracked));
  pending.add(tracked);
}

/** On Netlify the process pauses after the reply, so the function waits for this first. */
export async function backgroundDone(): Promise<void> {
  while (pending.size > 0) await Promise.all(pending);
}
