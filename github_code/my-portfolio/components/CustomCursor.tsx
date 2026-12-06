"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";

export default function CustomCursor() {
  const [mousePosition, setMousePosition] = useState({ x: -100, y: -100 });
  const [isHoveringInteractive, setIsHoveringInteractive] = useState(false);

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      setMousePosition({ x: e.clientX, y: e.clientY });

      const target = e.target as HTMLElement;
      const isInteractive = target.closest("a, button, input, textarea, [data-hover]");
      setIsHoveringInteractive(!!isInteractive);
    };

    window.addEventListener("mousemove", handleMouseMove);
    return () => window.removeEventListener("mousemove", handleMouseMove);
  }, []);

  return (
    <>
      {/* Εξωτερικός δακτύλιος (μεγαλώνει διακριτικά σε links/κουμπιά) */}
      <motion.div
        className="pointer-events-none fixed left-0 top-0 z-[9998] hidden md:block rounded-full"
        animate={{
          x: mousePosition.x - (isHoveringInteractive ? 28 : 18),
          y: mousePosition.y - (isHoveringInteractive ? 28 : 18),
          width: isHoveringInteractive ? 56 : 36,
          height: isHoveringInteractive ? 56 : 36,
        }}
        transition={{
          type: "spring",
          stiffness: 300,
          damping: 25,
          mass: 0.4,
        }}
        style={{
          backgroundColor: "#ffffff",
          mixBlendMode: "difference",
        }}
      />

      {/* Κεντρική τελεία */}
      <motion.div
        className="pointer-events-none fixed left-0 top-0 z-[9999] hidden md:block rounded-full bg-white"
        animate={{
          x: mousePosition.x - 2.5,
          y: mousePosition.y - 2.5,
        }}
        transition={{ type: "tween", ease: "linear", duration: 0 }}
        style={{
          width: 5,
          height: 5,
          mixBlendMode: "difference",
        }}
      />
    </>
  );
}