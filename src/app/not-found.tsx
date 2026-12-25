import NotFound from "./(site)/not-found";
import SiteLayout from "./(site)/layout";

/** Addresses that match no page at all still get the site's own header and footer. */
export default function RootNotFound() {
  return <SiteLayout><NotFound /></SiteLayout>;
}
