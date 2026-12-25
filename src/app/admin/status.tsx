import { setStatus } from "@/app/actions/admin";
import type { Status } from "@/lib/db";

export const statusLabels: Record<Status, string> = { new: "New", contacted: "Contacted", confirmed: "Confirmed", closed: "Closed", cancelled: "Cancelled" };
const styles: Record<Status, string> = {
  new: "bg-gold-light", contacted: "bg-gold-soft", confirmed: "bg-ok text-white", closed: "bg-mist", cancelled: "bg-mist text-earth",
};

export function StatusBadge({ status }: { status: Status }) {
  return <span className={`inline-block px-2 py-0.5 text-sm font-bold ${styles[status]}`}>{statusLabels[status]}</span>;
}

export function StatusButtons({ id, status }: { id: string; status: Status }) {
  const [next, label] = status === "new" ? ["contacted", "Mark contacted"] : status === "contacted" || status === "confirmed" ? ["closed", "Close"] : ["new", "Reopen"];
  return (
    <form action={setStatus}>
      <input type="hidden" name="id" value={id} />
      <input type="hidden" name="status" value={next} />
      <button className="btn-ghost btn-small">{label}</button>
    </form>
  );
}
