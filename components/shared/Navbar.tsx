"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef, useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import {
  ChevronDown,
  Phone,
  Search,
  Heart,
  User,
  Menu,
} from "lucide-react";
import logoImage from "@/components/homePage/assets/logo.png";
import { useUI } from "../../app/context/UIContext";
import { useFavorites } from "../../app/context/FavoritesContext";
import MobileNav from "./MobileNav";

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

export default function Navbar({ variant = "dark" }: { variant?: "dark" | "transparent" }) {

  const { openLoginModal, openConsultationModal } = useUI();
  const { favorites } = useFavorites();
  const pathname = usePathname();

  const [favCount, setFavCount] = useState(0);
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  useEffect(() => {
    setFavCount(favorites.length);
  }, [favorites]);

  // Prevent body scroll when mobile menu is open
  useEffect(() => {
    document.body.style.overflow = isMenuOpen ? "hidden" : "auto";
    return () => {
      document.body.style.overflow = "auto";
    };
  }, [isMenuOpen]);

  const detailsRef = useRef<HTMLDetailsElement>(null);

  const onCloseResources = () => {
    if (detailsRef.current) {
      detailsRef.current.open = false;
    }
  };

  // Scroll to SearchHeader (Search page)
  const handleScrollToSearch = () => {
    const el = document.getElementById("searchHeader");
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "center" });
    }
  };

  return (
    <>
      {/* ✅ Mobile Slide Menu */}
      <MobileNav
        isOpen={isMenuOpen}
        onClose={() => setIsMenuOpen(false)}
        openConsultationModal={openConsultationModal}
        handleScrollToSearch={handleScrollToSearch}
      />

      <header
  className={`text-white sticky top-0 z-50 shadow-md ${
    variant === "transparent" ? "bg-transparent absolute w-full" : "bg-black"
  }`}
>
        <nav className="container mx-auto max-w-7xl px-4">
          <div className="flex items-center justify-between h-16">
            {/* Logo */}
            <div className="flex-shrink-0">
              <Link href="/" className="flex items-center gap-2">
                <Image
                  src={logoImage}
                  alt="Home Konnect Logo"
                  width={170}
                  height={37}
                  priority
                />
              </Link>
            </div>

            {/* Desktop Menu */}
            <div className="hidden md:flex items-center gap-8 font-medium">
              {NAV_LINKS.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`px-4 py-2 transition-colors whitespace-nowrap ${
                    pathname === link.href
                      ? "text-green-600 font-semibold border-b-2 border-green-600"
                      : "hover:text-green-600"
                  }`}
                >
                  {link.label}
                </Link>
              ))}

              {/* Resources Dropdown */}
              <details className="group relative" ref={detailsRef}>
                <summary className="flex justify-between items-center cursor-pointer list-none py-2">
                  <span>Resources</span>
                  <ChevronDown
                    size={20}
                    className="transition-transform duration-300 group-open:rotate-180"
                  />
                </summary>

                <ul className="absolute top-full right-0 mt-2 w-56 bg-black border border-gray-700 rounded-lg shadow-xl z-50 p-4 flex flex-col gap-4 text-lg font-normal text-gray-300 origin-top-right">
                  {RESOURCE_LINKS.map((link) => (
                    <li key={link.href}>
                      <Link
                        href={link.href}
                        onClick={onCloseResources}
                        className="hover:text-green-300 transition-colors"
                      >
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </details>
            </div>

            {/* Right side icons and button */}
            <div className="flex items-center gap-4">
              {/* Call Button */}
              <a
                href="tel:+919940366555"
                className="hidden sm:flex items-center gap-2 border border-gray-300 px-4 py-2 rounded-full font-medium text-sm hover:bg-gray-50 hover:text-black transition whitespace-nowrap"
                title="+91 9940366555"
              >
                <Phone size={16} />
                Call Us <span className="ml-1 text-gray-400">|</span> 
              <Image src="/assets/indiaFlag.png" alt="India flag" width={20} height={15} className="ml-1" />
                
              </a>

              {/* Desktop Icons */}
              <div className="hidden md:flex items-center gap-4">
                <button
                  onClick={handleScrollToSearch}
                  title="Search"
                  className="hover:text-green-300"
                >
                  <Search size={22} className="cursor-pointer" />
                </button>

                <Link
                  href="/favorites"
                  className="hover:text-green-300 relative"
                  title="Favorites"
                >
                  <Heart size={20} />
                  {favCount > 0 && (
                    <span className="absolute -top-2 -right-2 bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center font-bold">
                      {favCount}
                    </span>
                  )}
                </Link>

                <button onClick={openLoginModal} title="Login">
                  <User
                    size={22}
                    className="cursor-pointer hover:text-green-600"
                  />
                </button>
              </div>

              {/* Mobile Menu Button */}
              <button
                onClick={() => setIsMenuOpen(true)}
                className="md:hidden p-2"
                aria-label="Open menu"
              >
                <Menu size={24} />
              </button>
            </div>
          </div>
        </nav>
      </header>
    </>
  );
}
