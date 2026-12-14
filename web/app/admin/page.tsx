import type { Metadata } from "next";
import { AdminPanel } from "@/components/admin-panel";

export const metadata: Metadata = {
  title: "Admin",
  robots: { index: false, follow: false },
};
export default function AdminPage() {
  return (
    <main className="site-container py-8">
      <AdminPanel />
    </main>
  );
}
