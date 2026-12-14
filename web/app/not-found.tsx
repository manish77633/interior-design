import Link from "next/link";
import { buttonClass } from "@/components/ui";

export default function NotFound() {
  return (
    <main className="site-container py-16">
      <h1 className="text-3xl font-extrabold">Page unavailable</h1>
      <p className="mb-5 mt-2 text-sm text-muted">
        The link may have changed or the design may no longer be listed.
      </p>
      <Link href="/designs" className={buttonClass()}>
        Browse PVC Designs
      </Link>
    </main>
  );
}
