"use client";

import { ArrowLeft } from "lucide-react";
import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { browserApi } from "@/lib/api";
import { Button, Input } from "./ui";

type Row = Record<string, unknown> & { id: string };
type Field = {
  name: string;
  title: string;
  type?: "number" | "boolean" | "date" | "long" | "json" | "image" | "select";
  options?: string[];
  relation?: "categories" | "projects";
  optional?: boolean;
};
const field = (
  name: string,
  title: string,
  type?: Field["type"],
  optional = false,
): Field => ({ name, title, type, optional });
const publish = field("published", "Published", "boolean");
const sort = field("sortOrder", "Sort order", "number");
const resources: Record<string, { title: string; fields: Field[] }> = {
  categories: {
    title: "Categories",
    fields: [
      field("name", "Name"),
      field("slug", "Slug"),
      field("description", "Description", "long"),
      field("imageUrl", "Image", "image", true),
      sort,
      publish,
    ],
  },
  projects: {
    title: "Designs",
    fields: [
      field("name", "Name"),
      field("slug", "Slug"),
      {
        name: "categoryId",
        title: "Category",
        type: "select",
        relation: "categories",
      },
      field("description", "Description", "long"),
      field("coverUrl", "Cover image", "image"),
      field("coverAlt", "Cover alt text"),
      field("startingPrice", "Starting price per sq ft (₹)", "number", true),
      field("specifications", "Specifications (JSON object)", "json", true),
      field("featured", "Featured", "boolean"),
      field("sample", "Concept / sample", "boolean"),
      publish,
    ],
  },
  "project-images": {
    title: "Design gallery images",
    fields: [
      {
        name: "projectId",
        title: "Design",
        type: "select",
        relation: "projects",
      },
      field("imageUrl", "Image", "image"),
      field("alt", "Alt text"),
      sort,
    ],
  },
  comparisons: {
    title: "Before & after",
    fields: [
      field("title", "Title"),
      {
        name: "category",
        title: "Category",
        type: "select",
        options: ["wall", "ceiling", "kitchen", "wardrobe"],
      },
      field("beforeUrl", "Before image", "image"),
      field("afterUrl", "After image", "image"),
      field(
        "sameSiteVerified",
        "Verified same site and camera angle",
        "boolean",
      ),
      publish,
    ],
  },
  banners: {
    title: "Banners",
    fields: [
      {
        name: "slot",
        title: "Placement",
        type: "select",
        options: ["hero", "offer"],
      },
      field("title", "Title"),
      field("subtitle", "Subtitle", "long", true),
      field("imageUrl", "Image", "image"),
      field("link", "Destination URL", undefined, true),
      field("endsAt", "Expires at (required for offers)", "date", true),
      sort,
      publish,
    ],
  },
  reviews: {
    title: "Reviews",
    fields: [
      field("name", "Customer name"),
      field("city", "City"),
      field("rating", "Stars (1–5)", "number"),
      field("text", "Review", "long"),
      field("imageUrl", "Photo", "image", true),
      field("reviewedAt", "Review date", "date"),
      field("verified", "Verified real customer review", "boolean"),
      publish,
    ],
  },
  faqs: {
    title: "FAQs",
    fields: [
      field("question", "Question"),
      field("answer", "Answer", "long"),
      sort,
      field("verified", "Answer verified", "boolean"),
      publish,
    ],
  },
  settings: {
    title: "Site settings",
    fields: [
      {
        name: "key",
        title: "Setting",
        type: "select",
        options: ["materialLogos", "videoUrl"],
      },
      field("value", "JSON value", "json"),
    ],
  },
};
const control =
  "min-h-11 rounded-card border border-foreground/25 bg-white px-3 font-medium";
const statusOptions = ["NEW", "CONTACTED", "QUOTED", "CLOSED"];

class RequestError extends Error {
  constructor(
    message: string,
    readonly status: number,
  ) {
    super(message);
  }
}

async function request<T>(path: string, options: RequestInit = {}) {
  const response = await fetch(`${browserApi}/admin/${path}`, {
    credentials: "include",
    ...options,
  });
  if (response.status === 204) return undefined as T;
  const result = await response.json();
  if (!response.ok)
    throw new RequestError(result.error ?? "Request failed.", response.status);
  return result as T;
}

const json = (method: string, body: unknown): RequestInit => ({
  method,
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify(body),
});
const errorMessage = (error: unknown) =>
  error instanceof Error ? error.message : "The request failed.";
const rowLabel = (row: Row) =>
  String(row.name ?? row.title ?? row.question ?? row.key ?? row.alt ?? row.id);

function ImageField({ spec, initial }: { spec: Field; initial: string }) {
  const [value, setValue] = useState(initial);
  const [message, setMessage] = useState("");
  return (
    <div className="grid gap-1.5 text-sm">
      <label className="grid gap-1.5 font-bold">
        {spec.title}
        <input
          name={spec.name}
          className={control}
          value={value}
          required={!spec.optional}
          onChange={(event) => setValue(event.target.value)}
        />
      </label>
      <label className="font-medium text-muted">
        Upload image
        <input
          type="file"
          className="ml-2 max-w-full text-xs"
          accept="image/jpeg,image/png,image/webp"
          onChange={async (event) => {
            const file = event.target.files?.[0];
            if (!file) return;
            setMessage("Uploading…");
            try {
              const data = new FormData();
              data.append("file", file);
              const result = await request<{ url: string }>("upload", {
                method: "POST",
                body: data,
              });
              setValue(result.url);
              setMessage(
                "Image uploaded. Save the record to publish the change.",
              );
            } catch (error) {
              setMessage(errorMessage(error));
            }
          }}
        />
      </label>
      {message && (
        <p role="status" className="text-xs text-muted">
          {message}
        </p>
      )}
    </div>
  );
}

function RecordEditor({
  resource,
  row,
  relations,
  submit,
}: {
  resource: string;
  row: Row | null;
  relations: Record<string, Row[]>;
  submit: (payload: Record<string, unknown>) => Promise<void>;
}) {
  const { title, fields } = resources[resource];
  const [busy, setBusy] = useState(false);
  const [failure, setFailure] = useState("");

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const values = new FormData(event.currentTarget);
    const payload: Record<string, unknown> = {};
    setBusy(true);
    setFailure("");
    try {
      for (const spec of fields) {
        const raw = String(values.get(spec.name) ?? "").trim();
        if (spec.type === "boolean") payload[spec.name] = raw === "on";
        else if (spec.type === "number")
          payload[spec.name] = raw ? Number(raw) : spec.optional ? null : 0;
        else if (spec.type === "date")
          payload[spec.name] = raw ? new Date(raw).toISOString() : null;
        else if (spec.type === "json") {
          if (raw) {
            try {
              payload[spec.name] = JSON.parse(raw);
            } catch {
              throw new Error(`${spec.title} must contain valid JSON.`);
            }
          }
        } else payload[spec.name] = raw || (spec.optional ? null : "");
      }
      await submit(payload);
    } catch (error) {
      setFailure(errorMessage(error));
    } finally {
      setBusy(false);
    }
  }

  return (
    <form
      onSubmit={save}
      className="grid gap-3 rounded-card border border-line p-4"
    >
      <h2 className="font-extrabold">
        {row ? `Edit ${rowLabel(row)}` : `New record · ${title}`}
      </h2>
      {resource === "settings" && (
        <p className="text-xs text-muted">
          Material logos use an array of name and url objects. A video URL uses
          a quoted string.
        </p>
      )}
      {fields.map((spec) => {
        const value = row?.[spec.name];
        const text = value == null ? "" : String(value);
        if (spec.type === "image")
          return <ImageField key={spec.name} spec={spec} initial={text} />;
        if (spec.type === "boolean")
          return (
            <label
              key={spec.name}
              className="flex items-center gap-2 text-sm font-bold"
            >
              <input
                name={spec.name}
                type="checkbox"
                defaultChecked={value === true}
              />{" "}
              {spec.title}
            </label>
          );
        if (spec.type === "select")
          return (
            <label key={spec.name} className="grid gap-1.5 text-sm font-bold">
              {spec.title}
              <select
                name={spec.name}
                className={control}
                defaultValue={text}
                required
              >
                <option value="" disabled>
                  Select
                </option>
                {spec.relation
                  ? (relations[spec.relation] ?? []).map((option) => (
                      <option key={option.id} value={option.id}>
                        {rowLabel(option)}
                      </option>
                    ))
                  : spec.options?.map((option) => (
                      <option key={option}>{option}</option>
                    ))}
              </select>
            </label>
          );
        if (spec.type === "long" || spec.type === "json")
          return (
            <label key={spec.name} className="grid gap-1.5 text-sm font-bold">
              {spec.title}
              <textarea
                name={spec.name}
                rows={3}
                className={`${control} p-2`}
                defaultValue={
                  spec.type === "json" && value != null
                    ? JSON.stringify(value, null, 2)
                    : text
                }
                required={!spec.optional}
              />
            </label>
          );
        return (
          <Input
            key={spec.name}
            id={`record-${spec.name}`}
            name={spec.name}
            label={spec.title}
            type={
              spec.type === "number"
                ? "number"
                : spec.type === "date"
                  ? "date"
                  : "text"
            }
            min={spec.type === "number" ? 0 : undefined}
            defaultValue={
              spec.type === "date"
                ? text.slice(0, 10)
                : text || (spec.name === "sortOrder" ? "0" : "")
            }
            required={!spec.optional}
          />
        );
      })}
      {failure && (
        <p role="alert" className="text-sm text-action">
          {failure}
        </p>
      )}
      <Button type="submit" disabled={busy}>
        {busy ? "Saving…" : "Save record"}
      </Button>
    </form>
  );
}

export function AdminPanel() {
  const [session, setSession] = useState<string | null | undefined>(undefined);
  const [section, setSection] = useState("dashboard");
  const [rows, setRows] = useState<Row[]>([]);
  const [relations, setRelations] = useState<Record<string, Row[]>>({});
  const [stats, setStats] = useState<Record<string, number>>({});
  const [selected, setSelected] = useState<Row | null>(null);
  const [editorKey, setEditorKey] = useState(0);
  const [revision, setRevision] = useState(0);
  const [status, setStatus] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!browserApi) return;
    let active = true;
    request<{ email: string }>("me")
      .then((user) => {
        if (active) setSession(user.email);
      })
      .catch((error) => {
        if (!active) return;
        setSession(null);
        if (!(error instanceof RequestError && error.status === 401))
          setStatus(errorMessage(error));
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!session) return;
    let active = true;
    const start = setTimeout(() => {
      if (active) setLoading(true);
    }, 0);
    async function load() {
      try {
        if (section === "dashboard") {
          const data = await request<Record<string, number>>(section);
          if (active) setStats(data);
        } else {
          const related = [
            ...new Set(
              resources[section]?.fields.flatMap((item) =>
                item.relation ? [item.relation] : [],
              ) ?? [],
            ),
          ];
          const [data, choices] = await Promise.all([
            request<Row[]>(section),
            Promise.all(
              related.map(
                async (key) => [key, await request<Row[]>(key)] as const,
              ),
            ),
          ]);
          if (active) {
            setRows(data);
            setRelations(Object.fromEntries(choices));
          }
        }
      } catch (error) {
        if (!active) return;
        if (error instanceof RequestError && error.status === 401)
          setSession(null);
        setStatus(errorMessage(error));
      } finally {
        clearTimeout(start);
        if (active) setLoading(false);
      }
    }
    void load();
    return () => {
      active = false;
      clearTimeout(start);
    };
  }, [session, section, revision]);

  async function signIn(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setLoading(true);
    setStatus("");
    try {
      const account = await request<{ email: string }>(
        "login",
        json("POST", {
          email: form.get("email"),
          password: form.get("password"),
        }),
      );
      setSession(account.email);
    } catch (error) {
      setStatus(errorMessage(error));
    } finally {
      setLoading(false);
    }
  }

  function switchTo(key: string) {
    setSection(key);
    setRows([]);
    setSelected(null);
    setStatus("");
    setLoading(true);
    setEditorKey((number) => number + 1);
  }

  async function update(path: string, options: RequestInit, message: string) {
    try {
      await request(path, options);
      setRevision((value) => value + 1);
      setStatus(message);
    } catch (error) {
      if (error instanceof RequestError && error.status === 401)
        setSession(null);
      setStatus(errorMessage(error));
      throw error;
    }
  }

  return (
    <>
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3 border-b border-line pb-4">
        <div>
          <Link href="/" className="text-xs font-bold text-action">
            <ArrowLeft size={14} className="mr-1 inline" aria-hidden /> Back to
            website
          </Link>
          <h1 className="text-2xl font-extrabold">Forma Admin</h1>
        </div>
        {session && (
          <Button
            variant="outline"
            onClick={async () => {
              try {
                await request("logout", { method: "POST" });
                setSession(null);
                setStatus("");
                setSection("dashboard");
                setSelected(null);
                setRows([]);
              } catch (error) {
                setStatus(errorMessage(error));
              }
            }}
          >
            Sign out
          </Button>
        )}
      </div>
      {!browserApi ? (
        <p>Connect the API to use the admin panel.</p>
      ) : session === undefined ? (
        <p role="status">Checking your session…</p>
      ) : !session ? (
        <form
          onSubmit={signIn}
          className="grid max-w-md gap-4 rounded-card border border-line p-5"
        >
          <h2 className="font-bold">Sign in</h2>
          <Input
            id="admin-email"
            name="email"
            label="Email"
            type="email"
            autoComplete="username"
            required
          />
          <Input
            id="admin-password"
            name="password"
            label="Password"
            type="password"
            autoComplete="current-password"
            required
          />
          {status && (
            <p role="alert" className="text-sm text-action">
              {status}
            </p>
          )}
          <Button type="submit" disabled={loading}>
            {loading ? "Signing in…" : "Sign in"}
          </Button>
        </form>
      ) : (
        <>
          <nav
            aria-label="Admin sections"
            className="mb-5 flex flex-wrap gap-2"
          >
            {[
              ["dashboard", "Dashboard"],
              ["enquiries", "Enquiries"],
              ...Object.entries(resources).map(([key, resource]) => [
                key,
                resource.title,
              ]),
            ].map(([key, title]) => (
              <Button
                key={key}
                variant={section === key ? "primary" : "outline"}
                onClick={() => switchTo(key)}
              >
                {title}
              </Button>
            ))}
          </nav>
          {status && (
            <p role="status" className="mb-4 rounded bg-soft p-3 text-sm">
              {status}
            </p>
          )}
          {loading && (
            <p role="status" className="mb-2 text-sm text-muted">
              Loading…
            </p>
          )}
          {section === "dashboard" && (
            <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
              {Object.entries({
                designs: "Designs",
                categories: "Categories",
                newEnquiries: "New enquiries",
                enquiries: "Total enquiries",
              }).map(([key, title]) => (
                <div
                  key={key}
                  className="rounded-card border border-line bg-panel p-4"
                >
                  <div className="text-xs font-bold text-muted">{title}</div>
                  <div className="mt-1 text-2xl font-extrabold">
                    {stats[key] ?? "—"}
                  </div>
                </div>
              ))}
            </div>
          )}
          {section === "enquiries" && (
            <div className="grid gap-3 md:grid-cols-2">
              {rows.map((row) => (
                <article
                  key={row.id}
                  className="rounded-card border border-line p-4 text-sm"
                >
                  <h2 className="font-extrabold">
                    {rowLabel(row)} · {String(row.city)}
                  </h2>
                  <p className="my-1">
                    {String(row.phone)} · {String(row.workType)}
                    {row.area ? ` · ${row.area}` : ""}
                  </p>
                  {typeof row.message === "string" && (
                    <p className="my-2 whitespace-pre-wrap">{row.message}</p>
                  )}
                  <div className="my-2 flex flex-wrap gap-3">
                    {Array.isArray(row.photos) &&
                      row.photos.map((file, index) => (
                        <a
                          key={file}
                          className="font-bold text-action"
                          href={`${browserApi}/admin/enquiries/${row.id}/photos/${encodeURIComponent(file)}`}
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          Photo {index + 1}
                        </a>
                      ))}
                  </div>
                  <label className="flex items-center gap-2 font-bold">
                    Status{" "}
                    <select
                      className={control}
                      value={String(row.status)}
                      onChange={(event) =>
                        void update(
                          `enquiries/${row.id}`,
                          json("PATCH", { status: event.target.value }),
                          "Enquiry updated.",
                        ).catch(() => {})
                      }
                    >
                      {statusOptions.map((option) => (
                        <option key={option}>{option}</option>
                      ))}
                    </select>
                  </label>
                </article>
              ))}
              {!loading && !rows.length && (
                <p className="text-sm text-muted">No enquiries yet.</p>
              )}
            </div>
          )}
          {resources[section] && (
            <div className="grid gap-5 lg:grid-cols-2">
              <div>
                <Button
                  variant="outline"
                  onClick={() => {
                    setSelected(null);
                    setEditorKey((key) => key + 1);
                  }}
                >
                  New record
                </Button>
                <ul className="mt-3 divide-y divide-line rounded-card border border-line">
                  {rows.map((row) => (
                    <li
                      className="flex items-center justify-between gap-3 p-2 text-sm"
                      key={row.id}
                    >
                      <button
                        className="min-h-10 text-left font-bold text-action"
                        onClick={() => {
                          setSelected(row);
                          setEditorKey((key) => key + 1);
                        }}
                      >
                        {rowLabel(row)}
                      </button>
                      <button
                        className="min-h-10 px-1 text-xs text-muted"
                        onClick={() => {
                          if (confirm(`Delete “${rowLabel(row)}”?`))
                            void update(
                              `${section}/${row.id}`,
                              { method: "DELETE" },
                              "Record deleted.",
                            )
                              .then(() => {
                                if (selected?.id === row.id) {
                                  setSelected(null);
                                  setEditorKey((key) => key + 1);
                                }
                              })
                              .catch(() => {});
                        }}
                      >
                        Delete
                      </button>
                    </li>
                  ))}
                </ul>
                {!loading && !rows.length && (
                  <p className="mt-3 text-sm text-muted">No records yet.</p>
                )}
              </div>
              <RecordEditor
                key={`${section}-${editorKey}`}
                resource={section}
                row={selected}
                relations={relations}
                submit={async (payload) => {
                  await update(
                    selected ? `${section}/${selected.id}` : section,
                    json(selected ? "PUT" : "POST", payload),
                    "Record saved.",
                  );
                  if (!selected) setEditorKey((key) => key + 1);
                }}
              />
            </div>
          )}
        </>
      )}
    </>
  );
}
