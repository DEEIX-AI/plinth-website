"use client";
import { createContext, useContext, type ReactNode } from "react";
import type { Messages } from "@/lib/messages";

// Only shared UI strings cross the root layout's client boundary.
type SharedMessages = Pick<Messages, "ui">;
const Context = createContext<SharedMessages | null>(null);
export function MessagesProvider({
  messages,
  children,
}: {
  messages: SharedMessages;
  children: ReactNode;
}) {
  return <Context.Provider value={messages}>{children}</Context.Provider>;
}
export function useMessages() {
  const messages = useContext(Context);
  if (!messages) throw new Error("Missing site messages");
  return messages;
}
