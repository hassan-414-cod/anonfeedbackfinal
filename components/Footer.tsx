import Logo from "./Logo";

/** Kept minimal while only the account and upload modules are live (see lib/features.ts). */
export default function Footer() {
  return (
    <footer className="border-t border-line mt-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-sm">
        <Logo />
        <p className="text-fog">Share projects from any field and get honest feedback from real people.</p>
      </div>
    </footer>
  );
}
