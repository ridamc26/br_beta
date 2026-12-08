import Link from "next/link";
import { Phone } from "lucide-react";
import { site, whatsappLink } from "@/lib/site";
import { ChatPhoneIcon } from "./whatsapp-icon";

/** Thumb-reach action bar on phones: Call · WhatsApp · Test ride. */
export function MobileBar() {
  return (
    <div className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-ink/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-xl lg:hidden">
      <div className="grid grid-cols-3 gap-2 px-3 py-2.5">
        <a href={`tel:${site.phones.sales.tel}`} className="flex flex-col items-center gap-1 rounded-xl py-1.5 text-xs font-medium text-ash active:bg-white/5">
          <Phone className="size-5 text-bone" aria-hidden /> Call
        </a>
        <a
          href={whatsappLink("sales", "Hi Birbhum Riders, I'd like to know more about Royal Enfield motorcycles.")}
          target="_blank"
          rel="noopener"
          className="flex flex-col items-center gap-1 rounded-xl py-1.5 text-xs font-medium text-ash active:bg-white/5"
        >
          <ChatPhoneIcon className="size-5 text-[#3ccf74]" /> WhatsApp
        </a>
        <Link href="/test-ride" className="flex items-center justify-center rounded-xl bg-ember text-sm font-semibold text-white active:bg-ember-hi">
          Test ride
        </Link>
      </div>
    </div>
  );
}
