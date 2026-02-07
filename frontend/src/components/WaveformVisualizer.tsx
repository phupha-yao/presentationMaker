import { motion } from "framer-motion";

const WaveformVisualizer = () => {
  const bars = 24;

  return (
    <div className="flex items-center justify-center gap-[3px] h-8 px-4">
      {Array.from({ length: bars }).map((_, i) => (
        <motion.div
          key={i}
          className="w-[3px] rounded-full bg-primary/60"
          animate={{
            height: [4, Math.random() * 20 + 8, 4],
          }}
          transition={{
            duration: 0.6 + Math.random() * 0.4,
            repeat: Infinity,
            delay: i * 0.04,
            ease: "easeInOut",
          }}
        />
      ))}
    </div>
  );
};

export default WaveformVisualizer;
