import { useState, useCallback } from "react";
import { ResizablePanelGroup, ResizablePanel, ResizableHandle } from "@/components/ui/resizable";
import ChatPanel from "@/components/ChatPanel";
import BlueprintPanel from "@/components/BlueprintPanel";

const Index = () => {
  const [hasStarted, setHasStarted] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const handleUserMessage = useCallback(() => {
    if (!hasStarted) {
      setHasStarted(true);
      setIsLoading(true);
      setTimeout(() => setIsLoading(false), 2200);
    } else {
      setIsLoading(true);
      setTimeout(() => setIsLoading(false), 1500);
    }
  }, [hasStarted]);

  return (
    <div className="h-screen w-screen overflow-hidden bg-background">
      {/* Top bar */}
      <header className="flex items-center h-12 px-6 border-b border-border bg-background">
        <div className="flex items-center gap-2">
          <span className="font-serif text-base font-bold text-foreground tracking-tight">Ghostwriter</span>
          <span className="text-[10px] font-sans-ui font-medium text-primary bg-primary/10 px-1.5 py-0.5 rounded">
            BETA
          </span>
        </div>
      </header>

      {/* Split panels */}
      <div className="h-[calc(100vh-48px)]">
        <ResizablePanelGroup direction="horizontal">
          <ResizablePanel defaultSize={50} minSize={30}>
            <ChatPanel onUserMessage={handleUserMessage} />
          </ResizablePanel>
          <ResizableHandle withHandle className="bg-border" />
          <ResizablePanel defaultSize={50} minSize={30}>
            <BlueprintPanel isLoading={isLoading} hasStarted={hasStarted} />
          </ResizablePanel>
        </ResizablePanelGroup>
      </div>
    </div>
  );
};

export default Index;
