"use client";

import { setChatOpen } from "@/lib/chat-store";

interface OpenChatButtonProps {
  className?: string;
  children: React.ReactNode;
}

export function OpenChatButton({ className, children }: OpenChatButtonProps) {
  return (
    <button type="button" onClick={() => setChatOpen(true)} className={className}>
      {children}
    </button>
  );
}
