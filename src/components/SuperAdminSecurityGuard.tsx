import { useEffect, useRef } from "react";
import { useCustomAuth } from "@/hooks/useCustomAuth";
import { useToast } from "@/hooks/use-toast";

// Auto-logout super admins after 30 minutes of inactivity
export function SuperAdminSecurityGuard() {
  const { user, signOut } = useCustomAuth();
  const { toast } = useToast();
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    if (user?.role !== "super_admin") return;

    const INACTIVITY_MS = 30 * 60 * 1000; // 30 minutes

    const resetTimer = () => {
      if (timerRef.current) window.clearTimeout(timerRef.current);
      timerRef.current = window.setTimeout(async () => {
        toast({
          title: "Session Ended",
          description: "You were logged out due to 30 minutes of inactivity.",
        });
        await signOut();
      }, INACTIVITY_MS);
    };

    const events = ["mousemove", "keydown", "scroll", "touchstart"] as const;
    events.forEach((evt) => window.addEventListener(evt, resetTimer, { passive: true }));
    resetTimer();

    return () => {
      if (timerRef.current) window.clearTimeout(timerRef.current);
      events.forEach((evt) => window.removeEventListener(evt, resetTimer));
    };
  }, [user?.role, signOut, toast]);

  return null;
}
