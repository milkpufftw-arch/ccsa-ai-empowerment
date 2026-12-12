import {
  createContext,
  useContext,
  useCallback,
  useState,
  type ReactNode,
} from "react";
import {
  validatePublicSnapshot,
  type PublicSnapshot,
} from "./public-contract.mjs";
import { courses as demos, type Course } from "./content";
import { useVisibleRefresh } from "./use-visible-refresh";

export interface ContentRepository {
  load(signal?: AbortSignal): Promise<PublicSnapshot>;
}
export class JsonContentRepository implements ContentRepository {
  constructor(private path = `${import.meta.env.BASE_URL}data/content.json`) {}
  async load(signal?: AbortSignal) {
    const live = await fetch("/api/content", {
      signal,
      cache: "no-store",
      credentials: "same-origin",
    });
    if (live.status !== 204) {
      if (!live.ok) throw new Error("公開資料暫時無法同步");
      return validatePublicSnapshot(await live.json());
    }
    const response = await fetch(this.path, {
      signal,
      cache: "no-cache",
      // Vercel-protected previews require this site's login cookie for static JSON too.
      // Same-origin credentials are never sent to a different site's data source.
      credentials: "same-origin",
    });
    if (!response.ok) throw new Error("公開資料暫時無法載入");
    return validatePublicSnapshot(await response.json());
  }
}
type State = { data: PublicSnapshot | null; loading: boolean; error: boolean };
const ContentContext = createContext<State>({
  data: null,
  loading: true,
  error: false,
});
const defaultRepository = new JsonContentRepository();
export function ContentProvider({
  children,
  enabled,
  repository = defaultRepository,
}: {
  children: ReactNode;
  enabled: boolean;
  repository?: ContentRepository;
}) {
  const [state, setState] = useState<State>({
    data: null,
    loading: true,
    error: false,
  });
  const refresh = useCallback(async (signal: AbortSignal) => {
    const controller = new AbortController();
    const abortRequest = () => controller.abort();
    const timeout = window.setTimeout(abortRequest, 12_000);
    signal.addEventListener("abort", abortRequest, { once: true });
    try {
      const data = await repository.load(controller.signal);
      if (!signal.aborted) setState({ data, loading: false, error: false });
    } catch {
      if (!signal.aborted) setState({ data: null, loading: false, error: true });
    } finally {
      window.clearTimeout(timeout);
      signal.removeEventListener("abort", abortRequest);
    }
  }, [repository]);
  useVisibleRefresh(enabled, 60_000, refresh);
  return (
    <ContentContext.Provider value={state}>{children}</ContentContext.Provider>
  );
}
export function useContent() {
  return useContext(ContentContext);
}
export type SiteCourse = Course & {
  isDemo: boolean;
  registrationUrl?: string;
  registrationStatus?: string;
};
export function siteCourses(data: PublicSnapshot | null): SiteCourse[] {
  // Demonstration mode is explicit. In production, empty/error snapshots never resurrect demo content.
  if (import.meta.env.VITE_CONTENT_MODE === "demo")
    return demos.map((c) => ({ ...c, isDemo: true }));
  return (data?.courses || []).map((c) => ({
    ...c,
    type: c.category,
    agenda: c.agenda.split("\n").filter(Boolean),
    color: c.category.startsWith("青少年") ? "orange" : "blue",
    isDemo: false,
  }));
}
export function ContentStatus() {
  const { loading, error } = useContent();
  if (loading) return <p role="status">正在載入公開資料…</p>;
  if (error) return <p role="alert">公開資料暫時無法載入，系統將自動重試。</p>;
  return null;
}
export const isDemoMode = import.meta.env.VITE_CONTENT_MODE === "demo";
