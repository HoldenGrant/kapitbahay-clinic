import { siteFontClass } from "@/components/site/fonts";

/** Wraps the signed-in screens: scopes the app theme and makes the heading font available. */
export function AppFrame({ children }: { children: React.ReactNode }) {
  return <div className={`app ${siteFontClass} flex flex-1 flex-col`}>{children}</div>;
}
