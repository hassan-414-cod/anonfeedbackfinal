import Link from "next/link";
import Logo from "./Logo";
import { FOOTER_COLUMNS } from "./nav-links";

export default function Footer() {
  return (
    <footer className="border-t border-line mt-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 grid gap-8 grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 text-sm">
        <div className="col-span-full lg:col-span-2">
          <Logo />
          <p className="text-fog mt-3 max-w-sm">
            Share projects from any field, get honest feedback from real people, connect and sell. With your name, or without it.
          </p>
        </div>
        {FOOTER_COLUMNS.map((column) => (
          <nav key={column.title} aria-label={column.title}>
            <h2 className="label">{column.title}</h2>
            <ul className="space-y-2">
              {column.links.map((l) => (
                <li key={l.href}>
                  <Link href={l.href} className="hover:text-acid">{l.label}</Link>
                </li>
              ))}
            </ul>
          </nav>
        ))}
      </div>
      <div className="border-t border-line py-4 text-center mono text-[11px] text-fog">real people · real feedback · any field</div>
    </footer>
  );
}
