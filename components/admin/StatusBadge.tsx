import { cn } from "@/lib/utils";

const STYLES: Record<string, string> = {
  PENDING: "border-amber-300 bg-amber-50 text-amber-800",
  PROCESSING: "border-sky-300 bg-sky-50 text-sky-800",
  SHIPPED: "border-indigo-300 bg-indigo-50 text-indigo-800",
  DELIVERED: "border-emerald-300 bg-emerald-50 text-emerald-800",
  CANCELLED: "border-red-200 bg-red-50 text-red-700",
};

export default function StatusBadge({ status }: { status: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center border px-2 py-0.5 text-[9px] font-bold uppercase tracking-[0.12em]",
        STYLES[status] ?? "border-obsidian/20 bg-white text-obsidian/60"
      )}
    >
      {status.toLowerCase()}
    </span>
  );
}
