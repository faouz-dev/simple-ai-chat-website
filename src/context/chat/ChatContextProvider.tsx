import type React from "react";
import ChatContext from "./chatContext";
import { useEffect, useState } from "react";

export function ChatContextProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [chatId, setChatId] = useState(
    window.location.pathname.replace("/", ""),
  );

  useEffect(() => {
    const handlePopState = () => {
      const path = window.location.pathname.replace("/", "");
      setChatId(path);
    };
    window.addEventListener("popstate", handlePopState);

    return () => {
      window.removeEventListener("popstate", handlePopState);
    };
  }, []);

  const updateChatId = (id: string) => {
    setChatId(id);
    window.history.pushState({}, "", window.location.origin + "/" + id);
  };

  return (
    <ChatContext.Provider value={{ chatId, setChatId: updateChatId }}>
      {children}
    </ChatContext.Provider>
  );
}
