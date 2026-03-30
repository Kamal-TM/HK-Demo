"use client";

import Image from "next/image";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronDown, Phone, Search, Heart, X } from "lucide-react";
import logoImage from "@/components/homePage/assets/logo.png";

const NAV_LINKS = [
  { label: "Home", href: "/" },
  { label: "About", href: "/about" },
  { label: "Contact Us", href: "/contact" },
];

const RESOURCE_LINKS = [
  { label: "Home buyer's guide", href: "/guides/home-buyers" },
  { label: "FAQ", href: "/faq" },
  { label: "Pricing", href: "/pricing" },
  { label: "EMI Calculator", href: "/emi-calculator" },
  { label: "Vastu Tips", href: "/vastu-tips" },
  { label: "NRI Services", href: "/nri-services" },
  { label: "Terms of use", href: "/terms-of-use" },
  { label: "Sitemap", href: "/sitemap" },
  { label: "Privacy Policy", href: "/privacy-policy" },
];

export default function MobileNav({
  isOpen,
  onClose,
  openConsultationModal,
  handleScrollToSearch,
}: {
  isOpen: boolean;
  onClose: () => void;
  openConsultationModal: () => void;
  handleScrollToSearch: () => void;
}) {
  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ x: "100%" }}
          animate={{ x: 0 }}
          exit={{ x: "100%" }}
          transition={{ type: "tween", ease: "easeInOut", duration: 0.35 }}
          className="fixed top-0 right-0 h-full w-full max-w-sm bg-black/90 backdrop-blur-md z-[999] p-6 flex flex-col lg:hidden"
        >
          <div className="flex justify-between items-center mb-10">
            <Image src={logoImage} alt="Logo" width={170} height={37} />
            <button onClick={onClose} className="text-white p-2">
              <X size={28} />
            </button>
          </div>

          <nav className="flex flex-col gap-5 text-white text-xl font-medium overflow-y-auto">
            {NAV_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={onClose}
                className="hover:text-green-300 transition-colors py-2"
              >
                {link.label}
              </Link>
            ))}

            <details className="group">
              <summary className="flex justify-between items-center cursor-pointer list-none py-2">
                <span>Resources</span>
                <ChevronDown
                  size={20}
                  className="transition-transform duration-300 group-open:rotate-180"
                />
              </summary>

              <ul className="pl-4 mt-2 flex flex-col gap-4 text-lg font-normal text-gray-300">
                {RESOURCE_LINKS.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      onClick={onClose}
                      className="hover:text-green-300 transition-colors"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </details>
          </nav>

          <div className="mt-auto pt-8 flex flex-col gap-4">
            <motion.button
              onClick={() => {
                onClose();
                openConsultationModal();
              }}
              className="flex items-center justify-center gap-2 w-full bg-green-500 text-white px-4 py-3 rounded-full font-bold text-lg"
            >
              <Phone size={20} /> Call Us
            </motion.button>

            <div className="flex gap-4">
              <Link
                href="/favorites"
                onClick={onClose}
                className="flex items-center justify-center gap-2 w-full bg-gray-700/50 text-white px-4 py-3 rounded-full font-semibold"
              >
                <Heart size={20} /> Favorites
              </Link>

              <button
                onClick={() => {
                  onClose();
                  handleScrollToSearch();
                }}
                className="flex items-center justify-center gap-2 w-full bg-gray-700/50 text-white px-4 py-3 rounded-full font-semibold"
              >
                <Search size={20} /> Search
              </button>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
