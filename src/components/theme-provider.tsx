"use client";

import { ThemeProvider as NextThemesProvider } from "next-themes";

// Dark (true-black flat) is the designed default; light keeps parity. The choice persists per browser.
export function ThemeProvider({ children }: { children: React.ReactNode }) {
  return (
    <NextThemesProvider
      attribute="class"
      defaultTheme="dark"
      enableSystem={false}
      disableTransitionOnChange
    >
      {children}
    </NextThemesProvider>
  );
}
