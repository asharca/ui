"use client";

import { ReactionPicker } from "@/components/motion/reaction-picker";

export function ReactionPickerPreview() {
  return (
    <div className="pt-12">
      <ReactionPicker count={24} />
    </div>
  );
}
