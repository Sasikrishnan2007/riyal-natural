"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Leaf, Menu, ShoppingBag, X } from "lucide-react";
import { useState } from "react";
import { useCart } from "@/lib/cart-context";

const NAV_LINKS = [
  { href: "/", label: "Home" },
  { href: "/shop", label: "Shop All" },
  { href: "/shop?category=Natural+Soaps", label: "Natural Soaps" },
  { href: "/shop?category=Herbal+Teas", label: "Herbal Teas" },
  { href: "/#why-riya", label: "Our Promise" },
  { href: "/#contact", label: "Contact" },
];

export function Navbar() {
  const pathname = usePathname();
  const { totalQuantity, isHydrated, openDrawer } = useCart();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-[#E2DACD]/80 bg-[#FDFBF7]/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3.5 sm:px-6 lg:px-8">
        {/* Brand Logo */}
        <Link
          href="/"
          className="group flex items-center gap-2.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2D5A27] focus-visible:ring-offset-2 rounded-lg"
        >
          <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#2D5A27] text-[#FAF9F6] shadow-sm transition-transform duration-300 group-hover:scale-105">
            <Leaf className="h-5 w-5" />
          </span>
          <div className="flex flex-col">
            <span className="font-serif text-xl font-semibold tracking-tight text-[#1F241F] sm:text-2xl">
              Riya Naturals
            </span>
            <span className="text-[10px] font-medium uppercase tracking-[0.2em] text-[#2D5A27]">
              Pure Care, Naturally Yours
            </span>
          </div>
        </Link>

        {/* Desktop Nav */}
        <nav aria-label="Primary navigation" className="hidden items-center gap-6 lg:flex">
          {NAV_LINKS.map((link) => {
            const isActive =
              link.href === "/"
                ? pathname === "/"
                : link.href.startsWith("/shop") && pathname.startsWith("/shop");
            return (
              <Link
                key={link.label}
                href={link.href}
                className={`text-sm font-medium transition-colors hover:text-[#2D5A27] ${
                  isActive ? "text-[#2D5A27]" : "text-[#4A524A]"
                }`}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        {/* Actions */}
        <div className="flex items-center gap-2 sm:gap-3">
          <button
            type="button"
            onClick={openDrawer}
            aria-label={`Open shopping cart${isHydrated ? ` (${totalQuantity} items)` : ""}`}
            className="relative inline-flex items-center gap-2 rounded-full border border-[#D6CCC0] bg-[#FAF9F6] px-3.5 py-2 text-sm font-medium text-[#1F241F] shadow-xs transition-all hover:border-[#2D5A27] hover:bg-[#E8F0E6]/60 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2D5A27]"
          >
            <ShoppingBag className="h-4 w-4 text-[#2D5A27]" />
            <span className="hidden sm:inline">Cart</span>
            <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-[#2D5A27] px-1.5 text-xs font-semibold text-white">
              {isHydrated ? totalQuantity : 0}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"}
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#D6CCC0] bg-[#FAF9F6] text-[#1F241F] lg:hidden"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Nav Drawer */}
      {mobileOpen && (
        <nav
          aria-label="Mobile navigation"
          className="border-t border-[#E2DACD] bg-[#FDFBF7] px-4 py-4 lg:hidden"
        >
          <div className="flex flex-col gap-1">
            {NAV_LINKS.map((link) => (
              <Link
                key={link.label}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className="rounded-xl px-3 py-2.5 text-sm font-medium text-[#1F241F] transition-colors hover:bg-[#EFEAE1]"
              >
                {link.label}
              </Link>
            ))}
            <div className="mt-2 flex items-center gap-2 border-t border-[#E2DACD] pt-3">
              <Link
                href="/cart"
                onClick={() => setMobileOpen(false)}
                className="flex-1 rounded-full border border-[#2D5A27] px-4 py-2 text-center text-sm font-medium text-[#2D5A27]"
              >
                View Cart ({isHydrated ? totalQuantity : 0})
              </Link>
              <Link
                href="/checkout"
                onClick={() => setMobileOpen(false)}
                className="flex-1 rounded-full bg-[#2D5A27] px-4 py-2 text-center text-sm font-medium text-white"
              >
                Checkout
              </Link>
            </div>
          </div>
        </nav>
      )}
    </header>
  );
}
