import type { ReactNode } from "react";
import type { StoreSettings } from "@/lib/types";
import { Navbar } from "./Navbar";
import { Footer } from "./Footer";
import { FloatingWhatsApp } from "./FloatingWhatsApp";

export function StorefrontShell({
  children,
  settings,
  cartDrawer,
}: {
  children: ReactNode;
  settings: StoreSettings;
  cartDrawer?: ReactNode;
}) {
  return (
    <div className="flex min-h-screen flex-col bg-[#FAF9F6]">
      <Navbar />
      <main className="flex-1">{children}</main>
      <Footer settings={settings} />
      <FloatingWhatsApp whatsappNumber={settings.whatsapp_number} />
      {cartDrawer}
    </div>
  );
}
