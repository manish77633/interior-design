"use client";

import {
  ChevronRight,
  Menu,
  MessageCircle,
  Search as SearchIcon,
  X,
} from "lucide-react";
import Link from "next/link";
import { useEffect, useId, useRef, useState, type FormEvent } from "react";
import { content } from "@/lib/content";
import { buttonClass } from "./ui";

const { brand, navigation } = content;
type Service = { id: string; name: string; description: string };

function Search({ services }: { services: Service[] }) {
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const field = useRef<HTMLInputElement>(null);
  const resultsId = useId();
  const term = query.trim().toLowerCase();
  const results = term
    ? services.filter(({ name, description }) =>
        term
          .split(/\s+/)
          .every((word) =>
            `${name} ${description} PVC`.toLowerCase().includes(word),
          ),
      )
    : services;

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setOpen(true);
    field.current?.focus();
  }

  return (
    <form
      role="search"
      onSubmit={submit}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false);
      }}
      onKeyDown={(event) => {
        if (event.key !== "Escape" || !open) return;
        event.preventDefault();
        field.current?.focus();
        setOpen(false);
      }}
      className="relative col-span-full row-start-2 min-w-0 lg:col-span-1 lg:col-start-2 lg:row-start-1"
    >
      <label htmlFor={`${resultsId}-query`} className="sr-only">
        {navigation.search}
      </label>
      <div className="flex min-h-11 items-center rounded-card border border-line bg-panel focus-within:border-action">
        <input
          ref={field}
          id={`${resultsId}-query`}
          type="search"
          value={query}
          onFocus={() => setOpen(true)}
          onClick={() => setOpen(true)}
          onChange={(event) => {
            setQuery(event.target.value);
            setOpen(true);
          }}
          placeholder={navigation.search}
          className="min-w-0 flex-1 bg-transparent px-3 text-sm outline-none focus-visible:outline-none"
        />
        <button
          type="submit"
          aria-label="Search"
          className="grid min-h-11 w-11 place-items-center text-lg text-muted"
        >
          <SearchIcon size={17} aria-hidden />
        </button>
      </div>
      {open && (
        <div
          id={resultsId}
          aria-label="Search results"
          className="absolute inset-x-0 top-full z-30 mt-1 max-h-64 overflow-auto rounded-card border border-line bg-white p-1.5 shadow-lg"
        >
          {results.length ? (
            results.map(({ id, name }) => (
              <Link
                key={id}
                href={`/designs?category=${id}`}
                onClick={() => setOpen(false)}
                className="block rounded-sm px-3 py-2.5 text-sm hover:bg-soft"
              >
                {name}
              </Link>
            ))
          ) : (
            <p role="status" className="px-3 py-2.5 text-sm text-muted">
              No matching services.
            </p>
          )}
        </div>
      )}
    </form>
  );
}

export function WhatsAppLink({
  href,
  floating = false,
}: {
  href: string | null;
  floating?: boolean;
}) {
  const className = floating
    ? "fixed bottom-4 right-3 z-30 inline-flex min-h-11 items-center rounded-full bg-[#165c40] px-4 text-sm font-bold text-white shadow-lg md:bottom-6 md:right-6"
    : "inline-flex min-h-11 items-center text-sm font-bold text-[#165c40]";
  if (href) {
    return (
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        className={className}
      >
        <MessageCircle size={17} className="mr-1.5 shrink-0" aria-hidden />
        {navigation.whatsapp}
        <span className="sr-only"> (opens in a new tab)</span>
      </a>
    );
  }
  return (
    <Link
      href="/contact"
      className={className}
      aria-label="WhatsApp number pending. View contact options."
      title="WhatsApp number pending"
    >
      <MessageCircle size={17} className="mr-1.5 shrink-0" aria-hidden />
      {navigation.whatsapp}
    </Link>
  );
}

export function SiteHeader({
  whatsappUrl,
  services = navigation.services,
}: {
  whatsappUrl: string | null;
  services?: Service[];
}) {
  const drawer = useRef<HTMLDialogElement>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const drawerId = useId();

  function openDrawer() {
    drawer.current?.showModal();
    setDrawerOpen(true);
  }

  useEffect(() => {
    const desktop = window.matchMedia("(min-width: 64rem)");
    const closeOnDesktop = () => {
      if (desktop.matches) drawer.current?.close();
    };
    desktop.addEventListener("change", closeOnDesktop);
    return () => desktop.removeEventListener("change", closeOnDesktop);
  }, []);

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-white lg:-top-9">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:z-50 focus:bg-white focus:p-3"
      >
        Skip to content
      </a>
      <div className="hidden h-9 bg-soft lg:block">
        <div className="site-container flex h-full items-center justify-between gap-5 text-xs">
          <nav aria-label="Project types" className="flex items-center gap-5">
            <Link href="/designs" className="font-extrabold text-action">
              PVC Work
            </Link>
            <Link href="/work">Home Interiors</Link>
            <Link href="/contact">Bulk Orders</Link>
          </nav>
          <nav
            aria-label="Help and contact"
            className="flex items-center gap-5"
          >
            <Link href="/contact">Partner Enquiries</Link>
            <Link href="/#faq">Help</Link>
            <Link href="/contact">Contact</Link>
          </nav>
        </div>
      </div>
      <div className="site-container grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-2 gap-y-1.5 py-2 lg:grid-cols-[auto_minmax(0,1fr)_auto] lg:gap-x-8 lg:py-3">
        <div className="col-start-1 row-start-1 flex min-w-0 items-center gap-1.5 lg:gap-0">
          <button
            type="button"
            onClick={openDrawer}
            aria-controls={drawerId}
            aria-expanded={drawerOpen}
            aria-label="Open menu"
            className="grid min-h-11 w-9 shrink-0 place-items-center text-xl lg:hidden"
          >
            <Menu size={21} aria-hidden />
          </button>
          <Link href="/" className="min-w-0 leading-tight">
            <span className="block text-lg font-extrabold tracking-tight lg:text-2xl">
              Forma <span className="text-action">PVC</span>
            </span>
            <span className="block text-[9px] font-bold uppercase tracking-[0.23em]">
              Interior Studio
            </span>
            <span className="sr-only"> Home</span>
          </Link>
        </div>
        <Search services={services} />
        <div className="col-start-2 row-start-1 flex shrink-0 items-center gap-2 lg:col-start-3 lg:gap-5">
          <Link href="/work" className="hidden text-sm font-bold lg:inline">
            {navigation.work}
          </Link>
          <div className="hidden sm:block">
            <WhatsAppLink href={whatsappUrl} />
          </div>
          <Link href="/quote" className={buttonClass()}>
            {navigation.quote}
          </Link>
        </div>
      </div>
      <nav
        aria-label="PVC services"
        className="site-container flex items-center gap-5 overflow-x-auto scroll-px-3 whitespace-nowrap [scrollbar-width:none] lg:justify-between lg:gap-3"
      >
        {services.map(({ id, name }, index) => (
          <Link
            key={id}
            href={`/designs?category=${id}`}
            className={`flex min-h-11 shrink-0 items-center border-b-2 border-transparent text-xs font-bold hover:border-accent lg:text-[13px] ${index === services.length - 1 ? "text-action" : ""}`}
          >
            {name}
          </Link>
        ))}
      </nav>
      <dialog
        id={drawerId}
        ref={drawer}
        onClose={() => setDrawerOpen(false)}
        onClick={(event) => {
          if (event.currentTarget === event.target) drawer.current?.close();
        }}
        aria-label="Mobile menu"
        className="site-drawer fixed inset-y-0 left-0 m-0 h-dvh max-h-none w-[min(21rem,88vw)] max-w-none overflow-y-auto bg-white text-foreground shadow-xl backdrop:bg-navy/55"
      >
        <div className="min-h-full p-4">
          <div className="mb-3 flex items-center justify-between border-b border-line pb-2">
            <p className="font-extrabold">{brand}</p>
            <button
              type="button"
              onClick={() => drawer.current?.close()}
              aria-label="Close menu"
              className="grid size-11 place-items-center rounded-full bg-panel text-2xl"
            >
              <X size={21} aria-hidden />
            </button>
          </div>
          <nav
            aria-label="Mobile services"
            className="grid divide-y divide-line"
          >
            {services.map(({ id, name }) => (
              <Link
                key={id}
                href={`/designs?category=${id}`}
                onClick={() => drawer.current?.close()}
                className="flex min-h-11 items-center justify-between px-2 py-2 text-sm font-bold"
              >
                {name}
                <ChevronRight size={16} aria-hidden />
              </Link>
            ))}
          </nav>
          <div className="mt-4 grid gap-1 border-t border-line pt-2">
            <Link
              href="/work"
              className="flex min-h-11 items-center text-sm font-bold"
              onClick={() => drawer.current?.close()}
            >
              {navigation.work}
            </Link>
            <Link
              href="/contact"
              className="flex min-h-11 items-center text-sm font-bold"
              onClick={() => drawer.current?.close()}
            >
              Contact
            </Link>
            <div onClick={() => drawer.current?.close()}>
              <WhatsAppLink href={whatsappUrl} />
            </div>
          </div>
        </div>
      </dialog>
    </header>
  );
}
