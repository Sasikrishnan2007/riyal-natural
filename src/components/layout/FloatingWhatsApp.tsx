"use client";

import { MessageCircle } from "lucide-react";
import { sanitizePhoneDigits } from "@/lib/utils";
import { useToast } from "@/components/ui/Toast";

export function FloatingWhatsApp({ whatsappNumber }: { whatsappNumber: string }) {
  const { showToast } = useToast();
  const digits = sanitizePhoneDigits(whatsappNumber);

  const handleClick = () => {
    if (!digits) {
      showToast(
        "WhatsApp number has not been configured yet. Please set it in Admin → Store Settings.",
        "info"
      );
      return;
    }
    const text = encodeURIComponent(
      "Hello Riya Naturals! I would like to know more about your natural soaps and herbal teas."
    );
    window.open(`https://wa.me/${digits}?text=${text}`, "_blank", "noopener,noreferrer");
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      aria-label="Chat with Riya Naturals on WhatsApp"
      className="fixed bottom-5 right-5 z-30 inline-flex items-center gap-2 rounded-full bg-[#2D5A27] px-4 py-3 text-sm font-medium text-white shadow-lg transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#21441C] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2D5A27] focus-visible:ring-offset-2"
    >
      <MessageCircle className="h-5 w-5" />
      <span className="hidden sm:inline">WhatsApp Us</span>
    </button>
  );
}
