/// <reference types="react/experimental" />
import { ViewTransition, type ReactNode } from "react";

/** Same name on the card and the game page, so the browser grows one into the other. */
export function CoverTransition({ slug, children }: { slug: string; children: ReactNode }) {
  return (
    <ViewTransition name={`cover-${slug}`} share="cover-morph" default="none" enter="none" exit="none" update="none">
      {children}
    </ViewTransition>
  );
}
