"use client";

import { AnimatePresence, motion } from "framer-motion";
import { X } from "lucide-react";
import { SIZES } from "@/lib/utils";

const ROWS = [
  { size: "XS", chest: "32–34", waist: "24–26", hip: "34–36" },
  { size: "S", chest: "35–37", waist: "27–29", hip: "37–39" },
  { size: "M", chest: "38–40", waist: "30–32", hip: "40–42" },
  { size: "L", chest: "41–43", waist: "33–35", hip: "43–45" },
  { size: "XL", chest: "44–46", waist: "36–38", hip: "46–48" },
  { size: "XXL", chest: "47–49", waist: "39–41", hip: "49–51" },
];

export default function SizeGuideModal({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-[85] flex items-center justify-center p-4">
          <motion.button
            type="button"
            aria-label="Close size guide"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-obsidian/70 backdrop-blur-sm"
          />
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.98 }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            className="relative w-full max-w-2xl bg-bone p-7 text-obsidian shadow-2xl sm:p-9"
          >
            <div className="flex items-start justify-between gap-6">
              <div>
                <p className="eyebrow text-obsidian/45">Size guide</p>
                <h2 className="mt-2 font-display text-2xl font-extrabold uppercase tracking-tight">
                  Body measurements (inches)
                </h2>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close"
                className="grid h-9 w-9 shrink-0 place-items-center border border-obsidian/15 hover:border-obsidian"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-6 overflow-x-auto">
              <table className="w-full min-w-[420px] border-collapse text-left">
                <thead>
                  <tr className="border-b border-obsidian/20">
                    {["Size", "Chest", "Waist", "Hip"].map((head) => (
                      <th
                        key={head}
                        className="pb-2.5 pr-4 text-[10px] font-semibold uppercase tracking-[0.16em] text-obsidian/45"
                      >
                        {head}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {ROWS.map((row) => (
                    <tr key={row.size} className="border-b border-obsidian/10">
                      <td className="py-2.5 pr-4 font-display text-sm font-bold">{row.size}</td>
                      <td className="py-2.5 pr-4 text-sm tabular text-obsidian/65">{row.chest}"</td>
                      <td className="py-2.5 pr-4 text-sm tabular text-obsidian/65">{row.waist}"</td>
                      <td className="py-2.5 pr-4 text-sm tabular text-obsidian/65">{row.hip}"</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <p className="mt-4 text-[11px] leading-relaxed text-obsidian/45">
              Sets run true to size with a relaxed shoulder. Available: {SIZES.join(" · ")}. Between
              sizes? Take the larger for drape, the smaller for a sculpted line.
            </p>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
