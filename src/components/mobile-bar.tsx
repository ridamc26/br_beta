import Link from "next/link";
import { Phone } from "lucide-react";
import { site, whatsappLink } from "@/lib/site";
import { ChatPhoneIcon } from "./whatsapp-icon";

/** Thumb-reach bar on phones. */
export function MobileBar() {
  const item = "flex min-h-12 items-center justify-center gap-2 font-bold";
  return (
    <div className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-paper pb-[env(safe-area-inset-bottom)] lg:hidden">
      <div className="grid grid-cols-[1fr_1.2fr_1.3fr]">
        <a href={`tel:${site.phones.sales.tel}`} className={item}><Phone className="size-5" aria-hidden /> Call</a>
        <a href={whatsappLink("sales", "Hi Birbhum Riders, I'd like to know more about Royal Enfield motorcycles.")} target="_blank" rel="noopener" className={`${item} border-l border-line`}>
          <ChatPhoneIcon className="size-5 text-[#0f7a43]" /> WhatsApp
        </a>
        <Link href="/test-ride" className={`${item} bg-enamel text-white`}>Test ride</Link>
      </div>
    </div>
  );
}
