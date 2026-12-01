"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { toast } from "@/hooks/use-toast";

/** Copy text, swap the button label to "Copied" for 1.5s and confirm with a toast */
export function useCopy() {
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => () => {
    if (timer.current) clearTimeout(timer.current);
  }, []);

  const copy = useCallback(async (key: string, text: string, what: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      if (timer.current) clearTimeout(timer.current);
      timer.current = setTimeout(() => setCopiedKey(null), 1500);
      toast({ title: `${what} copied` });
    } catch {
      toast({ title: "Couldn't copy to the clipboard", description: "Select the text and copy it by hand.", variant: "destructive" });
    }
  }, []);

  return { copiedKey, copy };
}
