import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, Building2, MapPin } from "lucide-react";

interface SelectionCardProps {
  href: string;
  title: string;
  subtitle: string;
  meta: string;
  imageUrl?: string;
}

export default function SelectionCard({
  href,
  title,
  subtitle,
  meta,
  imageUrl = "/assets/Hero.png",
}: SelectionCardProps) {
  return (
    <Link
      href={href}
      className="group overflow-hidden rounded-[2rem] border border-[#e3ebc9] bg-[linear-gradient(180deg,#ffffff_0%,#fffef6_100%)] shadow-[0_24px_60px_-40px_rgba(83,111,39,0.32)] transition duration-300 hover:-translate-y-1 hover:border-[#cddd8c] hover:shadow-[0_30px_70px_-35px_rgba(83,111,39,0.38)]"
    >
      <div className="relative h-44 overflow-hidden">
        <Image
          src={imageUrl}
          alt={title}
          fill
          className="object-cover transition duration-500 group-hover:scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#1d2512]/55 via-[#758a32]/10 to-transparent" />
        <div className="absolute inset-x-0 bottom-0 flex items-end justify-between p-5 text-white">
          <div>
            <div className="text-xs uppercase tracking-[0.22em] text-[#fff4b0]">{meta}</div>
            <h3 className="mt-2 text-2xl font-semibold">{title}</h3>
          </div>
          <span className="rounded-full border border-white/40 bg-white/20 p-2 backdrop-blur">
            <ArrowUpRight className="h-4 w-4" />
          </span>
        </div>
      </div>
      <div className="space-y-4 p-5">
        <p className="text-sm leading-6 text-slate-600">{subtitle}</p>
        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-[#6d7d35]">
          <MapPin className="h-4 w-4" />
          <Building2 className="h-4 w-4" />
          Browse
        </div>
      </div>
    </Link>
  );
}
