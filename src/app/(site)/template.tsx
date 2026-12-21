import { ViewTransition } from "react";

// A template remounts on every navigation: it cross-fades the page under the header.
export default function SiteTemplate({ children }: { children: React.ReactNode }) {
  return (
    <ViewTransition>
      <div>{children}</div>
    </ViewTransition>
  );
}
