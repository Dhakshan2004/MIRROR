import { Link } from "@tanstack/react-router";
import { Instagram, Twitter, Youtube, Linkedin, Mail, MapPin, Phone } from "lucide-react";

const QUICK_LINKS: { to: string; label: string }[] = [
  { to: "/", label: "Home" },
  { to: "/events", label: "Events" },
  { to: "/register", label: "Register" },
  { to: "/admin", label: "Admin" },
  { to: "/contact", label: "Contact" },
];

const SOCIALS = [
  { label: "Instagram", icon: Instagram },
  { label: "Twitter", icon: Twitter },
  { label: "YouTube", icon: Youtube },
  { label: "LinkedIn", icon: Linkedin },
];

export function Footer() {
  return (
    <footer className="no-print border-t border-border bg-surface">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
        <div className="grid gap-10 md:grid-cols-3">
          <div>
            <div className="flex items-center gap-2.5">
              <img
                src="/college-logo.png"
                alt="Erode Arts and Science College"
                className="h-9 w-9 object-contain"
              />
              <span className="text-lg font-extrabold tracking-tight">
                MIRROR <span className="text-gradient">2K27</span>
              </span>
            </div>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-muted-foreground">
              The flagship college symposium — a stage for innovation, creativity and
              unforgettable competition. Unleash your talent. Create your moment.
            </p>
            <div className="mt-5 flex gap-3">
              {SOCIALS.map(({ label, icon: Icon }) => (
                <a
                  key={label}
                  href="#"
                  aria-label={`${label} (link coming soon)`}
                  title={`${label} — coming soon`}
                  className="flex h-9 w-9 items-center justify-center rounded-lg border border-border text-muted-foreground transition-colors hover:border-primary hover:text-primary"
                >
                  <Icon className="h-4 w-4" />
                </a>
              ))}
            </div>
          </div>

          <div>
            <h3 className="text-sm font-semibold uppercase tracking-wider text-foreground">
              Quick Links
            </h3>
            <ul className="mt-4 space-y-2.5">
              {QUICK_LINKS.map((link) => (
                <li key={link.to}>
                  <Link
                    to={link.to as any}
                    className="text-sm text-muted-foreground transition-colors hover:text-primary"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold uppercase tracking-wider text-foreground">
              Contact
            </h3>
            <ul className="mt-4 space-y-3 text-sm text-muted-foreground">
              <li className="flex items-start gap-2.5">
                <Phone className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                <a href="tel:6382419254" className="transition-colors hover:text-primary">
                  MATHANRAM A — 6382419254
                </a>
              </li>
              <li className="flex items-start gap-2.5">
                <Phone className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                <a href="tel:9345381549" className="transition-colors hover:text-primary">
                  ABUBAKER SIDDIQ J — 9345381549
                </a>
              </li>
              <li className="flex items-start gap-2.5">
                <Mail className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                <a
                  href="mailto:mirror2k27@gmail.com"
                  className="transition-colors hover:text-primary"
                >
                  mirror2k27@gmail.com
                </a>
              </li>
              <li className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                <span>Erode Arts and Science College, Erode</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 border-t border-border pt-6 text-center text-xs text-muted-foreground">
          Copyright © 2027 MIRROR 2K27. All rights reserved.
        </div>
      </div>
    </footer>
  );
}
