import "./globals.css";
import type { Metadata } from "next";
import { ThemeProvider } from "@/components/theme-provider";
import { Toaster } from "@/components/ui/toaster";
import { AppShell } from "@/components/shell/app-shell";
import { getCommits } from "@/lib/github";
import packageJson from "../../package.json";

export const metadata: Metadata = {
  title: "TMX Content Generator",
  description: "Posters, captions and price tables for TMX auctions",
};

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const commits = await getCommits(1, { includeMerges: true });
  const latest = commits?.[0] ?? null;

  return (
    <html lang="en" suppressHydrationWarning>
      <body>
        <ThemeProvider>
          <AppShell
            build={{
              version: packageJson.version,
              sha: latest ? latest.sha.slice(0, 7) : null,
              url: latest ? latest.html_url : null,
            }}
          >
            {children}
          </AppShell>
          <Toaster />
        </ThemeProvider>
      </body>
    </html>
  );
}
