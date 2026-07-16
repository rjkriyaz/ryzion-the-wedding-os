import type { ReactNode } from "react";

/**
 * OperatorThemeScope — Phase 0 foundation.
 *
 * Scopes the "Operator" design tokens to the workspace (/app/*) so the
 * studio UI can evolve independently from the marketing site's tokens.
 *
 * Tokens defined here override the site-level tokens ONLY inside this
 * subtree. See src/styles.css → @layer components `.op-scope` for the
 * canonical variable values (operator palette, radii, shadows, density).
 *
 * Usage: wrap every /app/* screen with <OperatorThemeScope>.
 */
export function OperatorThemeScope({ children }: { children: ReactNode }) {
  return (
    <div className="op-scope dark min-h-screen bg-[var(--op-bg)] text-[var(--op-fg)] antialiased">
      {children}
    </div>
  );
}
