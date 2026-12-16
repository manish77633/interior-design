"use client";

import { X } from "lucide-react";
import { useId, useRef, type ReactNode } from "react";
import { Button, Input } from "./ui";
import { EnquiryArea, EnquiryLocation } from "./enquiry-fields";

export function Modal({
  trigger,
  title,
  children,
}: {
  trigger: string;
  title: string;
  children: ReactNode;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const headingId = useId();

  return (
    <>
      <Button onClick={() => dialog.current?.showModal()}>{trigger}</Button>
      <dialog
        ref={dialog}
        aria-labelledby={headingId}
        className="fixed inset-0 m-auto w-[calc(100%-2rem)] max-w-md overflow-auto rounded-card bg-white p-5 text-foreground shadow-xl backdrop:bg-navy/60 sm:p-7"
        onClick={(event) => {
          if (event.target === event.currentTarget) dialog.current?.close();
        }}
      >
        <div className="relative">
          <div className="mb-3 flex items-center justify-between gap-4">
            <h2 id={headingId} className="text-xl font-bold">
              {title}
            </h2>
            <form method="dialog">
              <button
                className="grid size-11 place-items-center rounded-full bg-panel text-2xl"
                aria-label="Close"
              >
                <X size={20} aria-hidden />
              </button>
            </form>
          </div>
          {children}
        </div>
      </dialog>
    </>
  );
}

export function EnquiryPreview({
  trigger = "Get Free Quote",
}: {
  trigger?: string;
}) {
  const inputId = useId();
  return (
    <Modal trigger={trigger} title="Request a free quote">
      <p className="mb-5 text-sm text-muted">
        Form preview. Enquiry submission will be connected when the API is
        ready.
      </p>
      <div className="grid gap-4">
        <Input id={`${inputId}-name`} label="Name" autoComplete="name" />
        <Input
          id={`${inputId}-phone`}
          label="Phone"
          type="tel"
          autoComplete="tel"
          inputMode="tel"
        />
        <EnquiryLocation prefix={inputId} />
        <EnquiryArea id={`${inputId}-area`} />
        <Button disabled>Send enquiry</Button>
      </div>
    </Modal>
  );
}
