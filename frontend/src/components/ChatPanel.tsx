import { useState, useRef, useEffect } from "react";
import { Send, Zap } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import ChatMessage from "./ChatMessage";
import VoiceButton from "./VoiceButton";
import WaveformVisualizer from "./WaveformVisualizer";

interface Message {
  id: string;
  role: "user" | "ai";
  content: string;
}

interface ChatPanelProps {
  onUserMessage?: () => void;
}

const ChatPanel = ({ onUserMessage }: ChatPanelProps) => {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "1",
      role: "ai",
      content: "I'm ready. Tell me what you're pitching, or just start ranting.",
    },
  ]);
  const [input, setInput] = useState("");
  const [isRecording, setIsRecording] = useState(false);
  const [rantMode, setRantMode] = useState(false);
  const [isThinking, setIsThinking] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages]);

  const sendMessage = () => {
    if (!input.trim()) return;
    const userMsg: Message = { id: Date.now().toString(), role: "user", content: input };
    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setIsThinking(true);
    onUserMessage?.();

    setTimeout(() => {
      const aiResponses = [
        "Interesting angle. Who's the primary audience for this pitch? Investors, clients, or internal stakeholders?",
        "I'm seeing a strong narrative thread here. Let me structure that into a problem-solution arc. What's the single biggest pain point you're solving?",
        "Good. Now let's sharpen the value proposition. Can you quantify the impact — revenue, time saved, market size?",
        "I've added a new slide for your competitive landscape. What are the 2-3 alternatives your audience is already considering?",
      ];
      const aiMsg: Message = {
        id: (Date.now() + 1).toString(),
        role: "ai",
        content: aiResponses[Math.floor(Math.random() * aiResponses.length)],
      };
      setMessages((prev) => [...prev, aiMsg]);
      setIsThinking(false);
    }, 2000);
  };

  const statusText = isRecording ? "Listening..." : isThinking ? "Analyzing..." : "Ready";
  const statusColor = isRecording
    ? "bg-success"
    : isThinking
    ? "bg-warning"
    : "bg-muted-foreground/30";

  return (
    <div className="flex flex-col h-full bg-background">
      {/* Header */}
      <div className="flex items-center justify-between px-6 h-14 border-b border-border">
        <div>
          <h2 className="text-base font-serif font-semibold text-foreground leading-tight">Strategy Session</h2>
          <div className="flex items-center gap-1.5 mt-0.5">
            <span className={`w-1.5 h-1.5 rounded-full ${statusColor} transition-colors`} />
            <span className="text-[11px] text-muted-foreground font-sans-ui">{statusText}</span>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Zap size={13} className="text-muted-foreground/60" />
          <Label htmlFor="rant" className="text-[11px] text-muted-foreground font-sans-ui cursor-pointer select-none">
            Rant Mode
          </Label>
          <Switch
            id="rant"
            checked={rantMode}
            onCheckedChange={setRantMode}
            className="data-[state=checked]:bg-primary scale-90"
          />
        </div>
      </div>

      {rantMode ? (
        <div className="flex-1 flex flex-col items-center justify-center gap-5">
          <VoiceButton onToggle={setIsRecording} size="lg" />
          <AnimatePresence>
            {isRecording && (
              <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 8 }}
              >
                <WaveformVisualizer />
              </motion.div>
            )}
          </AnimatePresence>
          <p className="text-xs text-muted-foreground font-sans-ui">
            {isRecording ? "Listening... just keep going." : "Tap to start ranting."}
          </p>
        </div>
      ) : (
        <>
          {/* Messages */}
          <div ref={scrollRef} className="flex-1 overflow-y-auto px-5 py-4">
            {messages.map((msg) => (
              <ChatMessage key={msg.id} role={msg.role} content={msg.content} />
            ))}
            <AnimatePresence>
              {isThinking && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="flex gap-1.5 px-3 py-3"
                >
                  {[0, 1, 2].map((i) => (
                    <motion.div
                      key={i}
                      className="w-1.5 h-1.5 rounded-full bg-muted-foreground/40"
                      animate={{ opacity: [0.3, 1, 0.3] }}
                      transition={{ duration: 1, repeat: Infinity, delay: i * 0.2 }}
                    />
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Waveform */}
          <AnimatePresence>
            {isRecording && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: "auto", opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                className="border-t border-border bg-surface-sunken"
              >
                <div className="py-3">
                  <WaveformVisualizer />
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Input */}
          <div className="px-5 py-3 border-t border-border">
            <div className="flex items-center gap-2.5">
              <VoiceButton onToggle={setIsRecording} />
              <div className="flex-1 relative">
                <Input
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && sendMessage()}
                  placeholder="Type your message..."
                  className="pr-10 bg-secondary border-0 text-sm font-sans-ui placeholder:text-muted-foreground/50 h-10"
                />
                <button
                  onClick={sendMessage}
                  disabled={!input.trim()}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-primary disabled:opacity-25 transition-colors"
                >
                  <Send size={15} />
                </button>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default ChatPanel;
