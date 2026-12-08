import Image from "next/image";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export default function NotFound() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-[#FAF9F6] px-6 text-center">
      <Image
        src="/images/riya-logo.png"
        alt="Riya Naturals — Pure Nature • Healthy Life"
        width={316}
        height={266}
        className="h-20 w-auto object-contain"
      />
      <p className="mt-5 text-xs font-semibold uppercase tracking-[0.25em] text-[#2D5A27]">
        404 &bull; Page Not Found
      </p>
      <h1 className="mt-2 font-serif text-4xl font-semibold text-[#1F241F] sm:text-5xl">
        Pure Care, Gently Misplaced
      </h1>
      <p className="mt-3 max-w-md text-sm leading-relaxed text-[#5A625A] sm:text-base">
        The botanical page or product you&apos;re looking for could not be found. Return to our
        storefront to explore Riya Naturals.
      </p>
      <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
        <Link
          href="/"
          className="inline-flex items-center gap-2 rounded-full bg-[#2D5A27] px-6 py-3 text-sm font-medium text-white transition-colors hover:bg-[#21441C]"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to Home</span>
        </Link>
        <Link
          href="/shop"
          className="rounded-full border border-[#D6CCC0] bg-[#FDFBF7] px-6 py-3 text-sm font-medium text-[#1F241F] transition-colors hover:border-[#2D5A27]"
        >
          Browse Shop
        </Link>
      </div>
    </main>
  );
}
