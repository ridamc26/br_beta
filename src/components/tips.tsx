export function Tips({ title, items }: { title: string; items: string[] }) {
  return (
    <aside className="lg:border-l lg:border-line lg:pl-12">
      <h2 className="h-small text-3xl">{title}</h2>
      <ul className="mt-4 border-t-2 border-ink">{items.map((t) => <li key={t} className="border-b border-line py-3">{t}</li>)}</ul>
    </aside>
  );
}
