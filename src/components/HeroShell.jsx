import { motion } from "framer-motion";
import { NAVY } from "@/lib/brand";

export default function HeroShell({ children, title="What type of insurance are you looking for?", subtitle="Select a product to get started." }) {
  return (
    <div className="relative overflow-hidden" style={{ background: NAVY }}>
      <div className="relative max-w-6xl mx-auto px-6 py-10">
        <motion.div
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="mx-auto mb-6 w-fit border border-white/15 px-3 py-1 text-xs text-slate-300"
        >
          Licensed, multi-carrier brokerage
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.05 }}
          className="text-center text-3xl font-medium tracking-tight text-white"
        >
          {title}
        </motion.h1>
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.5, delay: 0.15 }}
          className="mt-2 text-center text-slate-300"
        >
          {subtitle}
        </motion.p>

        <div className="mt-8">{children}</div>
      </div>
    </div>
  );
}
