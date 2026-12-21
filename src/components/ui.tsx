import { DoorsMark } from "@/components/site/art";

export function Field({ label, name, ...props }: { label: string; name: string } & React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <label className="field">
      {label}
      <input className="input" name={name} required {...props} />
    </label>
  );
}

export function Area({ label, name, ...props }: { label: string; name: string } & React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <label className="field">
      {label}
      <textarea className="input" name={name} rows={3} required {...props} />
    </label>
  );
}

/** A status label. The word always shows; the tone only helps. */
export function Badge({ tone = "ok", children }: { tone?: "ok" | "wait" | "quiet"; children: React.ReactNode }) {
  return <span className={`badge ${tone === "ok" ? "" : `badge--${tone}`}`}>{children}</span>;
}

/** The tone for an appointment status. */
export function statusTone(status: string): "ok" | "wait" | "quiet" {
  if (status === "pending") return "wait";
  if (status === "declined" || status === "cancelled") return "quiet";
  return "ok";
}

export function List<T extends { id: string }>({ items, empty, children }: {
  items: T[];
  empty: string;
  children: (item: T) => React.ReactNode;
}) {
  if (!items.length) {
    return (
      <div className="panel flex items-center gap-4 p-5 sm:p-6">
        <DoorsMark className="h-14 w-auto shrink-0" />
        <p className="text-muted">{empty}</p>
      </div>
    );
  }
  return (
    <ul className="panel a-list break-words">
      {items.map((item) => (
        <li key={item.id}>{children(item)}</li>
      ))}
    </ul>
  );
}
