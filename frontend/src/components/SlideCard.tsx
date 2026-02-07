import { useState } from "react";
import { AlertTriangle, GripVertical, ChevronDown, ChevronUp } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";

export interface SlideData {
  id: string;
  title: string;
  points: string[];
  hasLogicGap?: boolean;
  logicGapNote?: string;
  speakerNotes?: string;
}

interface SlideCardProps {
  slide: SlideData;
  index: number;
  onTitleChange?: (id: string, title: string) => void;
}

const SlideCard = ({ slide, index, onTitleChange }: SlideCardProps) => {
  const [expanded, setExpanded] = useState(false);
  const [title, setTitle] = useState(slide.title);

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2, delay: index * 0.04 }}
      className={cn(
        "group relative rounded-lg border bg-card transition-all duration-200",
        expanded
          ? "border-primary/20 shadow-sm ring-1 ring-primary/5"
          : "border-border hover:border-border hover:shadow-sm"
      )}
    >
      <div className="flex items-start gap-2.5 p-3.5">
        {/* Drag handle */}
        <div className="mt-1 cursor-grab text-muted-foreground/30 hover:text-muted-foreground/60 transition-colors">
          <GripVertical size={14} />
        </div>

        <div className="flex-1 min-w-0">
          {/* Slide number + logic gap badge */}
          <div className="flex items-center gap-2 mb-1.5">
            <span className="text-[10px] font-sans-ui font-semibold text-primary/80 bg-primary/8 px-1.5 py-0.5 rounded tabular-nums">
              {String(index + 1).padStart(2, "0")}
            </span>
            {slide.hasLogicGap && (
              <span className="flex items-center gap-1 text-[10px] font-sans-ui font-medium text-warning bg-warning/10 px-1.5 py-0.5 rounded">
                <AlertTriangle size={9} />
                Logic Gap
              </span>
            )}
          </div>

          {/* Editable title */}
          <input
            value={title}
            onChange={(e) => {
              setTitle(e.target.value);
              onTitleChange?.(slide.id, e.target.value);
            }}
            className="w-full text-[13px] font-serif font-semibold text-foreground bg-transparent border-0 outline-none p-0 mb-2 focus:text-primary transition-colors"
          />

          {/* Key points */}
          <ul className="space-y-1.5">
            {slide.points.map((point, i) => (
              <li key={i} className="flex items-start gap-2 text-xs text-muted-foreground font-sans-ui leading-relaxed">
                <span className="mt-[7px] w-1 h-1 rounded-full bg-muted-foreground/30 shrink-0" />
                {point}
              </li>
            ))}
          </ul>

          {/* Expand toggle */}
          <button
            onClick={() => setExpanded(!expanded)}
            className="flex items-center gap-1 mt-2.5 text-[11px] font-sans-ui text-muted-foreground/60 hover:text-muted-foreground transition-colors"
          >
            {expanded ? <ChevronUp size={11} /> : <ChevronDown size={11} />}
            {expanded ? "Hide details" : "Speaker notes"}
          </button>

          {/* Expanded details */}
          <AnimatePresence>
            {expanded && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: "auto", opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.2 }}
                className="overflow-hidden"
              >
                <div className="mt-2.5 pt-2.5 border-t border-border">
                  {slide.hasLogicGap && slide.logicGapNote && (
                    <div className="mb-2.5 p-2.5 rounded-md bg-warning/5 border border-warning/15">
                      <p className="text-[11px] font-sans-ui text-warning leading-relaxed">
                        <AlertTriangle size={10} className="inline mr-1 -mt-0.5" />
                        {slide.logicGapNote}
                      </p>
                    </div>
                  )}
                  <p className="text-xs text-muted-foreground/80 font-sans-ui italic leading-relaxed">
                    {slide.speakerNotes || "No speaker notes yet. Click to add."}
                  </p>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </motion.div>
  );
};

export default SlideCard;
