import Link from "next/link";
import Brand from "@/components/UI/Brand";

const links = [
  { label: "Features", href: "/#features" },
  { label: "How it works", href: "/#how-it-works" },
  { label: "Sample report", href: "/#AnalysisPreview" },
  { label: "FAQ", href: "/#faq" },
  { label: "Dashboard", href: "/dashboard" },
];

export default function Footer() {
  return (
    <footer className="border-t border-white/6 py-12 print:hidden">
      <div className="mx-auto flex max-w-6xl flex-col gap-8 px-6 md:flex-row md:justify-between">
        <div><Brand /><p className="mt-4 max-w-sm text-sm text-white/50">AI-powered resume feedback. Free to use.</p></div>
        <nav aria-label="Footer" className="flex flex-wrap items-center gap-6">
          {links.map((link) => <Link key={link.href} href={link.href} className="text-sm text-white/60 hover:text-white">{link.label}</Link>)}
        </nav>
      </div>
    </footer>
  );
}
