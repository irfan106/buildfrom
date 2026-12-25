import type { ValidationRule } from "graphql";
import { queryLimitsRule } from "../lib/limits.js";
import { getAuthContext } from "../middleware/auth.js";
import { root, schema } from "./schema.js";

/** The same for the local Express server and the Netlify function. */
export const graphqlOptions = {
  schema,
  rootValue: root,
  validationRules: (_req: unknown, _args: unknown, specified: readonly ValidationRule[]) => [...specified, queryLimitsRule],
};

export async function graphqlContext(authorization: string | null | undefined, ip: string | null | undefined) {
  return { auth: await getAuthContext(authorization), ip: ip ?? null };
}
