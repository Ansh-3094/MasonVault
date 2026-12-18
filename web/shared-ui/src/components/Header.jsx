import { useState } from "react";

export function Header({ brand = "MasonVault", links = [] }) {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="relative z-20 border-b border-slate-200/80 bg-white">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-8 lg:px-12">
        <a
          href="#overview"
          className="flex items-center gap-3 rounded-sm text-navy focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy"
          aria-label={`${brand} home`}
        >
          <span
            className="grid h-9 w-9 place-items-center rounded-lg bg-navy text-sm font-bold text-white"
            aria-hidden="true"
          >
            MV
          </span>
          <span className="text-base font-semibold tracking-tight">
            {brand}
          </span>
        </a>
        <button
          type="button"
          className="grid h-10 w-10 place-items-center rounded-lg text-navy hover:bg-cream focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy md:hidden"
          aria-expanded={menuOpen}
          aria-controls="primary-navigation"
          aria-label={
            menuOpen ? "Close navigation menu" : "Open navigation menu"
          }
          onClick={() => setMenuOpen(!menuOpen)}
        >
          <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            className="h-6 w-6"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
          >
            {menuOpen ? (
              <path d="m6 6 12 12M18 6 6 18" strokeLinecap="round" />
            ) : (
              <path d="M4 7h16M4 12h16M4 17h16" strokeLinecap="round" />
            )}
          </svg>
        </button>
        <nav
          id="primary-navigation"
          aria-label="Main navigation"
          className={`${menuOpen ? "absolute inset-x-0 top-full border-b border-slate-200 bg-white px-6 py-3 shadow-soft sm:px-8" : "hidden"} md:static md:block md:border-0 md:bg-transparent md:p-0 md:shadow-none`}
        >
          <ul className="flex flex-col gap-1 md:flex-row md:items-center md:gap-8">
            {links.map(({ label, href }) => (
              <li key={label}>
                <a
                  className="block rounded-md px-3 py-2 text-sm font-medium text-slate-600 transition-colors hover:bg-cream hover:text-navy focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy md:px-0 md:py-1 md:hover:bg-transparent"
                  href={href}
                  onClick={() => setMenuOpen(false)}
                >
                  {label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </header>
  );
}
