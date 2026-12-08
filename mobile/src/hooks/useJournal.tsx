import { JournalContext } from "@/contexts/JournalContext";
import { useContext } from "react";

export function useJournal() {
  const context = useContext(JournalContext);

  if (!context) {
    throw new Error("useJournal doit être utilisé à l'intérieur de Provider");
  }
  return context;
}
