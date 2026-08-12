"use client"

import { useTheme } from "next-themes"
import { Toaster as Sonner, toast } from "sonner";
import { CircleCheckIcon, InfoIcon, TriangleAlertIcon, OctagonXIcon, Loader2Icon } from "lucide-react"

// Patch toast.error to suppress plan expiration and limit toast notifications
if (typeof window !== "undefined" && !toast.originalError) {
  toast.originalError = toast.error;
  toast.error = (message, options) => {
    if (message) {
      const msgStr = typeof message === "string" ? message : String(message);
      const cleanMsg = msgStr.toLowerCase();
      if (
        cleanMsg.includes("trial plan has expired") ||
        cleanMsg.includes("trial has expired") ||
        cleanMsg.includes("plan has expired") ||
        cleanMsg.includes("plan limit reached")
      ) {
        console.log("Ignoring plan expiry/limit toast error:", message);
        return null;
      }
    }
    return toast.originalError(message, options);
  };
}

const Toaster = ({
  ...props
}) => {
  const { theme = "system" } = useTheme()

  return (
    <Sonner
      theme={theme}
      className="toaster group"
      position="top-right"
      richColors
      icons={{
        success: (
          <CircleCheckIcon className="size-4" />
        ),
        info: (
          <InfoIcon className="size-4" />
        ),
        warning: (
          <TriangleAlertIcon className="size-4" />
        ),
        error: (
          <OctagonXIcon className="size-4" />
        ),
        loading: (
          <Loader2Icon className="size-4 animate-spin" />
        ),
      }}
      style={
        {
          "--normal-bg": "var(--popover)",
          "--normal-text": "var(--popover-foreground)",
          "--normal-border": "var(--border)",
          "--border-radius": "var(--radius)"
        }
      }
      toastOptions={{
        classNames: {
          toast: "cn-toast",
        },
      }}
      {...props} />
  );
}

export { Toaster }
