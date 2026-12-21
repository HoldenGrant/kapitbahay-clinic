"use client";

import Link from "next/link";
import { useEffect, useId, useRef, useState } from "react";

/** The signed-in user's name with a small menu: change password, sign out. */
export function UserMenu({ name, role, signOut }: {
  name: string;
  role: string;
  signOut: () => void | Promise<void>;
}) {
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const menuId = useId();

  useEffect(() => {
    if (!open) return;
    const onPointer = (e: PointerEvent) => {
      if (root.current && !root.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", onPointer);
    return () => document.removeEventListener("pointerdown", onPointer);
  }, [open]);

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (!open) return;
    if (e.key === "Escape") {
      e.preventDefault();
      setOpen(false);
      trigger.current?.focus();
    } else if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      const items = Array.from(root.current?.querySelectorAll<HTMLElement>(".a-menu-item") ?? []);
      if (!items.length) return;
      e.preventDefault();
      const i = items.indexOf(document.activeElement as HTMLElement);
      const next = e.key === "ArrowDown" ? (i + 1) % items.length : (i <= 0 ? items.length - 1 : i - 1);
      items[next].focus();
    }
  };

  return (
    <div className="a-user" ref={root} onKeyDown={onKeyDown}>
      <button
        ref={trigger}
        type="button"
        className="a-user-btn"
        aria-expanded={open}
        aria-controls={menuId}
        aria-label={`${name}, ${role}, account menu`}
        onClick={() => setOpen((o) => !o)}
      >
        <span className="a-user-name">{name}</span>
        <span className="badge" aria-hidden="true">{role}</span>
        <svg className="a-chev" width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
          <path d="M3 5.5 7 9.5l4-4" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>
      <div id={menuId} className="a-menu" hidden={!open}>
        <Link href="/account/password" className="a-menu-item" onClick={() => setOpen(false)}>
          Change password
        </Link>
        <form action={signOut}>
          <button type="submit" className="a-menu-item">Sign out</button>
        </form>
      </div>
    </div>
  );
}
