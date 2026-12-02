import { BadgeContext } from "@/contexts/BadgeContext";
import { useContext } from "react";

export function useBadge() {
  const context = useContext(BadgeContext);

  if (!context) {
    throw new Error("useBadge doit être utilisé à l'intérieur de Provider");
  }
  return context;
}
