import Image from "next/image";
import Link from "next/link";
import { Mail, MapPin, Phone } from "lucide-react";
import type { StoreSettings } from "@/lib/types";

export function Footer({ settings }: { settings: StoreSettings }) {
  return (
    <footer className="border-t border-[#E2DACD] bg-[#EFEAE1]/70 text-[#1F241F]">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
          {/* Brand */}
          <div className="space-y-4">
            <Link href="/" className="inline-block">
              <Image
                src="/images/riya-logo.png"
                alt="Riya Naturals — Pure Nature • Healthy Life"
                width={316}
                height={266}
                className="h-14 w-auto object-contain"
              />
            </Link>
            <p className="text-sm leading-relaxed text-[#5A625A]">
              Pure Care, Naturally Yours. Handmade botanical soaps and caffeine-free herbal teas
              crafted in small batches with honest, pure ingredients.
            </p>
            <p className="text-xs font-medium text-[#2D5A27]">
              Nature&apos;s Care for Soft &amp; Glowing Skin
            </p>
          </div>

          {/* Shop Links */}
          <div>
            <h3 className="font-serif text-base font-semibold text-[#1F241F]">Collections</h3>
            <ul className="mt-4 space-y-2.5 text-sm text-[#5A625A]">
              <li>
                <Link href="/shop" className="transition-colors hover:text-[#2D5A27]">
                  All Products
                </Link>
              </li>
              <li>
                <Link
                  href="/shop?category=Natural+Soaps"
                  className="transition-colors hover:text-[#2D5A27]"
                >
                  Natural Soaps
                </Link>
              </li>
              <li>
                <Link
                  href="/shop?category=Herbal+Teas"
                  className="transition-colors hover:text-[#2D5A27]"
                >
                  Herbal Teas
                </Link>
              </li>
              <li>
                <Link href="/cart" className="transition-colors hover:text-[#2D5A27]">
                  Shopping Cart
                </Link>
              </li>
            </ul>
          </div>

          {/* Customer Care */}
          <div>
            <h3 className="font-serif text-base font-semibold text-[#1F241F]">Customer Care</h3>
            <ul className="mt-4 space-y-2.5 text-sm text-[#5A625A]">
              <li>
                <Link href="/#why-riya" className="transition-colors hover:text-[#2D5A27]">
                  Why Riya Naturals
                </Link>
              </li>
              <li>
                <Link href="/checkout" className="transition-colors hover:text-[#2D5A27]">
                  WhatsApp &amp; Phone Ordering
                </Link>
              </li>
              <li>
                <Link href="/#contact" className="transition-colors hover:text-[#2D5A27]">
                  Contact Us
                </Link>
              </li>
              <li>
                <Link href="/admin" className="transition-colors hover:text-[#2D5A27]">
                  Store Admin
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h3 className="font-serif text-base font-semibold text-[#1F241F]">Get in Touch</h3>
            <ul className="mt-4 space-y-3 text-sm text-[#5A625A]">
              <li className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#2D5A27]" />
                <span>
                  {settings.store_address ||
                    "Riya Naturals Studio, India (Configure address in Admin Settings)"}
                </span>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="h-4 w-4 shrink-0 text-[#2D5A27]" />
                {settings.call_number ? (
                  <a
                    href={`tel:${settings.call_number}`}
                    className="transition-colors hover:text-[#2D5A27]"
                  >
                    {settings.call_number}
                  </a>
                ) : (
                  <span className="text-xs italic">Phone not configured yet</span>
                )}
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="h-4 w-4 shrink-0 text-[#2D5A27]" />
                {settings.email ? (
                  <a
                    href={`mailto:${settings.email}`}
                    className="transition-colors hover:text-[#2D5A27]"
                  >
                    {settings.email}
                  </a>
                ) : (
                  <span className="text-xs italic">Email not configured yet</span>
                )}
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-[#D6CCC0] pt-6 text-xs text-[#5A625A] sm:flex-row">
          <p>&copy; {new Date().getFullYear()} Riya Naturals. Crafted with care.</p>
          <p>100% Natural &bull; Handmade &bull; Pure Ingredients &bull; Chemical-Free</p>
        </div>
      </div>
    </footer>
  );
}
