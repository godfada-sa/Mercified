import type { Metadata } from "next";
import AdminSidebar from "@/components/admin/AdminSidebar";
import { requireAdmin } from "@/lib/auth";

export const metadata: Metadata = {
  title: {
    default: "Admin",
    template: "%s · MERCIFIED Admin",
  },
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const session = await requireAdmin();

  return (
    <div className="min-h-screen bg-[#F5F4F1]">
      <AdminSidebar name={session.name} email={session.email} />
      <div className="lg:pl-64">
        <div className="mx-auto max-w-[1400px] px-5 pb-20 pt-20 sm:px-8 lg:pt-10">{children}</div>
      </div>
    </div>
  );
}
