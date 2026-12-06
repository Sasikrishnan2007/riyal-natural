import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  Coffee,
  Droplets,
  HeartHandshake,
  Leaf,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  ShieldCheck,
  Sparkles,
  Star,
} from "lucide-react";
import { getActiveProducts, getStoreSettings } from "@/lib/supabase/queries";
import { sanitizePhoneDigits } from "@/lib/utils";
import { StorefrontShell } from "@/components/layout/StorefrontShell";
import { CartDrawer } from "@/components/cart/CartDrawer";
import { ProductCard } from "@/components/storefront/ProductCard";
import { SetupNoticeBanner } from "@/components/storefront/SetupNoticeBanner";
import { Badge } from "@/components/ui/Badge";

export const dynamic = "force-dynamic";

const TRUST_BADGES = [
  { label: "100% Natural", icon: Leaf },
  { label: "Handmade", icon: HeartHandshake },
  { label: "Pure Ingredients", icon: Sparkles },
  { label: "Chemical-Free", icon: ShieldCheck },
  { label: "Caffeine-Free Herbal Tea", icon: Coffee },
];

const WHY_CHOOSE = [
  {
    title: "Small-Batch Handmade Care",
    description:
      "Each soap bar and herbal tea pouch is thoughtfully prepared in small batches to preserve natural goodness and freshness.",
    tone: "bg-[#E8F0E6] text-[#2D5A27]",
    icon: HeartHandshake,
  },
  {
    title: "Honest Pure Ingredients",
    description:
      "From pure goat milk and rose petals to sun-dried Butterfly Pea flowers, every label lists clean, recognizable botanicals.",
    tone: "bg-[#FCE7F0] text-[#7C3454]",
    icon: Leaf,
  },
  {
    title: "Zero Harsh Chemicals",
    description:
      "Crafted without artificial colors, synthetic preservatives, or harsh detergents—gentle enough for daily family rituals.",
    tone: "bg-[#E0E7FF] text-[#2B3B78]",
    icon: ShieldCheck,
  },
  {
    title: "Personal WhatsApp & Call Ordering",
    description:
      "Enjoy straightforward checkout with live cart verification and direct personal assistance via WhatsApp or phone.",
    tone: "bg-[#EFEAE1] text-[#4A4338]",
    icon: Droplets,
  },
];

const SAMPLE_REVIEWS = [
  {
    name: "Ananya R.",
    location: "Chennai",
    product: "Goat Milk Soap",
    quote:
      "The lather feels so creamy and gentle on my dry skin. It leaves my skin feeling soft without any tight feeling after washing.",
  },
  {
    name: "Meera K.",
    location: "Bengaluru",
    product: "Rose Soap",
    quote:
      "Subtle, authentic rose aroma—nothing overpowering or synthetic. A lovely part of my morning shower routine.",
  },
  {
    name: "Karthik S.",
    location: "Coimbatore",
    product: "Butterfly Pea Flower Tea",
    quote:
      "Brewing the deep blue tea and adding a squeeze of lemon to turn it purple is relaxing and refreshing every evening.",
  },
];

export default async function HomePage() {
  const [{ products, isConfigured }, { settings }] = await Promise.all([
    getActiveProducts(),
    getStoreSettings(),
  ]);

  const featuredProducts = products.slice(0, 6);
  const whatsappDigits = sanitizePhoneDigits(settings.whatsapp_number);

  return (
    <StorefrontShell
      settings={settings}
      cartDrawer={<CartDrawer currencySymbol={settings.currency_symbol} />}
    >
      {!isConfigured && <SetupNoticeBanner />}

      {/* Hero Section */}
      <section className="relative overflow-hidden bg-[#FDFBF7]">
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 py-12 sm:px-6 sm:py-16 lg:grid-cols-12 lg:gap-12 lg:px-8 lg:py-20">
          <div className="space-y-6 lg:col-span-6">
            <Badge tone="botanical">
              <Leaf className="h-3.5 w-3.5" />
              <span>100% Natural Skincare &amp; Herbal Wellness</span>
            </Badge>

            <h1 className="font-serif text-4xl font-semibold leading-[1.12] tracking-tight text-[#1F241F] sm:text-5xl lg:text-6xl">
              Pure Care, Naturally Yours
            </h1>

            <p className="font-serif text-xl italic text-[#2D5A27]">
              Nature&apos;s Care for Soft &amp; Glowing Skin
            </p>

            <p className="max-w-xl text-base leading-relaxed text-[#4A524A] sm:text-lg">
              Discover handmade botanical soaps infused with pure goat milk and rose petals,
              alongside vibrant sun-dried Butterfly Pea flower herbal tea—crafted with zero harsh
              chemicals for your daily ritual.
            </p>

            <div className="flex flex-wrap items-center gap-3.5 pt-2">
              <Link
                href="/shop"
                className="inline-flex items-center gap-2 rounded-full bg-[#2D5A27] px-7 py-3.5 text-sm font-medium text-white shadow-sm transition-all hover:-translate-y-0.5 hover:bg-[#21441C]"
              >
                <span>Shop Now</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/shop?category=Herbal+Teas"
                className="inline-flex items-center gap-2 rounded-full border border-[#D6CCC0] bg-[#FAF9F6] px-6 py-3.5 text-sm font-medium text-[#1F241F] transition-colors hover:border-[#2D5A27] hover:text-[#2D5A27]"
              >
                <span>Explore Herbal Tea</span>
              </Link>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="relative aspect-[4/3] w-full overflow-hidden rounded-[2rem] border border-[#E2DACD] bg-[#EFEAE1] shadow-[0_24px_60px_-20px_rgba(45,90,39,0.18)]">
              <Image
                src="/images/hero-botanical.jpg"
                alt="Riya Naturals handmade botanical soaps, rose petals, and butterfly pea flowers"
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Trust Badges Strip */}
      <section aria-label="Brand guarantees" className="border-y border-[#E2DACD] bg-[#EFEAE1]/55">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-center gap-3 px-4 py-5 sm:justify-between sm:px-6 lg:px-8">
          {TRUST_BADGES.map(({ label, icon: Icon }) => (
            <div
              key={label}
              className="inline-flex items-center gap-2 rounded-full bg-[#FDFBF7] px-4 py-2 text-xs font-medium text-[#1F241F] shadow-2xs ring-1 ring-[#E2DACD]"
            >
              <Icon className="h-4 w-4 text-[#2D5A27]" />
              <span>{label}</span>
            </div>
          ))}
        </div>
      </section>

      {/* Featured Products */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#2D5A27]">
              Small-Batch Collection
            </p>
            <h2 className="mt-2 font-serif text-3xl font-semibold text-[#1F241F] sm:text-4xl">
              Featured Botanical Essentials
            </h2>
          </div>
          <Link
            href="/shop"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[#2D5A27] hover:underline"
          >
            <span>View all products</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {featuredProducts.length > 0 ? (
          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {featuredProducts.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                currencySymbol={settings.currency_symbol}
              />
            ))}
          </div>
        ) : (
          <div className="mt-10 rounded-3xl border border-[#E2DACD] bg-[#FDFBF7] p-8 text-center">
            <p className="font-serif text-xl font-semibold text-[#1F241F]">
              {isConfigured
                ? "No active products published yet."
                : "Connect Supabase to display live products & prices."}
            </p>
            <p className="mt-2 text-sm text-[#5A625A]">
              {isConfigured
                ? "Add or activate products in the Admin Dashboard to show them here."
                : "Follow the setup guide in README.md to run supabase/schema.sql and connect your database."}
            </p>
            <Link
              href="/shop"
              className="mt-5 inline-flex items-center gap-2 rounded-full bg-[#2D5A27] px-5 py-2.5 text-sm font-medium text-white"
            >
              <span>Go to Shop</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        )}
      </section>

      {/* Categories Section */}
      <section className="bg-[#FDFBF7] py-16 border-y border-[#E2DACD]/70">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#2D5A27]">
              Curated Categories
            </p>
            <h2 className="mt-2 font-serif text-3xl font-semibold text-[#1F241F] sm:text-4xl">
              Shop by Ritual
            </h2>
          </div>

          <div className="mt-10 grid gap-6 md:grid-cols-2">
            {/* Natural Soaps */}
            <Link
              href="/shop?category=Natural+Soaps"
              className="group relative flex flex-col justify-between overflow-hidden rounded-3xl border border-[#7C3454]/15 bg-[#FCE7F0]/55 p-7 transition-all hover:-translate-y-1 hover:shadow-md sm:flex-row sm:items-center sm:p-8"
            >
              <div className="max-w-xs space-y-3">
                <Badge tone="rose">Handmade Bath Bars</Badge>
                <h3 className="font-serif text-2xl font-semibold text-[#1F241F]">
                  Natural Soaps
                </h3>
                <p className="text-sm leading-relaxed text-[#4A524A]">
                  Creamy Goat Milk and fragrant Rose soaps made with pure plant oils and zero harsh
                  surfactants.
                </p>
                <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#7C3454]">
                  Explore Soaps <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                </span>
              </div>
              <div className="relative mt-6 h-40 w-40 shrink-0 self-end overflow-hidden rounded-2xl border border-white/70 shadow-sm sm:mt-0">
                <Image
                  src="/images/rose-soap.jpg"
                  alt="Riya Naturals handmade rose soap"
                  fill
                  sizes="160px"
                  className="object-cover transition-transform duration-500 group-hover:scale-105"
                />
              </div>
            </Link>

            {/* Herbal Teas */}
            <Link
              href="/shop?category=Herbal+Teas"
              className="group relative flex flex-col justify-between overflow-hidden rounded-3xl border border-[#2B3B78]/15 bg-[#E0E7FF]/55 p-7 transition-all hover:-translate-y-1 hover:shadow-md sm:flex-row sm:items-center sm:p-8"
            >
              <div className="max-w-xs space-y-3">
                <Badge tone="pea">Caffeine-Free Infusions</Badge>
                <h3 className="font-serif text-2xl font-semibold text-[#1F241F]">
                  Herbal Teas
                </h3>
                <p className="text-sm leading-relaxed text-[#4A524A]">
                  100% pure sun-dried Butterfly Pea flowers rich in natural antioxidants, available
                  in 50g &amp; 100g pouches.
                </p>
                <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#2B3B78]">
                  Explore Herbal Teas{" "}
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                </span>
              </div>
              <div className="relative mt-6 h-40 w-40 shrink-0 self-end overflow-hidden rounded-2xl border border-white/70 shadow-sm sm:mt-0">
                <Image
                  src="/images/butterfly-pea-tea.jpg"
                  alt="Riya Naturals Butterfly Pea Flower Herbal Tea"
                  fill
                  sizes="160px"
                  className="object-cover transition-transform duration-500 group-hover:scale-105"
                />
              </div>
            </Link>
          </div>
        </div>
      </section>

      {/* Why Choose Riya Naturals */}
      <section id="why-riya" className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#2D5A27]">
            Our Philosophy
          </p>
          <h2 className="mt-2 font-serif text-3xl font-semibold text-[#1F241F] sm:text-4xl">
            Why Choose Riya Naturals
          </h2>
          <p className="mt-3 text-base text-[#5A625A]">
            Thoughtful, transparent formulations rooted in pure botanicals and gentle care.
          </p>
        </div>

        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {WHY_CHOOSE.map(({ title, description, tone, icon: Icon }) => (
            <div
              key={title}
              className="rounded-3xl border border-[#E2DACD] bg-[#FDFBF7] p-6 shadow-xs transition-all hover:-translate-y-0.5 hover:shadow-md"
            >
              <span className={`inline-flex h-11 w-11 items-center justify-center rounded-2xl ${tone}`}>
                <Icon className="h-5 w-5" />
              </span>
              <h3 className="mt-4 font-serif text-xl font-semibold text-[#1F241F]">{title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-[#5A625A]">{description}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Sample Testimonials */}
      <section className="border-y border-[#E2DACD] bg-[#EFEAE1]/45 py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col items-center text-center">
            <Badge tone="beige">Sample Reviews</Badge>
            <h2 className="mt-3 font-serif text-3xl font-semibold text-[#1F241F] sm:text-4xl">
              Customer Impressions
            </h2>
            <p className="mt-2 text-xs text-[#5A625A]">
              Sample reviews shown for illustration until verified customer reviews are published.
            </p>
          </div>

          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {SAMPLE_REVIEWS.map((review) => (
              <blockquote
                key={review.name}
                className="flex flex-col justify-between rounded-3xl border border-[#E2DACD] bg-[#FDFBF7] p-6 shadow-xs"
              >
                <div>
                  <div className="flex items-center gap-1 text-[#2D5A27]" aria-label="Sample rating">
                    {Array.from({ length: 5 }).map((_, idx) => (
                      <Star key={idx} className="h-4 w-4 fill-[#2D5A27]" />
                    ))}
                  </div>
                  <p className="mt-4 text-sm leading-relaxed text-[#4A524A]">
                    &ldquo;{review.quote}&rdquo;
                  </p>
                </div>
                <footer className="mt-5 border-t border-[#EFEAE1] pt-3 text-xs text-[#5A625A]">
                  <span className="font-semibold text-[#1F241F]">{review.name}</span> &bull;{" "}
                  {review.location} &bull; {review.product} (Sample review)
                </footer>
              </blockquote>
            ))}
          </div>
        </div>
      </section>

      {/* Contact Section */}
      <section id="contact" className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid gap-8 rounded-[2rem] border border-[#E2DACD] bg-[#FDFBF7] p-8 shadow-sm lg:grid-cols-12 lg:p-12">
          <div className="space-y-4 lg:col-span-7">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#2D5A27]">
              Direct Care &amp; Orders
            </p>
            <h2 className="font-serif text-3xl font-semibold text-[#1F241F] sm:text-4xl">
              Questions or Bulk Gifting? Reach Out Directly.
            </h2>
            <p className="max-w-xl text-sm leading-relaxed text-[#5A625A] sm:text-base">
              Order directly through our cart with WhatsApp or phone confirmation, or contact Riya
              Naturals for gifting hampers and ingredient questions.
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              {whatsappDigits ? (
                <a
                  href={`https://wa.me/${whatsappDigits}?text=${encodeURIComponent(
                    "Hello Riya Naturals! I have a question about your products."
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-full bg-[#2D5A27] px-6 py-3 text-sm font-medium text-white hover:bg-[#21441C]"
                >
                  <MessageCircle className="h-4 w-4" />
                  <span>Chat on WhatsApp</span>
                </a>
              ) : (
                <Link
                  href="/checkout"
                  className="inline-flex items-center gap-2 rounded-full bg-[#2D5A27] px-6 py-3 text-sm font-medium text-white hover:bg-[#21441C]"
                >
                  <MessageCircle className="h-4 w-4" />
                  <span>Proceed to Checkout</span>
                </Link>
              )}

              {settings.call_number && (
                <a
                  href={`tel:${settings.call_number}`}
                  className="inline-flex items-center gap-2 rounded-full border border-[#D6CCC0] bg-[#FAF9F6] px-6 py-3 text-sm font-medium text-[#1F241F] hover:border-[#2D5A27]"
                >
                  <Phone className="h-4 w-4 text-[#2D5A27]" />
                  <span>Call {settings.call_number}</span>
                </a>
              )}
            </div>
          </div>

          <div className="space-y-4 rounded-2xl border border-[#EFEAE1] bg-[#FAF9F6] p-6 lg:col-span-5">
            <h3 className="font-serif text-xl font-semibold text-[#1F241F]">Store Details</h3>
            <ul className="space-y-3 text-sm text-[#4A524A]">
              <li className="flex items-start gap-3">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#2D5A27]" />
                <span>
                  {settings.store_address ||
                    "Address not configured yet (set in Admin → Store Settings)."}
                </span>
              </li>
              <li className="flex items-center gap-3">
                <Phone className="h-4 w-4 shrink-0 text-[#2D5A27]" />
                <span>
                  {settings.call_number || "Call number not configured yet."}
                </span>
              </li>
              <li className="flex items-center gap-3">
                <MessageCircle className="h-4 w-4 shrink-0 text-[#2D5A27]" />
                <span>
                  {whatsappDigits
                    ? `WhatsApp: +${whatsappDigits}`
                    : "WhatsApp number not configured yet."}
                </span>
              </li>
              <li className="flex items-center gap-3">
                <Mail className="h-4 w-4 shrink-0 text-[#2D5A27]" />
                <span>{settings.email || "Email not configured yet."}</span>
              </li>
            </ul>
          </div>
        </div>
      </section>
    </StorefrontShell>
  );
}
