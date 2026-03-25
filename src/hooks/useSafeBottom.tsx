// React hook pour gérer le padding bottom sur mobile
import { useEffect, useState } from "react";

export function useSafeBottom() {
  const [bottom, setBottom] = useState(0);

  useEffect(() => {
    function updatePadding() {
      const vh = window.innerHeight; // hauteur visible
      const oh = window.outerHeight; // hauteur totale
      const safeBottom = Math.max(0, oh - vh); // espace caché par la barre
      setBottom(safeBottom);
    }

    window.addEventListener("resize", updatePadding);
    updatePadding();
    return () => window.removeEventListener("resize", updatePadding);
  }, []);

  return bottom;
}
