export function Footer({ brand = "MasonVault", links = [] }) {
  return (
    <footer className="border-t border-slate-200 bg-white">
      <div className="mx-auto flex max-w-7xl flex-col gap-5 px-6 py-7 text-sm sm:px-8 md:flex-row md:items-center md:justify-between lg:px-12">
        <p className="font-medium text-navy">{brand}</p>
        {links.length > 0 && (
          <nav aria-label="Footer navigation">
            <ul className="flex flex-wrap gap-x-6 gap-y-2">
              {links.map(({ label, href }) => (
                <li key={label}>
                  <a
                    className="text-slate-600 hover:text-navy focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy"
                    href={href}
                  >
                    {label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        )}
        <p className="text-slate-500">
          © {new Date().getFullYear()} {brand}
        </p>
      </div>
    </footer>
  );
}
