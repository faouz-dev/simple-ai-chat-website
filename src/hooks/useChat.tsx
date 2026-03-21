import { useContext } from "react";
import chatContext from "../context/chat/chatContext";

export function useChat() {
  const context = useContext(chatContext);
  if (context == undefined) throw new Error("Chat Context in undefined");
  return context;
}
