"use client";

import { useRef, useState, useSyncExternalStore } from "react";
import Image from "next/image";
import { Photo } from "./blocks";

const STEPS = [
  { tab: "Register", text: "New patients register in person at the front desk and get a temporary password.", src: "/photos/stock/waiting-area.jpg", alt: "A bright clinic waiting room with the front desk counter on the left and blue chairs on the right", pos: "30% 60%" },
  { tab: "Request", text: "Log in, open Appointments, choose a date and time, and say why you are coming. It stays pending until the clinic approves or declines it.", src: "/photos/stock/doctor-with-family.jpg", alt: "A doctor talking with a mother and child at her desk", pos: "50% 40%" },
  { tab: "Prepare", text: "Bring a valid ID, your medicines, and any earlier results or records. If you were asked to prepare for a test, follow the clinic's instructions.", src: "/photos/stock/elderly-patient-family-doctor.jpg", alt: "A doctor going over a form with an older man and a boy at her desk", pos: "50% 40%" },
  { tab: "See your records", text: "After your visit, your visit notes, lab results, prescriptions and bills are in the portal.", src: "/photos/stock/smiling-patient-2.jpg", alt: "A smiling woman in a beige shirt in soft daylight", pos: "50% 30%" },
] as const;

/** Pill tabs with small round photos; the panel cross-fades. Without JS every step shows in a column. */
export function VisitTabs() {
  const [active, setActive] = useState(0);
  // false on the server and the first paint, true once hydrated
  const js = useSyncExternalStore(() => () => {}, () => true, () => false);
  const refs = useRef<(HTMLButtonElement | null)[]>([]);

  const onKey = (e: React.KeyboardEvent, i: number) => {
    const next = e.key === "ArrowRight" ? (i + 1) % STEPS.length : e.key === "ArrowLeft" ? (i + STEPS.length - 1) % STEPS.length : -1;
    if (next < 0) return;
    e.preventDefault();
    setActive(next);
    refs.current[next]?.focus();
  };

  return (
    <div className="s-tabs" data-js={js ? "" : undefined}>
      <div role={js ? "tablist" : undefined} aria-label="Your visit" className="s-rail">
        {STEPS.map((s, i) => (
          <button
            key={s.tab}
            ref={(n) => { refs.current[i] = n; }}
            type="button"
            role={js ? "tab" : undefined}
            id={`visit-tab-${i}`}
            aria-selected={js ? active === i : undefined}
            aria-controls={`visit-panel-${i}`}
            tabIndex={js && active !== i ? -1 : 0}
            aria-current={!js ? undefined : active === i ? "true" : undefined}
            onClick={() => setActive(i)}
            onKeyDown={(e) => onKey(e, i)}
            className="s-pill s-pill--tab !justify-start lg:flex-1 lg:!justify-center !pl-1.5"
          >
            <span className="s-thumb s-duo" aria-hidden="true">
              <Image src={s.src} alt="" fill sizes="36px" style={{ objectFit: "cover", objectPosition: s.pos }} />
            </span>
            {s.tab}
          </button>
        ))}
      </div>
      <div className="s-panels mt-8 sm:mt-12">
        {STEPS.map((s, i) => (
          <div
            key={s.tab}
            id={`visit-panel-${i}`}
            role={js ? "tabpanel" : undefined}
            aria-labelledby={`visit-tab-${i}`}
            className="s-panel grid items-center gap-6 lg:grid-cols-[0.9fr_1.1fr] lg:gap-14"
            data-on={active === i ? "" : undefined}
          >
            <div>
              <h3 className="!text-[clamp(1.75rem,1.2rem+1.6vw,2.75rem)]">{s.tab}</h3>
              <p className="s-lead mt-4">{s.text}</p>
            </div>
            <Photo src={s.src} alt={s.alt} sizes="(min-width: 1024px) 55vw, 100vw" className="aspect-[16/10] rounded-[1.5rem]" style={{ objectPosition: s.pos }} />
          </div>
        ))}
      </div>
    </div>
  );
}
