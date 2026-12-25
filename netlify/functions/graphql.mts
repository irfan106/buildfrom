import type { Config, Context } from "@netlify/functions";
import { createHandler } from "graphql-http/lib/use/fetch";
import { graphqlContext, graphqlOptions } from "../../apps/backend/src/graphql/http.js";
import { backgroundDone } from "../../apps/backend/src/lib/background.js";

const handle = createHandler({
  ...graphqlOptions,
  context: (req) => graphqlContext(req.raw.headers.get("authorization")),
});

export default async (req: Request, context: Context) => {
  const response = await handle(req);
  context.waitUntil(backgroundDone());
  return response;
};

export const config: Config = {
  path: "/graphql",
  method: ["GET", "POST"],
  rateLimit: { windowSize: 60, windowLimit: 200, aggregateBy: ["ip", "domain"] },
};
