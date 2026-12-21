// A plain list of what the patient portal holds. Every value is invented sample text.
const ROWS = [
  ["Appointment", "Approved"],
  ["Lab result", "Ready"],
  ["Prescription", "Printable"],
  ["Bill", "Unpaid"],
] as const;

export function PortalPreview({ className = "" }: { className?: string }) {
  return (
    <figure className={className}>
      <p className="font-[family-name:var(--font-head)] text-2xl font-semibold">Your records</p>
      <ul className="mt-3 font-[family-name:var(--font-inter)]">
        {ROWS.map(([kind, status]) => (
          <li key={kind} className="flex min-h-14 items-center justify-between gap-3 border-t border-[rgb(247_248_242/0.3)] text-lg last:border-b">
            {kind}
            <span className="text-base font-semibold text-[var(--s-soft)]">{status}</span>
          </li>
        ))}
      </ul>
      <figcaption className="mt-4 max-w-sm text-balance text-sm text-[var(--s-soft)]">Sample list, not a real record. It shows what the patient portal holds.</figcaption>
    </figure>
  );
}
