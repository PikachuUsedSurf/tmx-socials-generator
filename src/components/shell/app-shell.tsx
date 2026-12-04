"use client";

import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import * as Dialog from "@radix-ui/react-dialog";
import { GitCommitHorizontal, Menu, PanelLeft, Search, X } from "lucide-react";
import { HOME, TOOLS, TOOL_GROUPS, toolForPath } from "@/lib/tools";
import { MaizeMark, TOOL_ICONS } from "./icons";
import { CommandMenu } from "./command-menu";
import { Guide } from "./guide";
import { ThemeSwitch } from "./theme-switch";

interface ShellContextValue {
  collapsed: boolean;
  setCollapsed: (value: boolean) => void;
  openToolSwitcher: () => void;
}

const ShellContext = createContext<ShellContextValue>({
  collapsed: false,
  setCollapsed: () => {},
  openToolSwitcher: () => {},
});

export const useShell = () => useContext(ShellContext);

const COLLAPSE_KEY = "tmx.sidebarCollapsed";

export interface BuildInfo {
  version: string;
  sha: string | null;
  url: string | null;
}

function SidebarNav({ pathname, onNavigate }: { pathname: string; onNavigate?: () => void }) {
  const HomeIcon = TOOL_ICONS.home;
  return (
    <nav className="tc-nav" aria-label="Tools">
      <div className="tc-nav-list">
        <Link
          href="/"
          className="tc-nav-link"
          aria-current={pathname === "/" ? "page" : undefined}
          title={HOME.label}
          onClick={onNavigate}
        >
          <HomeIcon aria-hidden="true" />
          <span className="tc-nav-text">{HOME.label}</span>
        </Link>
      </div>
      {TOOL_GROUPS.map((group) => (
        <div key={group} className="tc-nav-group">
          <span className="tc-nav-label">{group}</span>
          <div className="tc-nav-list">
            {TOOLS.filter((t) => t.group === group).map((tool) => {
              const Icon = TOOL_ICONS[tool.icon];
              return (
                <Link
                  key={tool.href}
                  href={tool.href}
                  className="tc-nav-link"
                  aria-current={pathname === tool.href ? "page" : undefined}
                  title={tool.label}
                  onClick={onNavigate}
                >
                  <Icon aria-hidden="true" />
                  <span className="tc-nav-text">{tool.label}</span>
                </Link>
              );
            })}
          </div>
        </div>
      ))}
    </nav>
  );
}

function Brand() {
  return (
    <Link href="/" className="tc-brand" aria-label="TMX Content Generator, home">
      <MaizeMark />
      <span className="tc-brand-name">TMX Content Generator</span>
    </Link>
  );
}

function BuildSwitcher({ build }: { build: BuildInfo }) {
  return (
    <a
      className="tc-build tc-num"
      href={build.url ?? "https://github.com/PikachuUsedSurf/tmx-socials-generator/commits"}
      target="_blank"
      rel="noopener noreferrer"
      title={build.sha ? `Build v${build.version}, latest change ${build.sha}` : `Build v${build.version}`}
    >
      <GitCommitHorizontal aria-hidden="true" />
      <span className="tc-build-version">v{build.version}</span>
      {build.sha && (
        <>
          <span className="tc-build-version" aria-hidden="true">·</span>
          <span>{build.sha}</span>
        </>
      )}
    </a>
  );
}

export function AppShell({ build, children }: { build: BuildInfo; children: React.ReactNode }) {
  const pathname = usePathname();
  const [collapsed, setCollapsedState] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [switcherOpen, setSwitcherOpen] = useState(false);
  const switcherReturn = useRef<HTMLElement | null>(null);
  const menuButton = useRef<HTMLButtonElement>(null);
  const showSwitcher = useCallback(() => {
    const el = document.activeElement as HTMLElement | null;
    switcherReturn.current = el && el !== document.body && !el.closest(".tc-sheet") ? el : null;
    setSwitcherOpen(true);
  }, []);

  useEffect(() => {
    try {
      setCollapsedState(window.localStorage.getItem(COLLAPSE_KEY) === "true");
    } catch {
      /* storage blocked: stay expanded */
    }
  }, []);

  const setCollapsed = useCallback((value: boolean) => {
    setCollapsedState(value);
    try {
      window.localStorage.setItem(COLLAPSE_KEY, String(value));
    } catch {
      /* not persisted */
    }
  }, []);

  const openToolSwitcher = useCallback(() => {
    setMenuOpen(false);
    showSwitcher();
  }, [showSwitcher]);

  // Ctrl+K or Cmd+K opens the tool switcher from anywhere
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        if (document.querySelector(".tc-dialog")) setSwitcherOpen(false);
        else showSwitcher();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [showSwitcher]);

  const tool = toolForPath(pathname);

  // the display window shows the screen and nothing else
  if (pathname === "/screen-display/play") return <>{children}</>;

  return (
    <ShellContext.Provider value={{ collapsed, setCollapsed, openToolSwitcher }}>
      <div className="tc-app" data-collapsed={collapsed}>
        <aside className="tc-sidebar" data-guide="nav">
          <Brand />
          <SidebarNav pathname={pathname} />
          <div className="tc-sidebar-foot">
            <button
              type="button"
              className="tc-nav-link"
              style={{ width: "100%", border: 0, background: "none", font: "inherit", cursor: "pointer" }}
              aria-pressed={collapsed}
              onClick={() => setCollapsed(!collapsed)}
              title={collapsed ? "Expand the sidebar" : "Collapse the sidebar"}
            >
              <PanelLeft aria-hidden="true" />
              <span className="tc-nav-text">Collapse</span>
            </button>
          </div>
        </aside>

        <div className="tc-main">
          <header className="tc-topbar">
            <div className="tc-topbar-left">
              <button
                type="button"
                ref={menuButton}
                className="tc-btn tc-menu-btn"
                data-variant="icon"
                data-guide="nav"
                aria-label="Open the menu"
                aria-expanded={menuOpen}
                onClick={() => setMenuOpen(true)}
              >
                <Menu aria-hidden="true" />
              </button>
              <nav className="tc-crumbs" aria-label="Breadcrumb">
                {tool ? (
                  <>
                    <Link href="/">Tools</Link>
                    <span aria-hidden="true">/</span>
                    <span aria-current="page">{tool.label}</span>
                  </>
                ) : (
                  <span aria-current="page">Tools</span>
                )}
              </nav>
            </div>

            <button type="button" className="tc-search" data-guide="search" onClick={showSwitcher} aria-label="Find a tool">
              <Search aria-hidden="true" />
              <span>Find a tool</span>
              <kbd>Ctrl K</kbd>
            </button>

            <div className="tc-topbar-right">
              <div className="tc-switcher">
                <Guide key={pathname} pathname={pathname} />
                <ThemeSwitch />
                <BuildSwitcher build={build} />
              </div>
            </div>
          </header>

          <main className="tc-canvas" id="main">
            {children}
          </main>
        </div>
      </div>

      {/* phone and tablet: the sidebar opens as a full-screen sheet */}
      <Dialog.Root open={menuOpen} onOpenChange={setMenuOpen}>
        <Dialog.Portal>
          <Dialog.Content
            className="tc-sheet"
            data-side="left"
            aria-describedby={undefined}
            onCloseAutoFocus={(e) => {
              // back to the menu button, unless the tool switcher took over from the menu
              if (menuButton.current && !document.querySelector(".tc-dialog")) {
                e.preventDefault();
                menuButton.current.focus();
              }
            }}
          >
            <Dialog.Title className="tc-sr">Menu</Dialog.Title>
            <div className="tc-sidebar" style={{ borderRight: 0 }}>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                <Brand />
                <Dialog.Close className="tc-btn" data-variant="icon" aria-label="Close the menu">
                  <X aria-hidden="true" />
                </Dialog.Close>
              </div>
              <div style={{ padding: "10px 10px 0" }}>
                <button type="button" className="tc-btn" style={{ width: "100%", justifyContent: "flex-start" }} onClick={openToolSwitcher}>
                  <Search aria-hidden="true" />
                  Find a tool
                </button>
              </div>
              <SidebarNav pathname={pathname} onNavigate={() => setMenuOpen(false)} />
              <div className="tc-sidebar-foot" style={{ display: "flex", alignItems: "center", gap: 4 }}>
                <ThemeSwitch />
                <BuildSwitcher build={build} />
              </div>
            </div>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>

      <CommandMenu open={switcherOpen} onOpenChange={setSwitcherOpen} returnTo={switcherReturn} />
    </ShellContext.Provider>
  );
}
