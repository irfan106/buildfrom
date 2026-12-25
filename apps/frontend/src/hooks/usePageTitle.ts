import { useEffect } from "react";

const DEFAULT_TITLE = "BuildFrom: find problems worth solving";

export function usePageTitle(title?: string | null) {
  useEffect(() => {
    document.title = title ? `${title} | BuildFrom` : DEFAULT_TITLE;
    return () => { document.title = DEFAULT_TITLE; };
  }, [title]);
}
