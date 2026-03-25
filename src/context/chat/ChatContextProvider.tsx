import type React from "react";
import ChatContext from "./chatContext";
import { useEffect, useRef, useState } from "react";
import { useToken } from "../../hooks/useToken";
import { getHistory } from "../../services/zokouGemService";
import type { Chat } from "../../utils/types";
import { useQuery } from "@tanstack/react-query";

export function ChatContextProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const { token } = useToken();

  const [chatHistory, setChatHistory] = useState<Chat[] | null>(null);

  const [chatId, setChatId] = useState(
    window.location.pathname.replace("/", ""),
  );

  const onNewChatRef = useRef<(() => void)[]>([]);

  const { data: historyData, status: historyRequestStatus } = useQuery({
    queryFn: () => getHistory(token!),
    queryKey: ["getHistory"],
    enabled: !!token,
    refetchOnReconnect: true,
    refetchOnWindowFocus: false,
  });

  useEffect(() => {
    if (historyData) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setChatHistory(historyData);
    }
  }, [historyData]);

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
    const realId = id == "new_chat" ? "" : id;
    setChatId(realId);
    if (id == "new_chat") onNewChatRef.current.forEach((c) => c());
    window.history.pushState({}, "", window.location.origin + "/" + realId);
  };

  const initNewChat = (chat: Chat) => {
    setChatHistory((prev) => {
      if (prev == null) return [chat];
      return [chat, ...prev];
    });
    window.history.replaceState({}, "", window.location.origin + "/" + chat.id);
    window.document.title = chat.title;
    setChatId(chat.id);
  };

  const onNewChat = (call: () => void): (() => void) => {
    onNewChatRef.current.push(call);

    return () => {
      onNewChatRef.current = onNewChatRef.current.filter((c) => c !== call);
    };
  };

  //Update WebTitle
  useEffect(() => {
    if (chatId.length > 0 && chatHistory) {
      const currentChat = chatHistory.find((c) => c.id == chatId);
      if (currentChat) window.document.title = currentChat.title;
    } else {
      window.document.title = "New Chat";
    }
  }, [chatHistory, chatId]);

  return (
    <ChatContext.Provider
      value={{
        chatId,
        setChatId: updateChatId,
        chatHistory,
        historyRequestStatus,
        initNewChat,
        onNewChat,
      }}
    >
      {children}
    </ChatContext.Provider>
  );
}
