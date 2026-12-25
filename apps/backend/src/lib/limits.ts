import { GraphQLError, type ASTVisitor, type SelectionSetNode, type ValidationContext } from "graphql";

const MAX_OFFSET = 5000;

/** Keeps a page size between 1 and `max`, whatever the caller asked for. */
export function clampLimit(limit: number | null | undefined, max = 100, fallback = 20): number {
  if (limit == null || !Number.isFinite(limit)) return Math.min(fallback, max);
  return Math.min(Math.max(1, Math.trunc(limit)), max);
}

export function clampOffset(offset: number | null | undefined): number {
  if (offset == null || !Number.isFinite(offset)) return 0;
  return Math.min(Math.max(0, Math.trunc(offset)), MAX_OFFSET);
}

/** Trims the text and refuses it when it is empty (unless min is 0) or too long. */
export function checkText(value: string | null | undefined, label: string, max: number, min = 1): string {
  const text = (value ?? "").trim();
  if (text.length < min) {
    throw new GraphQLError(min === 1 ? `${label} is required` : `${label} must be at least ${min} characters`, { extensions: { code: "BAD_USER_INPUT" } });
  }
  if (text.length > max) {
    throw new GraphQLError(`${label} must be ${max} characters or fewer`, { extensions: { code: "BAD_USER_INPUT" } });
  }
  return text;
}

const MAX_DEPTH = 8;
const MAX_FIELDS = 400;
const MAX_ROOT_FIELDS = 15;
// Fragments can include each other, so a short query can take very long to walk. This stops the walk itself.
const MAX_VISITED = 2000;

/** Refuses queries that nest too deep or ask for too much at once, before anything is read from the database. */
export function queryLimitsRule(context: ValidationContext): ASTVisitor {
  return {
    OperationDefinition(operation) {
      let fields = 0;
      let rootFields = 0;
      let visited = 0;
      let tooBig = false;

      function walk(set: SelectionSetNode, depth: number, spreads: string[]) {
        for (const node of set.selections) {
          if (tooBig) return;
          visited += 1;
          if (visited > MAX_VISITED) { tooBig = true; return; }
          if (node.kind === "Field") {
            fields += 1;
            if (depth === 1) rootFields += 1;
            if (depth > MAX_DEPTH || fields > MAX_FIELDS || rootFields > MAX_ROOT_FIELDS) { tooBig = true; return; }
            // Introspection only reads the schema, and tools nest it deeply.
            if (node.selectionSet && !node.name.value.startsWith("__")) walk(node.selectionSet, depth + 1, spreads);
          } else if (node.kind === "InlineFragment") {
            walk(node.selectionSet, depth, spreads);
          } else if (!spreads.includes(node.name.value)) {
            const fragment = context.getFragment(node.name.value);
            if (fragment) walk(fragment.selectionSet, depth, [...spreads, node.name.value]);
          }
        }
      }

      walk(operation.selectionSet, 1, []);
      if (tooBig) context.reportError(new GraphQLError("This query asks for too much at once.", { nodes: operation }));
    },
  };
}
