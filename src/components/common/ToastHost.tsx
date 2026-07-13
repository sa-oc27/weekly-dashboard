import { AnimatePresence, motion } from "framer-motion";
import { useStore } from "../../store/useStore";
import { CheckCircle2, X } from "lucide-react";

export default function ToastHost() {
  const toasts = useStore((s) => s.toasts);
  const dismiss = useStore((s) => s.dismissToast);

  return (
    <div className="fixed bottom-4 right-4 z-[60] flex flex-col gap-2 w-[calc(100vw-2rem)] max-w-sm">
      <AnimatePresence>
        {toasts.map((t) => (
          <motion.div
            key={t.id}
            initial={{ opacity: 0, y: 12, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, x: 40 }}
            className="flex items-center gap-2.5 rounded-xl border border-hull-600 bg-hull-800 px-4 py-3 shadow-xl"
          >
            <CheckCircle2 size={16} className="text-foam-500 shrink-0" />
            <span className="text-sm text-fog-100 flex-1">{t.message}</span>
            {t.action && (
              <button
                onClick={() => {
                  t.action?.onClick();
                  dismiss(t.id);
                }}
                className="text-sm font-semibold text-brass-400 hover:text-brass-300 shrink-0"
              >
                {t.action.label}
              </button>
            )}
            <button onClick={() => dismiss(t.id)} className="text-fog-500 hover:text-fog-100 shrink-0">
              <X size={14} />
            </button>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
