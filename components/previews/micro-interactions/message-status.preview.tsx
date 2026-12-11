"use client";

import { MessageStatus } from "@/components/motion/message-status";

export function MessageStatusPreview() {
  return <MessageStatus status="delivered" showLabel />;
}
