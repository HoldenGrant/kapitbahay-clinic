"use client";

import { startTransition, useActionState, useEffect, useRef, useState } from "react";
import type { ActionState } from "@/lib/action";
import { MAX_UPLOAD_BYTES } from "@/lib/validate";

type Props = {
  action: (state: ActionState, form: FormData) => Promise<ActionState>;
  className?: string;
  children: React.ReactNode;
};

/** A form that shows the server action's answer and keeps typed values after an error. */
export function ActionForm({ action, className = "space-y-4", children }: Props) {
  const [state, formAction, pending] = useActionState(action, {});
  const [tooBig, setTooBig] = useState(false);
  const form = useRef<HTMLFormElement>(null);

  const first = useRef(state);
  useEffect(() => {
    if (state === first.current) return;
    if (state.ok) form.current?.reset();
    // Lets a Turnstile widget in this form get a fresh token: each one works only once.
    form.current?.dispatchEvent(new CustomEvent("actionform:result"));
  }, [state]);

  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const submitter = (event.nativeEvent as SubmitEvent).submitter;
    const data = new FormData(event.currentTarget, submitter);
    const big = [...data.values()].some((v) => v instanceof File && v.size > MAX_UPLOAD_BYTES);
    setTooBig(big);
    if (!big) startTransition(() => formAction(data));
  }

  return (
    <form ref={form} action={formAction} onSubmit={submit} className={className}>
      <fieldset disabled={pending} className="contents">{children}</fieldset>
      <div aria-live="polite" className="col-span-full text-base font-semibold empty:hidden">
        {pending && <p>Saving...</p>}
        {!pending && tooBig && <p className="a-note a-note--error">The file must be 4 MB or smaller.</p>}
        {!pending && !tooBig && state.error && <p className="a-note a-note--error">{state.error}</p>}
        {!pending && !tooBig && state.ok && <p className="a-note a-note--ok">{state.ok}</p>}
        {state.secret && (
          <div className="mt-2 rounded-[1.25rem] border-2 border-ink bg-white p-4 font-normal">
            <p>Give these to the patient now. The password is shown only once.</p>
            <p>Email: <code className="select-all">{state.secret.email}</code></p>
            <p>Temporary password: <code className="select-all">{state.secret.password}</code></p>
          </div>
        )}
      </div>
    </form>
  );
}
