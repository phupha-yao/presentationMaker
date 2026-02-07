import { useState } from "react";
import { FileDown, Play, Layers } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import SlideCard, { type SlideData } from "./SlideCard";

const MOCK_SLIDES: SlideData[] = [
  {
    id: "1",
    title: "The Problem: A $4.2B Blind Spot",
    points: [
      "Enterprise teams waste 8+ hours per week on pitch preparation",
      "Generic templates lead to 73% lower engagement rates",
      "No tool connects narrative strategy with slide creation",
    ],
    speakerNotes: "Open with the McKinsey stat on time wasted in meeting prep. Let this sit for a beat.",
  },
  {
    id: "2",
    title: "Our Solution: AI-Powered Narrative Strategy",
    points: [
      "Conversational AI that thinks like a strategy consultant",
      "Real-time structure generation from unstructured input",
      "Built-in logic gap detection and argument strengthening",
    ],
    speakerNotes: "Demo the product here. Show the split-screen live. This is the wow moment.",
  },
  {
    id: "3",
    title: "Market Opportunity & Traction",
    points: [
      "TAM: $12.4B presentation software market",
      "2,400 beta users, 89% weekly retention",
      "NPS of 72 among enterprise users",
    ],
    hasLogicGap: true,
    logicGapNote: "The jump from beta users to enterprise NPS needs a bridge. How were enterprise users segmented from the broader beta pool?",
    speakerNotes: "Anticipate the question about how beta metrics translate to enterprise.",
  },
  {
    id: "4",
    title: "Business Model & Go-to-Market",
    points: [
      "SaaS: $29/mo individual, $199/mo team",
      "Bottom-up adoption within consulting & sales orgs",
      "Partnership pipeline with 3 major firms",
    ],
    speakerNotes: "Emphasize the land-and-expand motion. Individual users bring it into teams.",
  },
  {
    id: "5",
    title: "The Ask: $5M Series A",
    points: [
      "Hiring: Engineering (AI/ML), GTM leadership",
      "Product: Enterprise features, integrations",
      "18-month runway to $2M ARR milestone",
    ],
    hasLogicGap: true,
    logicGapNote: "The $5M ask vs. $2M ARR target implies a high burn rate. Consider adding a capital efficiency metric or milestone-based funding schedule.",
  },
];

interface BlueprintPanelProps {
  isLoading?: boolean;
  hasStarted?: boolean;
}

const BlueprintPanel = ({ isLoading, hasStarted }: BlueprintPanelProps) => {
  const [slides, setSlides] = useState<SlideData[]>(MOCK_SLIDES);

  const handleTitleChange = (id: string, newTitle: string) => {
    setSlides((prev) =>
      prev.map((s) => (s.id === id ? { ...s, title: newTitle } : s))
    );
  };

  return (
    <div className="flex flex-col h-full bg-surface-sunken">
      {/* Header — matches ChatPanel h-14 */}
      <div className="flex items-center justify-between px-6 h-14 border-b border-border bg-background">
        <div className="flex items-center gap-2">
          <Layers size={15} className="text-primary" />
          <h2 className="text-base font-serif font-semibold text-foreground leading-tight">Narrative Arc</h2>
          {hasStarted && slides.length > 0 && (
            <span className="text-[11px] font-sans-ui text-muted-foreground bg-secondary px-2 py-0.5 rounded-full ml-1">
              {slides.length} slides
            </span>
          )}
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto px-5 py-4">
        {!hasStarted ? (
          <div className="flex flex-col items-center justify-center h-full text-center px-8">
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="flex flex-col items-center"
            >
              <div className="w-12 h-12 rounded-xl bg-secondary flex items-center justify-center mb-4">
                <Layers size={22} className="text-muted-foreground/40" />
              </div>
              <p className="text-sm text-muted-foreground/70 font-sans-ui leading-relaxed max-w-[240px]">
                Start the conversation to generate your deck structure.
              </p>
            </motion.div>
          </div>
        ) : isLoading ? (
          <div className="space-y-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="rounded-lg border border-border bg-card p-3.5">
                <Skeleton className="h-3 w-12 mb-2.5" />
                <Skeleton className="h-4 w-3/4 mb-2.5" />
                <Skeleton className="h-3 w-full mb-1.5" />
                <Skeleton className="h-3 w-5/6" />
              </div>
            ))}
          </div>
        ) : (
          <div className="space-y-2.5">
            {slides.map((slide, i) => (
              <SlideCard
                key={slide.id}
                slide={slide}
                index={i}
                onTitleChange={handleTitleChange}
              />
            ))}
          </div>
        )}
      </div>

      {/* Action bar */}
      {hasStarted && !isLoading && (
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="px-5 py-3 border-t border-border bg-background"
        >
          <div className="flex gap-2.5">
            <Button size="sm" className="flex-1 gap-2 font-sans-ui text-xs h-9">
              <FileDown size={14} />
              Export to PowerPoint
            </Button>
            <Button variant="outline" size="sm" className="flex-1 gap-2 font-sans-ui text-xs h-9">
              <Play size={14} />
              Preview Slides
            </Button>
          </div>
        </motion.div>
      )}
    </div>
  );
};

export default BlueprintPanel;
