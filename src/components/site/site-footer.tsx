import { Instagram, Linkedin, Mail, Facebook } from "lucide-react";

const quickLinks = [
  { label: "All Opportunities", href: "https://involeap.com/opportunities" },
  { label: "Resource Guides", href: "https://involeap.com/resources" },
  { label: "Blog", href: "https://involeap.com/blog" },
  { label: "Contact Us", href: "https://involeap.com/contact" },
  { label: "About Us", href: "https://involeap.com/about" },
];

const legalLinks = [
  { label: "Terms of Service", href: "https://involeap.com/terms" },
  { label: "Privacy Policy", href: "https://involeap.com/privacy" },
  { label: "Cookie Policy", href: "https://involeap.com/cookies" },
  { label: "Disclaimer", href: "https://involeap.com/disclaimer" },
];

const socials = [
  { label: "Instagram", href: "https://www.instagram.com/involeap", Icon: Instagram },
  { label: "LinkedIn", href: "https://www.linkedin.com/company/involeap", Icon: Linkedin },
  { label: "Facebook", href: "https://www.facebook.com/involeap", Icon: Facebook },
  { label: "Email", href: "mailto:contact@involeap.com", Icon: Mail },
];

export function SiteFooter() {
  return (
    <footer className="w-full bg-footer px-8 pt-16 pb-8 text-footer-foreground md:px-16">
      <div className="mx-auto mb-16 grid max-w-7xl grid-cols-1 gap-12 md:grid-cols-4">
        <div className="md:col-span-2">
          <div className="mb-4 font-display text-2xl font-bold tracking-tight">Involeap</div>
          <p className="mb-6 max-w-xs text-sm text-footer-muted">
            Empowering African youth through access to educational and professional opportunities
            across the continent and beyond.
          </p>
          <div className="flex space-x-4">
            {socials.map(({ label, href, Icon }) => (
              <a
                key={label}
                href={href}
                target="_blank"
                rel="noreferrer noopener"
                aria-label={label}
                className="text-footer-muted opacity-70 transition-opacity hover:text-footer-foreground hover:opacity-100"
              >
                <Icon className="h-6 w-6" />
              </a>
            ))}
          </div>
        </div>

        <nav aria-label="Quick links">
          <h3 className="mb-4 font-display font-bold">Quick Links</h3>
          <ul className="space-y-3 text-sm text-footer-muted">
            {quickLinks.map((link) => (
              <li key={link.label}>
                <a href={link.href} className="transition-colors hover:text-footer-foreground">
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <nav aria-label="Legal">
          <h3 className="mb-4 font-display font-bold">Legal</h3>
          <ul className="space-y-3 text-sm text-footer-muted">
            {legalLinks.map((link) => (
              <li key={link.label}>
                <a href={link.href} className="transition-colors hover:text-footer-foreground">
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </div>

      <div className="mx-auto flex max-w-7xl flex-col items-center justify-between border-t border-footer-foreground/10 pt-8 text-xs text-footer-muted md:flex-row">
        <p>© {new Date().getFullYear()} Involeap. All rights reserved.</p>
        <p>Submissions are reviewed before being published on involeap.com.</p>
      </div>
    </footer>
  );
}