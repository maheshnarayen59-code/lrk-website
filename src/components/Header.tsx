"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowRight, Clock, MapPin, Menu, Phone, Search, X } from "lucide-react";
import { Logo } from "@/components/Logo";
import { SearchDialog } from "@/components/SearchDialog";
import { WhatsAppButton } from "@/components/WhatsAppButton";
import { InstagramIcon, WhatsAppIcon } from "@/components/icons";
import { mainNav, site } from "@/data/site";
import { cn } from "@/lib/utils";
import { generalWhatsAppLink, telLink } from "@/lib/whatsapp";

function isNavActive(pathname: string, href: string): boolean {
  if (href === "/") return pathname === "/";
  if (pathname.startsWith(href)) return true;
  if (href === "/catalogue/" && (pathname.startsWith("/products/") || pathname.startsWith("/categories/"))) {
    return true;
  }
  return false;
}

const FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]), textarea, select, [tabindex]:not([tabindex="-1"])';

export function Header() {
  const pathname = usePathname() ?? "/";
  const [scrolled, setScrolled] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const drawerRef = useRef<HTMLDivElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);

  // Elevation on scroll
  useEffect(() => {
    function onScroll() {
      setScrolled(window.scrollY > 8);
    }
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Cmd/Ctrl+K opens catalogue search
  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setSearchOpen(true);
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  // Mobile drawer: lock scroll, focus management, Escape + Tab trap
  useEffect(() => {
    if (!menuOpen) return;
    const previousActive = document.activeElement as HTMLElement | null;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const timer = window.setTimeout(() => closeButtonRef.current?.focus(), 40);

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        event.preventDefault();
        setMenuOpen(false);
        return;
      }
      if (event.key === "Tab" && drawerRef.current) {
        const nodes = Array.from(drawerRef.current.querySelectorAll<HTMLElement>(FOCUSABLE)).filter(
          (el) => el.offsetParent !== null,
        );
        if (nodes.length === 0) return;
        const first = nodes[0];
        const last = nodes[nodes.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    }

    document.addEventListener("keydown", onKeyDown);
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = previousOverflow;
      previousActive?.focus?.();
    };
  }, [menuOpen]);

  const primaryPhone = site.phones[0];

  return (
    <>
      <header
        className={cn(
          "sticky top-0 z-50 border-b transition-[background-color,border-color,box-shadow] duration-300",
          scrolled
            ? "border-line/90 bg-ivory-100/92 shadow-[0_18px_40px_-30px_rgba(7,31,25,0.5)] backdrop-blur-xl"
            : "border-line/60 bg-ivory-100/84 backdrop-blur-xl",
        )}
      >
        <div className="container-lrk flex h-[4.5rem] items-center justify-between gap-3 lg:h-20">
          <Logo />

          <nav aria-label="Primary" className="hidden items-center gap-0.5 lg:flex">
            {mainNav.map((item) => {
              const active = isNavActive(pathname, item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "relative rounded-full px-4 py-2.5 font-display text-[0.84rem] font-bold tracking-[-0.005em] transition-colors duration-200",
                    active
                      ? "bg-sage-100 text-forest-900"
                      : "text-ink-600 hover:bg-ivory-200/80 hover:text-forest-900",
                  )}
                >
                  {item.label}
                  {active && (
                    <span
                      aria-hidden="true"
                      className="absolute bottom-1 left-1/2 h-1 w-1 -translate-x-1/2 rounded-full bg-gold-500"
                    />
                  )}
                </Link>
              );
            })}
          </nav>

          <div className="flex items-center gap-1.5 sm:gap-2">
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              aria-label="Search the product catalogue"
              aria-haspopup="dialog"
              aria-keyshortcuts="Control+K Meta+K"
              className="inline-flex h-11 min-w-11 items-center justify-center gap-2 rounded-full border border-line bg-ivory-50 px-3 text-ink-700 transition-colors duration-200 hover:border-gold-400 hover:text-forest-900 xl:px-4"
            >
              <Search className="h-4 w-4" aria-hidden="true" />
              <span className="hidden font-display text-[0.8rem] font-bold xl:inline">Search</span>
              <kbd className="ml-1 hidden rounded-md border border-line bg-ivory-100 px-1.5 py-0.5 font-sans text-[0.62rem] font-semibold text-ink-500 2xl:inline">
                Ctrl K
              </kbd>
            </button>

            <WhatsAppButton
              href={generalWhatsAppLink()}
              size="sm"
              variant="primary"
              className="hidden md:inline-flex"
            >
              Enquire on WhatsApp
            </WhatsAppButton>

            <button
              type="button"
              onClick={() => setMenuOpen(true)}
              aria-label="Open site menu"
              aria-expanded={menuOpen}
              aria-controls="mobile-menu"
              className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-line bg-ivory-50 text-forest-900 transition-colors hover:border-gold-400 lg:hidden"
            >
              <Menu className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>
        </div>
      </header>

      <SearchDialog open={searchOpen} onClose={() => setSearchOpen(false)} />

      {menuOpen && (
        <div className="fixed inset-0 z-[90] lg:hidden">
          <button
            type="button"
            aria-label="Close site menu"
            tabIndex={-1}
            onClick={() => setMenuOpen(false)}
            className="absolute inset-0 cursor-default bg-forest-950/75 backdrop-blur-[6px] animate-fade-in"
          />
          <div
            ref={drawerRef}
            id="mobile-menu"
            role="dialog"
            aria-modal="true"
            aria-label="Site menu"
            className="absolute right-0 top-0 flex h-[100dvh] w-[min(23.5rem,92vw)] flex-col overflow-y-auto border-l border-gold-400/20 bg-ivory-100 shadow-[-30px_0_80px_-20px_rgba(0,0,0,0.5)] animate-drawer"
          >
            <div className="flex items-center justify-between border-b border-line px-5 py-4">
              <Logo />
              <button
                ref={closeButtonRef}
                type="button"
                onClick={() => setMenuOpen(false)}
                aria-label="Close site menu"
                className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-line bg-ivory-50 text-forest-900 transition-colors hover:border-gold-400"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            <nav aria-label="Mobile" className="px-5 py-5">
              <p className="eyebrow eyebrow-plain text-[0.62rem]">Menu</p>
              <ul className="mt-4 space-y-1">
                {mainNav.map((item, index) => {
                  const active = isNavActive(pathname, item.href);
                  return (
                    <li key={item.href}>
                      <Link
                        href={item.href}
                        onClick={() => setMenuOpen(false)}
                        aria-current={active ? "page" : undefined}
                        className={cn(
                          "flex items-center justify-between rounded-2xl px-4 py-3.5 font-display text-[1.05rem] font-bold tracking-[-0.015em] transition-colors",
                          active
                            ? "bg-emerald-800 text-ivory-50"
                            : "text-forest-900 hover:bg-ivory-200",
                        )}
                      >
                        <span className="flex items-baseline gap-3">
                          <span
                            className={cn(
                              "font-sans text-[0.66rem] font-semibold tracking-[0.14em]",
                              active ? "text-gold-300" : "text-gold-600",
                            )}
                          >
                            0{index + 1}
                          </span>
                          {item.label}
                        </span>
                        <ArrowRight
                          className={cn("h-4 w-4", active ? "text-gold-300" : "text-ink-400")}
                          aria-hidden="true"
                        />
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </nav>

            <div className="space-y-2.5 px-5">
              <Link
                href="/catalogue/"
                onClick={() => setMenuOpen(false)}
                className="btn btn-gold w-full"
              >
                Browse Product Catalogue
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <WhatsAppButton href={generalWhatsAppLink()} variant="whatsapp" className="w-full">
                Enquire on WhatsApp
              </WhatsAppButton>
            </div>

            <div className="mt-6 border-t border-line px-5 py-6">
              <div className="space-y-3 text-[0.84rem] leading-relaxed text-ink-600">
                <a
                  href={telLink(primaryPhone.tel)}
                  className="flex items-start gap-3 font-medium text-forest-900"
                >
                  <Phone className="mt-0.5 h-4 w-4 shrink-0 text-gold-600" aria-hidden="true" />
                  {primaryPhone.label}
                </a>
                <p className="flex items-start gap-3">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-gold-600" aria-hidden="true" />
                  <span>
                    {site.address.line1}, {site.address.line2}, {site.address.locality},{" "}
                    {site.address.city} {site.address.postalCode}
                  </span>
                </p>
                <p className="flex items-start gap-3">
                  <Clock className="mt-0.5 h-4 w-4 shrink-0 text-gold-600" aria-hidden="true" />
                  <span>
                    {site.hours.display} · {site.hours.note}
                  </span>
                </p>
              </div>
              <div className="mt-5 flex items-center gap-2">
                <a
                  href={site.instagram.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`LRK on Instagram (${site.instagram.handle})`}
                  className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-line bg-ivory-50 text-forest-900 transition-colors hover:border-gold-400"
                >
                  <InstagramIcon className="h-[1.15rem] w-[1.15rem]" />
                </a>
                <a
                  href={generalWhatsAppLink()}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Message LRK on WhatsApp"
                  className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-line bg-ivory-50 text-forest-900 transition-colors hover:border-gold-400"
                >
                  <WhatsAppIcon className="h-[1.15rem] w-[1.15rem]" />
                </a>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
