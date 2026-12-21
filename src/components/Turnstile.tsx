"use client";

import { useEffect, useRef } from "react";

type TurnstileApi = {
  render(el: HTMLElement, options: { sitekey: string; theme: "light"; "response-field-name": string }): string;
  reset(id?: string): void;
  remove(id?: string): void;
};

declare global {
  interface Window {
    turnstile?: TurnstileApi;
  }
}

const SRC = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
let loading: Promise<TurnstileApi> | null = null;

/** Loads Cloudflare's script once. It is added from code, so it is trusted by 'strict-dynamic' on nonce pages. */
function loadTurnstile(): Promise<TurnstileApi> {
  loading ??= new Promise((resolve, reject) => {
    if (window.turnstile) return resolve(window.turnstile);
    const script = document.createElement("script");
    script.src = SRC;
    script.async = true;
    script.onload = () => (window.turnstile ? resolve(window.turnstile) : reject(new Error("Turnstile missing")));
    script.onerror = () => {
      loading = null; // allow a retry on the next mount
      reject(new Error("Turnstile failed to load"));
    };
    document.head.appendChild(script);
  });
  return loading;
}

/**
 * Cloudflare Turnstile check. Puts a single-use token in a hidden `cf-turnstile-response` field of the
 * enclosing form. Renders nothing when NEXT_PUBLIC_TURNSTILE_SITE_KEY is not set.
 * ActionForm fires "actionform:result" after every server answer; the token is spent by then, so reset.
 */
export function Turnstile() {
  const box = useRef<HTMLDivElement>(null);
  const siteKey = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;

  useEffect(() => {
    const el = box.current;
    if (!siteKey || !el) return;
    let widget: string | undefined;
    let api: TurnstileApi | undefined;
    let gone = false;
    const form = el.closest("form");
    const reset = () => {
      if (api && widget !== undefined) api.reset(widget);
    };
    form?.addEventListener("actionform:result", reset);
    loadTurnstile()
      .then((t) => {
        if (gone) return;
        api = t;
        widget = t.render(el, { sitekey: siteKey, theme: "light", "response-field-name": "cf-turnstile-response" });
      })
      .catch(() => {});
    return () => {
      gone = true;
      form?.removeEventListener("actionform:result", reset);
      if (api && widget !== undefined) api.remove(widget);
    };
  }, [siteKey]);

  if (!siteKey) return null;
  return <div ref={box} role="group" aria-label="Security check" className="min-h-[65px]" />;
}
