"use client";

import { useEffect, useRef, useState } from "react";
import { animate, useReducedMotion } from "motion/react";

export function CountUpNumber({ value }: { value: number }) {
  const [display, setDisplay] = useState(0);
  const hasAnimated = useRef(false);
  const shouldReduceMotion = useReducedMotion();

  useEffect(() => {
    if (hasAnimated.current || shouldReduceMotion) {
      hasAnimated.current = true;
      setDisplay(value);
      return;
    }
    hasAnimated.current = true;

    const controls = animate(0, value, {
      duration: 0.6,
      ease: "easeOut",
      onUpdate: (latest) => setDisplay(Math.round(latest)),
    });

    return () => controls.stop();
  }, [value, shouldReduceMotion]);

  return <>{display}</>;
}
