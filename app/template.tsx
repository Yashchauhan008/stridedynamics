import { ViewTransition } from "react";

/**
 * Page transitions. A template remounts on every navigation, so the old page runs its
 * `exit` and the new one its `enter` inside the same view transition (styles in motion.css).
 * Browsers without the View Transitions API just swap pages as before.
 */
export default function Template({ children }: { children: React.ReactNode }) {
  return (
    <ViewTransition enter="page-in" exit="page-out" default="none">
      <div className="page">{children}</div>
    </ViewTransition>
  );
}
