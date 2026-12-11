"use client";

import { ResendButton } from "@/components/motion/resend-button";

export function ResendButtonPreview() {
  return <ResendButton onResend={() => fetch("/api/otp/resend", { method: "POST" })} />;
}
