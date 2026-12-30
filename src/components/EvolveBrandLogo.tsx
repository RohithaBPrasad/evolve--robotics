import { motion } from 'framer-motion';

export default function EvolveBrandLogo({ className = '', animate = false }: { className?: string; animate?: boolean }) {
  const image = (
    <div className={`flex items-center ${className}`}>
      <img
        src="/evolve-logo.png"
        alt="Evolve Robotics — deeply rooted"
        className="h-[54px] w-[170px] max-w-full object-contain"
      />
    </div>
  );
  if (!animate) return image;
  return (
    <motion.div
      initial={{ opacity: 0, y: -8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45 }}
    >
      {image}
    </motion.div>
  );
}
