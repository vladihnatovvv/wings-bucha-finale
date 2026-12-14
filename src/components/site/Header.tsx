import { Link, useLocation } from "@tanstack/react-router";
import { Phone, Menu, X } from "lucide-react";
import { useState, type ComponentPropsWithoutRef } from "react";
import { DEFAULT_SITE_SECTIONS } from "@/lib/admin-store";
import { useSiteContent } from "@/lib/site-content";
import { siteAsset } from "@/lib/assets";
import { hasValue } from "@/components/site/SocialLinks";

const logo = siteAsset("images/logo-wings.webp");

const nav = ["houses", "financing", "calculator", "location", "docs", "contact"] as const;

// The sections live on the home page only, so other pages have to navigate there.
function SectionLink({ id, ...props }: ComponentPropsWithoutRef<"a"> & { id: string }) {
  const onHome = useLocation({ select: (location) => location.pathname === "/" });
  return onHome ? <a {...props} href={`#${id}`} /> : <Link {...props} to="/" hash={id} />;
}

export function Header() {
  const { contacts, houses, documents, settings } = useSiteContent();
  const [open, setOpen] = useState(false);
  const labels = (settings.sections ?? DEFAULT_SITE_SECTIONS).header;
  // Anchors of empty sections and items without a name are not shown.
  const visibleNav = nav
    .filter(
      (id) =>
        hasValue(labels[id]) &&
        (id !== "houses" || houses.length > 0) &&
        (id !== "docs" || documents.length > 0),
    )
    .map((id) => ({ id, label: labels[id] }));

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background/85 backdrop-blur-md">
      <div className="container-x flex h-16 items-center justify-between md:h-20">
        <Link to="/" className="flex items-center gap-2.5">
          <img
            src={hasValue(settings.logoUrl) ? settings.logoUrl.trim() : logo}
            alt="Wings Bucha"
            className="h-9 w-9 md:h-10 md:w-10"
            width={40}
            height={40}
          />
          <div className="flex flex-col leading-none">
            <span className="text-sm font-bold tracking-tight md:text-base">WINGS BUCHA</span>
            <span className="text-[10px] uppercase tracking-[0.18em] text-muted-foreground md:text-xs">
              Крила Бучі
            </span>
          </div>
        </Link>

        <nav className="hidden items-center gap-7 whitespace-nowrap xl:flex">
          {visibleNav.map((n) => (
            <SectionLink
              key={n.id}
              id={n.id}
              className="text-sm font-medium text-foreground/80 transition-colors hover:text-primary"
            >
              {n.label}
            </SectionLink>
          ))}
        </nav>

        <div className="ml-auto mr-4 hidden items-center gap-3 whitespace-nowrap md:flex xl:m-0">
          {hasValue(contacts.phoneDisplay) &&
            (hasValue(contacts.phoneHref) ? (
              <a
                href={`tel:${contacts.phoneHref}`}
                className="flex items-center gap-2 text-sm font-semibold text-foreground hover:text-primary"
              >
                <Phone className="h-4 w-4" /> {contacts.phoneDisplay}
              </a>
            ) : (
              <span className="flex items-center gap-2 text-sm font-semibold text-foreground">
                <Phone className="h-4 w-4" /> {contacts.phoneDisplay}
              </span>
            ))}
          <SectionLink
            id="contact"
            className="rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground shadow-soft transition-transform hover:scale-[1.02]"
          >
            Записатись на огляд
          </SectionLink>
        </div>

        <button onClick={() => setOpen(!open)} className="xl:hidden" aria-label="Меню">
          {open ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </div>

      {open && (
        <div className="border-t border-border bg-background xl:hidden">
          <div className="container-x flex flex-col gap-1 py-4">
            {visibleNav.map((n) => (
              <SectionLink
                key={n.id}
                id={n.id}
                onClick={() => setOpen(false)}
                className="rounded-md px-3 py-2.5 text-sm font-medium hover:bg-secondary"
              >
                {n.label}
              </SectionLink>
            ))}
            <SectionLink
              id="contact"
              onClick={() => setOpen(false)}
              className="mt-2 rounded-full bg-primary px-5 py-3 text-center text-sm font-semibold text-primary-foreground"
            >
              Записатись на огляд
            </SectionLink>
          </div>
        </div>
      )}
    </header>
  );
}
