import type { Metadata } from "next";
import { PageHero } from "@/components/ui";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: `How ${site.name} collects, uses and protects the details you share on this website.`,
  alternates: { canonical: "/privacy" },
};

const updated = "26 December 2026";

export default function PrivacyPage() {
  return (
    <>
      <PageHero title="Privacy policy" intro={`Last updated ${updated}. This explains what happens to the details you share with ${site.name} through this website.`} />
      <section className="py-16 sm:py-20">
        <div className="container-x max-w-3xl space-y-9 text-lg [&_h2]:font-display [&_h2]:text-3xl [&_h2]:font-bold [&_li]:mt-2 [&_ul]:list-disc [&_ul]:pl-5">
          <div>
            <h2>Who we are</h2>
            <p className="mt-3">{site.name}, {site.address.full} (&ldquo;we&rdquo;), an authorised Royal Enfield dealer. We decide how the information you submit here is used. This website is operated by us, not by Royal Enfield.</p>
          </div>
          <div>
            <h2>What we collect</h2>
            <ul className="mt-3">
              <li><strong>Details you type into a form</strong>: your name, mobile number, email (optional), the motorcycle you&rsquo;re interested in or own, registration number (service bookings only), preferred date and time, and your message.</li>
              <li><strong>Account details, if you create one</strong>: your name, email, mobile number, saved motorcycles, and the motorcycles and registration numbers you add. Your password is stored only as a one-way code that we cannot read.</li>
              <li><strong>Your consent</strong>: the date and time you agreed to be contacted.</li>
              <li><strong>A one-way code made from your internet address</strong>: used only to block spam and repeated submissions. Your actual IP address is not stored.</li>
            </ul>
            <p className="mt-3">We do not use advertising or analytics trackers on this website.</p>
          </div>
          <div>
            <h2>Why we use it</h2>
            <p className="mt-3">Only to respond to your request: to arrange your test ride or service, send prices and finance or insurance information, and follow up on your enquiry by call, SMS, WhatsApp or email. We do not sell or rent your details.</p>
          </div>
          <div>
            <h2>Where it is stored and who processes it</h2>
            <ul className="mt-3">
              <li><strong>Supabase</strong> stores enquiries in a database located in Mumbai, India.</li>
              <li><strong>Vercel</strong> hosts the website and processes your request when you submit a form.</li>
              <li><strong>Resend</strong> sends our emails: a copy of your enquiry to the showroom, and confirmations and account links to you.</li>
              <li><strong>Royal Enfield</strong>: motorcycle pictures come from royalenfield.com. If our copy does not load, your browser fetches the picture from there directly.</li>
              <li><strong>Google Maps</strong> shows the map on our pages. Google may receive your IP address when the map loads.</li>
              <li><strong>WhatsApp</strong>: if you choose to message us on WhatsApp, that conversation is governed by WhatsApp&rsquo;s own terms.</li>
            </ul>
            <p className="mt-3">Only authorised {site.name} staff can see your enquiry, through a password-protected staff page.</p>
          </div>
          <div>
            <h2>How long we keep it</h2>
            <p className="mt-3">We keep enquiries for up to 24 months so we can follow up and serve you, then delete them, unless you become a customer and the law requires us to keep sales or service records for longer. You can delete your account yourself at any time from the account page.</p>
          </div>
          <div>
            <h2>Your rights</h2>
            <p className="mt-3">Under India&rsquo;s Digital Personal Data Protection Act, 2023, you can ask us to access, correct or delete your details, or withdraw your consent to be contacted, at any time. Email <a className="link" href={`mailto:${site.email}`}>{site.email}</a> or call {site.phones.sales.display}. We&rsquo;ll respond within a reasonable time.</p>
          </div>
          <div>
            <h2>Cookies</h2>
            <p className="mt-3">Public pages set no cookies. If you sign in to your account, one cookie keeps you signed in for up to 30 days. A separate one is used when our staff sign in.</p>
          </div>
          <div>
            <h2>Contact</h2>
            <p className="mt-3">Questions or complaints about your data: {site.name}, {site.address.full}. Email <a className="link" href={`mailto:${site.email}`}>{site.email}</a>.</p>
          </div>
        </div>
      </section>
    </>
  );
}
