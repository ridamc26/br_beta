import { setStatus } from "@/app/actions/admin";

const styles: Record<string, string> = {
  new: "bg-ember/15 text-[#ff9b92] border-ember/40",
  contacted: "bg-brass/15 text-brass border-brass/40",
  closed: "bg-white/5 text-ash border-line",
};
const labels: Record<string, string> = { new: "New", contacted: "Contacted", closed: "Closed" };

export function StatusBadge({ status }: { status: string }) {
  return <span className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold ${styles[status] ?? styles.closed}`}>{labels[status] ?? status}</span>;
}

export function StatusButtons({ id, status }: { id: string; status: string }) {
  const next = status === "new" ? "contacted" : status === "contacted" ? "closed" : "new";
  const label = status === "new" ? "Mark contacted" : status === "contacted" ? "Close" : "Reopen";
  return (
    <form action={setStatus}>
      <input type="hidden" name="id" value={id} />
      <input type="hidden" name="status" value={next} />
      <button className="btn-ghost !px-4 !py-2 text-sm">{label}</button>
    </form>
  );
}
