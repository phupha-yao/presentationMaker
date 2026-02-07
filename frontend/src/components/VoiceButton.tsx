import { useState } from "react";
import { Mic, MicOff } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";

interface VoiceButtonProps {
  onToggle?: (active: boolean) => void;
  size?: "default" | "lg";
}

const VoiceButton = ({ onToggle, size = "default" }: VoiceButtonProps) => {
  const [active, setActive] = useState(false);

  const toggle = () => {
    const next = !active;
    setActive(next);
    onToggle?.(next);
  };

  const isLg = size === "lg";

  return (
    <div className="relative flex items-center justify-center">
      <AnimatePresence>
        {active && (
          <>
            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1.6, opacity: 0 }}
              exit={{ scale: 0.8, opacity: 0 }}
              transition={{ duration: 1.5, repeat: Infinity }}
              className={cn("absolute rounded-full bg-primary/20", isLg ? "w-28 h-28" : "w-14 h-14")}
            />
            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1.3, opacity: 0.15 }}
              exit={{ scale: 0.8, opacity: 0 }}
              transition={{ duration: 1.5, repeat: Infinity, delay: 0.3 }}
              className={cn("absolute rounded-full bg-primary/20", isLg ? "w-28 h-28" : "w-14 h-14")}
            />
          </>
        )}
      </AnimatePresence>
      <button
        onClick={toggle}
        className={cn(
          "relative z-10 flex items-center justify-center rounded-full transition-all duration-200",
          isLg ? "w-24 h-24" : "w-12 h-12",
          active
            ? "bg-primary text-primary-foreground shadow-lg shadow-primary/25"
            : "bg-secondary text-muted-foreground hover:bg-accent hover:text-foreground"
        )}
      >
        {active ? <Mic size={isLg ? 36 : 20} /> : <MicOff size={isLg ? 36 : 20} />}
      </button>
    </div>
  );
};

export default VoiceButton;
