"use client";

import { useEffect, useState } from "react";
import { Download, RefreshCw, X } from "lucide-react";
import { Button } from "@/components/ui/button";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

export function PwaRegister() {
  const [installEvent, setInstallEvent] = useState<BeforeInstallPromptEvent | null>(null);
  const [updateWaiting, setUpdateWaiting] = useState<ServiceWorker | null>(null);
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;

    const onBeforeInstall = (e: Event) => {
      e.preventDefault();
      setInstallEvent(e as BeforeInstallPromptEvent);
    };
    window.addEventListener("beforeinstallprompt", onBeforeInstall);

    if (process.env.NODE_ENV === "production" && "serviceWorker" in navigator) {
      navigator.serviceWorker
        .register("/sw.js")
        .then((reg) => {
          reg.addEventListener("updatefound", () => {
            const newWorker = reg.installing;
            if (!newWorker) return;
            newWorker.addEventListener("statechange", () => {
              if (newWorker.state === "installed" && navigator.serviceWorker.controller) {
                setUpdateWaiting(newWorker);
              }
            });
          });
        })
        .catch(() => undefined);
    }

    return () => {
      window.removeEventListener("beforeinstallprompt", onBeforeInstall);
    };
  }, []);

  if (updateWaiting) {
    return (
      <div className="fixed bottom-4 start-4 z-50 flex items-center gap-3 rounded-xl border border-sky-200 bg-white p-3 shadow-lg">
        <RefreshCw className="h-4 w-4 text-sky-700" />
        <span className="text-sm font-medium">يتوفر تحديث جديد للتطبيق</span>
        <Button
          size="sm"
          onClick={() => {
            updateWaiting.postMessage({ type: "SKIP_WAITING" });
            window.location.reload();
          }}
        >
          تحديث الآن
        </Button>
      </div>
    );
  }

  if (!installEvent || dismissed) return null;

  return (
    <div className="fixed bottom-4 start-4 z-50 flex items-center gap-3 rounded-xl border border-slate-200 bg-white p-3 shadow-lg">
      <Download className="h-4 w-4 text-[#0f4c81]" />
      <span className="text-sm font-medium">ثبّت منصة إديوفلو كتطبيق على جهازك</span>
      <Button
        size="sm"
        onClick={async () => {
          await installEvent.prompt();
          await installEvent.userChoice;
          setInstallEvent(null);
        }}
      >
        تثبيت
      </Button>
      <button
        type="button"
        aria-label="إغلاق"
        onClick={() => setDismissed(true)}
        className="text-slate-400 hover:text-slate-700"
      >
        <X className="h-4 w-4" />
      </button>
    </div>
  );
}
