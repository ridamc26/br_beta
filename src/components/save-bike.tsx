import { toggleSaved } from "@/app/actions/account";
import { currentCustomer, savedSlugs } from "@/lib/account";

export async function SaveBike({ slug }: { slug: string }) {
  const c = await currentCustomer();
  const saved = c ? (await savedSlugs(c.id).catch((): string[] => [])).includes(slug) : false;
  return (
    <form action={toggleSaved}>
      <input type="hidden" name="slug" value={slug} />
      <button className="link min-h-11 cursor-pointer">{saved ? "Saved to your account. Remove" : "Save this motorcycle"}</button>
    </form>
  );
}
