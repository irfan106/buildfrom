import { useMutation, useQuery } from "@apollo/client/react";
import { useAuth } from "../context/AuthContext";
import { GET_SAVED_PROBLEM_IDS } from "../graphql/queries";
import { TOGGLE_SAVED_PROBLEM } from "../graphql/mutations";

type SavedIds = { mySavedProblemIds: string[] };

export function useSavedProblems() {
  const { currentUser } = useAuth();
  const { data } = useQuery<SavedIds>(GET_SAVED_PROBLEM_IDS, { skip: !currentUser });
  const [toggle] = useMutation<{ toggleSavedProblem: boolean }>(TOGGLE_SAVED_PROBLEM);
  const ids = data?.mySavedProblemIds ?? [];

  async function toggleSaved(problemId: string): Promise<boolean> {
    const result = await toggle({
      variables: { problemId },
      update(cache, { data: res }) {
        if (!res) return;
        cache.updateQuery<SavedIds>({ query: GET_SAVED_PROBLEM_IDS }, (prev) => {
          const others = (prev?.mySavedProblemIds ?? []).filter((id) => id !== problemId);
          return { mySavedProblemIds: res.toggleSavedProblem ? [problemId, ...others] : others };
        });
        // The saved page lists full problems, so let it refetch next time it opens.
        cache.evict({ fieldName: "mySavedProblems" });
      },
    });
    return result.data?.toggleSavedProblem ?? false;
  }

  return { isSaved: (id: string) => ids.includes(id), toggleSaved };
}

