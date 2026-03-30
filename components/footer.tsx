import Image from "next/image";
import Link from "next/link";
import { Mail, Phone } from "lucide-react";

const footerLinks = [
  { href: "/", label: "Browse Cities" },
  { href: "/dashboard", label: "Brochure Dashboard" },
];

export default function Footer() {
  return (
    <footer className="border-t border-[#e5ecc8] bg-[linear-gradient(180deg,#fffef8_0%,#f8fce9_100%)]">
      <div className="mx-auto grid max-w-[1380px] gap-10 px-4 py-12 sm:px-6 lg:grid-cols-[1.2fr_0.8fr] lg:px-8">
        <div className="space-y-4">
          <div className="flex items-center gap-3">
            <Image src="/assets/logo.png" alt="HomeKonnect" width={42} height={42} />
            <div>
              <div className="text-xs uppercase tracking-[0.22em] text-[#6e7f36]">
                HomeKonnect
              </div>
              <div className="text-lg font-semibold text-slate-900">
                Internal brochure workspace
              </div>
            </div>
          </div>
          <p className="max-w-2xl text-sm leading-6 text-slate-600">
            A cleaner internal workspace for mapping brochures to city, builder, and property
            hierarchies while keeping the look and feel aligned with the Revamp brand assets.
          </p>
        </div>

        <div className="grid gap-8 sm:grid-cols-2">
          <div>
            <h3 className="text-sm font-semibold uppercase tracking-[0.18em] text-slate-500">
              Quick Links
            </h3>
            <div className="mt-4 space-y-3">
              {footerLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className="block text-sm text-slate-700 transition hover:text-slate-950"
                >
                  {link.label}
                </Link>
              ))}
            </div>
          </div>

          <div>
            <h3 className="text-sm font-semibold uppercase tracking-[0.18em] text-slate-500">
              Contact
            </h3>
            <div className="mt-4 space-y-3 text-sm text-slate-700">
              <a href="mailto:info@homekonnect.com" className="flex items-center gap-2">
                <Mail className="h-4 w-4 text-[#7c9a2a]" />
                info@homekonnect.com
              </a>
              <a href="tel:+919940366555" className="flex items-center gap-2">
                <Phone className="h-4 w-4 text-[#7c9a2a]" />
                +91 99403 66555
              </a>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
