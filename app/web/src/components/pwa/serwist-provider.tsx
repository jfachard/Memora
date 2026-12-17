"use client";

import { SerwistProvider as SerwistReactProvider } from "@serwist/turbopack/react";
import type { ReactNode } from "react";

type Props = {
  children: ReactNode;
};

export function MemoraSerwistProvider({ children }: Props) {
  return (
    <SerwistReactProvider
      swUrl="/serwist/sw.js"
      cacheOnNavigation={false}
      reloadOnOnline
      disable={process.env.NODE_ENV === "development"}
    >
      {children}
    </SerwistReactProvider>
  );
}
