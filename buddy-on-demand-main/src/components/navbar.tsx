import { useState } from "react";
import { Link, useRouterState } from "@tanstack/react-router";
import { Menu, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const NAV_LINKS: { to: string; label: string }[] = [
  { to: "/", label: "Home" },
  { to: "/events", label: "Events" },
  { to: "/admin", label: "Admin" },
  { to: "/contact", label: "Contact" },
];

function isActive(pathname: string, to: string) {
  if (to === "/") return pathname === "/";
  return pathname === to || pathname.startsWith(to + "/");
}

export function Navbar() {
  const [open, setOpen] = useState(false);
  const pathname = useRouterState({ select: (s) => s.location.pathname });

  return (
    <header className="no-print sticky top-0 z-50 border-b border-border glass">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6">
        <Link to="/" className="flex items-center gap-2.5" onClick={() => setOpen(false)}>
          <img
            src="/college-logo.png"
            alt="Erode Arts and Science College"
            className="h-9 w-9 object-contain"
          />
          <span className="text-lg font-extrabold tracking-tight">
            MIRROR <span className="text-gradient">2K27</span>
          </span>
        </Link>

        <nav className="hidden items-center gap-7 md:flex" aria-label="Main navigation">
          {NAV_LINKS.map((link) => (
            <Link
              key={link.to}
              to={link.to as any}
              className={cn(
                "nav-link relative text-sm font-medium transition-colors hover:text-foreground",
                isActive(pathname, link.to) ? "text-foreground" : "text-muted-foreground",
              )}
            >
              {link.label}
              <span
                aria-hidden
                className={cn(
                  "nav-indicator absolute -bottom-[22px] left-0 right-0 h-0.5 origin-left scale-x-0 rounded-full bg-primary transition-transform duration-300",
                  isActive(pathname, link.to) ? "scale-x-100" : "scale-x-0",
                )}
              />
            </Link>
          ))}
          <a
            href="/Mirror-2027_Event-Rules.pdf"
            target="_blank"
            rel="noopener noreferrer"
            className="nav-link relative text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
          >
            Rules
          </a>
          <Button asChild className="ml-2 rounded-full px-6 font-semibold">
            <Link to={"/register" as any}>Register</Link>
          </Button>
        </nav>

        <button
          type="button"
          className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-border text-foreground md:hidden"
          aria-label={open ? "Close menu" : "Open menu"}
          aria-expanded={open}
          onClick={() => setOpen((v) => !v)}
        >
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {open && (
        <nav className="border-t border-border glass md:hidden" aria-label="Mobile navigation">
          <div className="mx-auto flex max-w-7xl flex-col gap-1 px-4 py-4">
            {NAV_LINKS.map((link) => (
              <Link
                key={link.to}
                to={link.to as any}
                onClick={() => setOpen(false)}
                className={cn(
                  "nav-mobile-link rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
                  isActive(pathname, link.to)
                    ? "bg-primary/10 text-primary"
                    : "text-muted-foreground hover:bg-muted hover:text-foreground",
                )}
              >
                {link.label}
              </Link>
            ))}
            <a
              href="/Mirror-2027_Event-Rules.pdf"
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => setOpen(false)}
              className="nav-mobile-link rounded-lg px-3 py-2.5 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
            >
              Rules
            </a>
            <Button asChild className="mt-2 rounded-full font-semibold">
              <Link to={"/register" as any} onClick={() => setOpen(false)}>
                Register
              </Link>
            </Button>
          </div>
        </nav>
      )}
    </header>
  );
}
