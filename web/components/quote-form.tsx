"use client";

import { ArrowRight, CircleCheck } from "lucide-react";
import Image from "next/image";
import { useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import { browserApi } from "@/lib/api";
import { content } from "@/lib/content";
import { Button, Input } from "./ui";

const quickServices = [
  { id: "wall-panels", label: "Walls" },
  { id: "ceilings", label: "Ceilings" },
  { id: "wardrobes", label: "Wardrobes" },
  { id: "modular-kitchens", label: "Kitchen" },
  { id: "tv-units", label: "TV Units" },
  { id: "beds", label: "Beds" },
];

const defaultCities = [
  "Delhi", "Noida", "Greater Noida", "Gurugram", "Ghaziabad", "Faridabad",
];
const areaRanges = [
  "Up to 100 sq ft", "101–250 sq ft", "251–500 sq ft",
  "501–1,000 sq ft", "Over 1,000 sq ft", "Not sure yet",
];

function EnquiryChoice({
  id, name, label, placeholder, options, customLabel, maxLength, required,
}: {
  id: string;
  name: string;
  label: string;
  placeholder: string;
  options: readonly string[];
  customLabel: string;
  maxLength: number;
  required?: boolean;
}) {
  const [custom, setCustom] = useState(false);

  return (
    <div className="grid content-start gap-2">
      <label className="grid gap-1.5 text-sm font-bold" htmlFor={id}>
        {label}
        <select
          id={id}
          name={custom ? undefined : name}
          defaultValue=""
          onChange={(event) => setCustom(event.currentTarget.value === "__other__")}
          className="min-h-11 w-full rounded-card border border-foreground/25 bg-white px-3 font-medium"
          required={required}
        >
          <option value="" disabled={required}>{placeholder}</option>
          {options.map((option) => <option key={option} value={option}>{option}</option>)}
          <option value="__other__">Other</option>
        </select>
      </label>
      {custom && (
        <Input
          id={`${id}-other`}
          name={name}
          label={customLabel}
          minLength={2}
          maxLength={maxLength}
          autoComplete={name === "city" ? "address-level2" : undefined}
          required
        />
      )}
    </div>
  );
}

const designPrompts: Record<string, [string, string]> = {
  ceilings: ["Ceiling design type", "e.g. Layered cove or not sure"],
  "wall-panels": ["Panel style", "e.g. Fluted or not sure"],
  wardrobes: [
    "Door and storage configuration",
    "e.g. Sliding doors and drawers",
  ],
  beds: ["Bed size and storage", "e.g. Queen with drawers"],
  "modular-kitchens": ["Kitchen layout", "e.g. L-shaped or not sure"],
};

export function QuoteForm({
  category,
  project,
  visit = false,
  prefix = "quote",
  stepped = false,
  contact = false,
  cities = defaultCities,
}: {
  category?: string;
  project?: string;
  visit?: boolean;
  prefix?: string;
  stepped?: boolean;
  contact?: boolean;
  cities?: readonly string[];
}) {
  const requestId = useRef<string | null>(null);
  const pending = useRef(false);
  const [step, setStep] = useState(0);
  const [workType, setWorkType] = useState(category ?? "");
  const [showServices, setShowServices] = useState(
    !quickServices.some(({ id }) => id === category),
  );
  const stepHeading = useRef<HTMLOListElement>(null);
  const [status, setStatus] = useState<
    "idle" | "sending" | "success" | "error"
  >("idle");
  const [message, setMessage] = useState("");

  function moveStep(next: number) {
    setStep(next);
    requestAnimationFrame(() =>
      stepHeading.current?.focus({ preventScroll: true }),
    );
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (stepped && step < 2) {
      moveStep(step + 1);
      return;
    }
    if (pending.current || !browserApi) return;
    const payload = new FormData(event.currentTarget);
    if (stepped) {
      const context = [
        ["Room type", payload.get("room")],
        ["Preferred finish", payload.get("finish")],
        ["Design preference", payload.get("designPreference")],
      ]
        .filter(([, value]) => value)
        .map(([label, value]) => `${label}: ${value}`);
      payload.delete("room");
      payload.delete("finish");
      payload.delete("designPreference");
      payload.set(
        "message",
        [...context, payload.get("message")].filter(Boolean).join("\n"),
      );
    }
    if (contact) {
      const email = String(payload.get("email") ?? "").trim();
      payload.delete("email");
      if (email) {
        payload.set("message", [`Email: ${email}`, payload.get("message")].filter(Boolean).join("\n\n"));
      }
    }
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
      <div className="rounded-card border border-line bg-soft p-5" data-contact-success={contact || undefined}>
        <div role="status">
          {contact && (
            <p className="mb-2 flex items-center gap-2 font-bold">
              <CircleCheck size={22} className="shrink-0 text-action" aria-hidden />
              Thank you for sharing your project.
            </p>
          )}
          <p className={contact ? "text-sm" : "font-bold"}>{message}</p>
        </div>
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
      className={
        stepped
          ? "product-quote-form"
          : "grid gap-4 rounded-card border border-line bg-white p-4 md:p-6"
      }
    >
      {!browserApi && (
        <p className="rounded bg-soft p-3 text-sm">
          Enquiry submission is currently unavailable.
        </p>
      )}
      {stepped && (
        <ol
          ref={stepHeading}
          tabIndex={-1}
          className="product-quote-steps"
          aria-label="Quote steps"
        >
          {["Project Details", "Requirements", "Your Details"].map(
            (label, index) => (
              <li
                key={label}
                aria-current={step === index ? "step" : undefined}
              >
                <span>{index + 1}</span> {label}
              </li>
            ),
          )}
        </ol>
      )}
      <fieldset
        className="product-quote-fields"
        hidden={stepped && step !== 0}
        disabled={stepped && step < 2 && step !== 0}
      >
        {stepped && (
          <div className="product-quote-service">
            <p>Interior type</p>
            <div
              className="product-quote-service-options"
              role="group"
              aria-label="Interior type"
            >
              {quickServices.map(({ id, label }) => (
                <button
                  key={id}
                  type="button"
                  aria-pressed={!showServices && workType === id}
                  onClick={() => {
                    setWorkType(id);
                    setShowServices(false);
                  }}
                >
                  <Image
                    src={`/designs/quote/${id}.webp`}
                    alt=""
                    width={90}
                    height={54}
                  />{" "}
                  {label}
                </button>
              ))}
              <button
                type="button"
                aria-pressed={showServices}
                onClick={() => setShowServices(true)}
              >
                <Image
                  src="/designs/finishes.webp"
                  alt=""
                  width={90}
                  height={54}
                />{" "}
                Other
              </button>
            </div>
          </div>
        )}
        <label
          className={
            stepped && !showServices
              ? "hidden"
              : "grid gap-1.5 text-sm font-bold"
          }
        >
          {contact ? "Project type" : "Type of work"}
          <select
            name="workType"
            required
            value={workType}
            onChange={(event) => setWorkType(event.target.value)}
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
            <option value="multiple">{contact ? "Complete Interior Work" : "Multiple services"}</option>
            {contact && <option value="other">Other</option>}
          </select>
        </label>
        {stepped && (
          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              id={`${prefix}-room`}
              name="room"
              label="Room type"
              placeholder="e.g. Bedroom"
              maxLength={60}
            />
            <Input
              id={`${prefix}-area`}
              name="area"
              label="Approximate area (optional)"
              maxLength={80}
              placeholder="e.g. 120 sq ft"
            />
          </div>
        )}
        {stepped && (
          <Input
            id={`${prefix}-finish`}
            name="finish"
            label="Preferred PVC finish or colour"
            placeholder="e.g. Walnut"
            maxLength={70}
          />
        )}
      </fieldset>
      <fieldset
        className="product-quote-fields"
        hidden={stepped && step !== 1}
        disabled={stepped && step < 2 && step !== 1}
      >
        {stepped && designPrompts[workType] && (
          <Input
            id={`${prefix}-design-preference`}
            name="designPreference"
            label={designPrompts[workType][0]}
            placeholder={designPrompts[workType][1]}
            maxLength={40}
          />
        )}
        <label className="grid gap-1.5 text-sm font-bold">
          Project details (optional)
          <textarea
            name="message"
            rows={3}
            defaultValue={visit ? "I’d like to request a site visit." : ""}
            maxLength={contact ? 1790 : stepped ? 1750 : 2000}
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
      </fieldset>
      <fieldset
        className="product-quote-fields"
        style={!stepped ? { order: -1 } : undefined}
        hidden={stepped && step !== 2}
        disabled={stepped && step < 2}
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <Input
            id={`${prefix}-name`}
            name="name"
            label={contact ? "Full name" : "Name"}
            minLength={2}
            maxLength={90}
            autoComplete="name"
            required
          />
          <Input
            id={`${prefix}-phone`}
            name="phone"
            label={contact ? "Mobile number" : "Phone"}
            type="tel"
            minLength={7}
            maxLength={20}
            autoComplete="tel"
            required
          />
          {contact && (
            <Input
              id={`${prefix}-email`}
              name="email"
              label="Email address (optional)"
              type="email"
              maxLength={200}
              autoComplete="email"
            />
          )}
          {contact ? (
            <EnquiryChoice
              id={`${prefix}-city`}
              name="city"
              label="City or locality"
              placeholder="Select a city or locality"
              options={cities}
              customLabel="Enter your city or locality"
              maxLength={90}
              required
            />
          ) : (
            <Input
              id={`${prefix}-city`}
              name="city"
              label="City or locality"
              minLength={2}
              maxLength={90}
              autoComplete="address-level2"
              required
            />
          )}
          {contact && !stepped && (
            <EnquiryChoice
              id={`${prefix}-area`}
              name="area"
              label="Approximate area (optional)"
              placeholder="Select an area range"
              options={areaRanges}
              customLabel="Enter the approximate area"
              maxLength={80}
            />
          )}
          {!contact && !stepped && (
            <Input
              id={`${prefix}-area`}
              name="area"
              label="Approximate area (optional)"
              maxLength={80}
              placeholder="e.g. 120 sq ft"
            />
          )}
        </div>
      </fieldset>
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
      <div className={stepped ? "product-quote-actions" : undefined}>
        {stepped && step > 0 && (
          <button type="button" onClick={() => moveStep(step - 1)}>
            Back
          </button>
        )}
        <Button
          type="submit"
          disabled={
            (!stepped || step === 2) && (!browserApi || status === "sending")
          }
        >
          {stepped && step < 2
            ? step === 0
              ? "Next: Requirements"
              : "Next: Your Details"
            : status === "sending"
              ? "Sending…"
              : "Send enquiry"}
          {(stepped || contact) && <ArrowRight size={17} aria-hidden />}
        </Button>
      </div>
    </form>
  );
}
