import { Link } from "@tanstack/react-router";
import logoAsset from "@/assets/involeap-logo.png.asset.json";

const navItems = [
  { to: "/", label: "Home" },
  { to: "/submit/event", label: "Submit an event" },
  { to: "/submit/opportunity", label: "Submit an opportunity" },
  { to: "/submit/club", label: "Submit a club" },
  { to: "/admin", label: "Submissions" },
] as const;

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background/95 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-[2px] py-4">
        
        <a href="https://involeap.org" className="flex items-center gap-2 pl-0">
          <img 
            src={logoAsset.url} 
            alt="Involeap Logo" 
            className="h-10 w-auto object-contain" 
          />
        </a>

        <nav className="-mx-1 flex max-w-full items-center gap-1 overflow-x-auto">
          {navItems.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              activeProps={{ className: "bg-accent text-accent-foreground" }}
              className="shrink-0 rounded-md px-3 py-2 text-sm font-semibold text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
            >
              {item.label}
            </Link>
          ))}
        </nav>
      </div>
    </header>
  );
}
