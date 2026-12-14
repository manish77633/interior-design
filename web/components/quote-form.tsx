"use client";

import { ArrowRight } from "lucide-react";
import { useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import { browserApi } from "@/lib/api";
import { content } from "@/lib/content";
import { Button, Input } from "./ui";

export function QuoteForm({
  category,
  project,
  visit = false,
  prefix = "quote",
}: {
  category?: string;
  project?: string;
  visit?: boolean;
  prefix?: string;
}) {
  const requestId = useRef<string | null>(null);
  const pending = useRef(false);
  const [status, setStatus] = useState<
    "idle" | "sending" | "success" | "error"
  >("idle");
  const [message, setMessage] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending.current || !browserApi) return;
    const payload = new FormData(event.currentTarget);
    const photos = payload
      .getAll("photos")
      .filter((file): file is File => file instanceof File && file.size > 0);
    if (
      photos.length > 3 ||
      photos.some(
        (file) =>
          file.size > 5 * 1024 * 1024 ||
          !["image/jpeg", "image/png", "image/webp"].includes(file.type),
      )
    ) {
      setStatus("error");
      setMessage(
        "Choose up to 3 JPEG, PNG or WebP images, each 5 MB or smaller.",
      );
      return;
    }
    payload.delete("photos");
    photos.forEach((photo) => payload.append("photos", photo));
    requestId.current ??= crypto.randomUUID();
    payload.set("requestId", requestId.current);
    setStatus("sending");
    pending.current = true;
    try {
      const response = await fetch(`${browserApi}/enquiries`, {
        method: "POST",
        body: payload,
        signal: AbortSignal.timeout(20_000),
      });
      const result = await response.json();
      if (!response.ok || !result.received)
        throw new Error(result.error || "Unable to send your enquiry.");
      setStatus("success");
      setMessage("Your enquiry has been received.");
    } catch (error) {
      setStatus("error");
      setMessage(
        error instanceof TypeError ||
          (error instanceof Error &&
            ["TimeoutError", "AbortError"].includes(error.name))
          ? "Couldn’t reach the enquiry service. Please try again."
          : error instanceof Error
            ? error.message
            : "Unable to send your enquiry. Please try again.",
      );
    } finally {
      pending.current = false;
    }
  }

  if (status === "success")
    return (
      <div className="rounded-card border border-line bg-soft p-5">
        <p role="status" className="font-bold">
          {message}
        </p>
        <Link
          href="/designs"
          className="mt-2 inline-flex min-h-10 items-center text-sm font-bold text-action"
        >
          Explore more designs{" "}
          <ArrowRight size={15} className="ml-1" aria-hidden />
        </Link>
      </div>
    );
  return (
    <form
      onSubmit={submit}
      className="grid gap-4 rounded-card border border-line bg-white p-4 md:p-6"
    >
      {!browserApi && (
        <p className="rounded bg-soft p-3 text-sm">
          Enquiry submission is currently unavailable.
        </p>
      )}
      <div className="grid gap-4 sm:grid-cols-2">
        <Input
          id={`${prefix}-name`}
          name="name"
          label="Name"
          minLength={2}
          maxLength={90}
          autoComplete="name"
          required
        />
        <Input
          id={`${prefix}-phone`}
          name="phone"
          label="Phone"
          type="tel"
          minLength={7}
          maxLength={20}
          autoComplete="tel"
          required
        />
        <Input
          id={`${prefix}-city`}
          name="city"
          label="City or locality"
          minLength={2}
          maxLength={90}
          autoComplete="address-level2"
          required
        />
        <Input
          id={`${prefix}-area`}
          name="area"
          label="Approximate area (optional)"
          maxLength={80}
          placeholder="e.g. 120 sq ft"
        />
      </div>
      <label className="grid gap-1.5 text-sm font-bold">
        Type of work
        <select
          name="workType"
          required
          defaultValue={category ?? ""}
          className="min-h-11 rounded-card border border-foreground/25 bg-white px-3 font-medium"
        >
          <option value="" disabled>
            Select a service
          </option>
          {category &&
            !content.navigation.services.some(
              (service) => service.id === category,
            ) && <option value={category}>{category}</option>}
          {content.navigation.services.map(({ id, name }) => (
            <option key={id} value={id}>
              {name}
            </option>
          ))}
          <option value="multiple">Multiple services</option>
        </select>
      </label>
      <label className="grid gap-1.5 text-sm font-bold">
        Project details (optional)
        <textarea
          name="message"
          rows={3}
          defaultValue={visit ? "I’d like to request a site visit." : ""}
          maxLength={2000}
          className="rounded-card border border-foreground/25 p-3 font-medium"
        />
      </label>
      <label className="grid gap-1.5 text-sm font-bold">
        Site photos (optional)
        <input
          name="photos"
          type="file"
          accept="image/jpeg,image/png,image/webp"
          multiple
          className="min-h-11 max-w-full text-xs file:mr-2 file:rounded-full file:border-0 file:bg-soft file:px-3 file:py-2"
        />
        <span className="text-xs font-medium text-muted">
          Up to 3 images, 5 MB each.
        </span>
      </label>
      <label className="hidden" aria-hidden>
        Website
        <input name="website" type="text" tabIndex={-1} autoComplete="off" />
      </label>
      {project && <input type="hidden" name="project" value={project} />}
      <p className="text-xs leading-relaxed text-muted">
        We use your details to respond to your enquiry.{" "}
        <Link href="/privacy" className="font-bold text-action">
          Privacy policy
        </Link>
      </p>
      {status === "error" && (
        <p role="alert" className="rounded bg-soft p-3 text-sm text-action">
          {message}
        </p>
      )}
      <Button type="submit" disabled={!browserApi || status === "sending"}>
        {status === "sending" ? "Sending…" : "Send enquiry"}
      </Button>
    </form>
  );
}
