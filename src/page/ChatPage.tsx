import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import React, { useEffect, useRef, useState } from "react";
import Markdown from "react-markdown";
import remarkGfm from "remark-gfm";
import type { Message, OnSendMessage, RequestStatus } from "../utils/types";
import {
  getChatMessageHistory,
  postMessage,
} from "../services/zokouGemService";
import { useToken } from "../hooks/useToken";
import { useChat } from "../hooks/useChat";
import { Code } from "../components/Code";
import { PendingResponse } from "../components/PendingResponse";
import { FireKeepeRoundedImg } from "../components/FireKeeperRoundedImg";
export function ChatPage() {
  const [sidebarOpen, setSidebarOpen] = useState(window.innerWidth >= 768);
  const toogleOpen = () => {
    setSidebarOpen((prev) => !prev);
  };

  return (
    <div className="bg-background fixed flex h-screen w-screen pt-[env(safe-area-inset-top)] pb-[env(safe-area-inset-bottom)]">
      <HistorySideBar open={sidebarOpen} tooggleOpen={toogleOpen} />
      <div className="flex max-w-screen min-w-0 flex-1 flex-col px-5 pt-2">
        <Header toogleOpen={toogleOpen} />
        <DiscussionSide />
      </div>
    </div>
  );
}

function Header({ toogleOpen }: { toogleOpen: () => void }) {
  return (
    <div className="flex items-center">
      <button onClick={toogleOpen}>
        <svg
          xmlns="http://www.w3.org/2000/svg"
          fill="none"
          viewBox="0 0 24 24"
          strokeWidth={1.5}
          stroke="currentColor"
          className="size-6"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M3.75 6.75h16.5M3.75 12h16.5m-16.5 5.25h16.5"
          />
        </svg>
      </button>
      <div className="flex w-full items-center justify-center">
        <span className="uppercase">firekeeper-ai</span>
      </div>
    </div>
  );
}

function HistorySideBar({
  open,
  tooggleOpen,
}: {
  open: boolean;
  tooggleOpen: () => void;
}) {
  const {
    setChatId,
    chatHistory: history,
    historyRequestStatus: requestStatus,
  } = useChat();

  const { token } = useToken();

  return (
    <div
      className={`bg-sidebar text-sidebar-foreground fixed inset-0 z-99 flex h-full w-full flex-col gap-5 p-3 md:static md:w-65 ${open ? "ms-0" : "-ms-[100%] md:-ms-65"} transition-all duration-300`}
    >
      <div className="flex justify-end p-5 md:hidden">
        <button onClick={tooggleOpen}>
          <svg
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
            strokeWidth={1.5}
            stroke="currentColor"
            className="size-6"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M6 18 18 6M6 6l12 12"
            />
          </svg>
        </button>
      </div>
      <button
        className="text-primary-foreground bg-primary flex w-full items-center justify-between rounded-lg p-3 font-semibold disabled:opacity-55"
        disabled={requestStatus == "pending" && token != undefined}
        onClick={() => setChatId("new_chat")}
      >
        <span>New Chat</span> <span>+</span>
      </button>

      {token ? (
        <div className="flex flex-col gap-2 overflow-y-auto">
          {requestStatus == "pending" || !history ? (
            <>
              <PendingHistoyItem />
              <PendingHistoyItem />
            </>
          ) : requestStatus == "success" ? (
            history?.map((h) => (
              <HistroryItem id={h.id} title={h.title} key={h.id} />
            ))
          ) : (
            <></>
          )}
        </div>
      ) : (
        <div className="flex h-full w-full items-center justify-center">
          <div className="flex w-full flex-col gap-2">
            <div className="font-meduim text-center">
              Connectez vous pour sauvegarder les historiques de discussion
            </div>
            <button
              className="bg-secondary text-secondary-foreground w-full rounded-lg p-3 text-center"
              onClick={() =>
                (window.location.href =
                  import.meta.env.VITE_ENV_LOGIN_PAGE +
                  "?redirect=" +
                  window.location.href)
              }
            >
              Se connecter
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

function HistroryItem({ title, id }: { id: string; title: string }) {
  const { setChatId, chatId } = useChat();

  return (
    <button
      className={
        "text-secondary-foreground flex w-full items-center gap-2 rounded-lg p-3 font-medium" +
        " " +
        (id == chatId ? "bg-sidebar-primary" : "")
      }
      onClick={() => setChatId(id)}
    >
      <svg
        xmlns="http://www.w3.org/2000/svg"
        fill="none"
        viewBox="0 0 24 24"
        strokeWidth={1.5}
        stroke="currentColor"
        className="size-5"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M2.25 12.76c0 1.6 1.123 2.994 2.707 3.227 1.087.16 2.185.283 3.293.369V21l4.076-4.076a1.526 1.526 0 0 1 1.037-.443 48.282 48.282 0 0 0 5.68-.494c1.584-.233 2.707-1.626 2.707-3.228V6.741c0-1.602-1.123-2.995-2.707-3.228A48.394 48.394 0 0 0 12 3c-2.392 0-4.744.175-7.043.513C3.373 3.746 2.25 5.14 2.25 6.741v6.018Z"
        />
      </svg>

      <span className="truncate">{title}</span>
    </button>
  );
}

function PendingHistoyItem() {
  return (
    <button className="text-secondary-foreground flex h-12 w-full animate-pulse items-center gap-2 rounded-lg bg-gray-900 p-3 font-semibold">
      <svg
        xmlns="http://www.w3.org/2000/svg"
        fill="none"
        viewBox="0 0 24 24"
        strokeWidth={1.5}
        stroke="currentColor"
        className="size-5"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M2.25 12.76c0 1.6 1.123 2.994 2.707 3.227 1.087.16 2.185.283 3.293.369V21l4.076-4.076a1.526 1.526 0 0 1 1.037-.443 48.282 48.282 0 0 0 5.68-.494c1.584-.233 2.707-1.626 2.707-3.228V6.741c0-1.602-1.123-2.995-2.707-3.228A48.394 48.394 0 0 0 12 3c-2.392 0-4.744.175-7.043.513C3.373 3.746 2.25 5.14 2.25 6.741v6.018Z"
        />
      </svg>
    </button>
  );
}

function DiscussionSide() {
  const { token } = useToken();
  const { chatId, initNewChat, onNewChat, setChatId } = useChat();
  const [messages, setMessage] = useState<
    { from: "error" | "ai" | "user"; textContent: string }[]
  >([]);
  const ref = useRef<HTMLDivElement>(null);
  const queryClient = useQueryClient();

  // Load chat history
  const {
    status: fetchMessageHistoryStatus,
    data,
    isError,
  } = useQuery({
    queryKey: ["load-history-message", chatId],
    queryFn: () => getChatMessageHistory(chatId, token!),
    enabled: !!token && chatId.length > 0,
    refetchOnWindowFocus: false,
    staleTime: Infinity,
  });

  // Send Message
  const { mutate, status: postMessageRequestStatus } = useMutation({
    mutationFn: (props: {
      message: string;
      chatId?: string;
      history?: Message[];
    }) => postMessage(props, token),
    mutationKey: ["postMessage"],
  });

  function scrollToEnd() {
    setTimeout(() => {
      if (ref.current) {
        ref.current.scrollTop = ref.current.scrollHeight;
      }
    }, 0);
  }

  // Update Message on historyFetch
  useEffect(() => {
    if (data) {
      setMessage(data);
    }
  }, [data]);

  // On historyFetchError we goes to new chat or unlogged chatload
  if (isError || (!token && chatId.length > 0)) {
    setChatId("new_chat");
  }

  // Vider la liste des message a chaque new triger de chat
  useEffect(() => {
    const unSubscribe = onNewChat(() => {
      console.log("new chat initialised");
      setMessage([]);
    });
    return () => unSubscribe();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Handle send message
  const onSendMessage: OnSendMessage = ({ textContent, setTextContent }) => {
    if (!textContent || textContent.length == 0) return;
    const text = textContent;
    setTextContent("");
    setMessage((prev) => [...prev, { from: "user", textContent: text }]);
    mutate(
      {
        message: text,
        chatId: chatId.length > 0 ? chatId : undefined,
        history: !token ? data : undefined,
      },
      {
        onSuccess: (result) => {
          setMessage((prev) => [
            ...prev,
            { from: "ai", textContent: result.textContent },
          ]);

          const currentChat =
            chatId.length == 0 && result.chat ? result.chat.id : chatId;

          // Save in TansackQuery History
          queryClient.setQueryData<Message[]>(
            ["load-history-message", currentChat],
            (prev) => {
              if (!prev)
                return [
                  { from: "user", textContent: text },
                  { from: "ai", textContent: result.textContent },
                ];
              return [
                ...prev,
                { from: "user", textContent: text },
                { from: "ai", textContent: result.textContent },
              ];
            },
          );

          if (chatId.length == 0 && result.chat) {
            initNewChat(result.chat);
          }
        },
        onError: (error) => {
          setMessage((prev) => [
            ...prev,
            {
              from: "error",
              textContent: typeof error == "string" ? error : error.message,
            },
          ]);
        },
      },
    );
    if (ref.current) {
      console.log("scrolling");
      scrollToEnd();
    }
  };

  return (
    <div className="flex min-h-0 flex-1 flex-col overflow-auto pt-10" ref={ref}>
      <MessagesDiv
        messages={messages}
        historyRequestStatus={chatId ? fetchMessageHistoryStatus : "success"}
        awaitingModelResponse={postMessageRequestStatus == "pending"}
      />
      {/* Send Message button */}
      <Input
        onSendMessage={onSendMessage}
        cantSendMessage={postMessageRequestStatus == "pending"}
      />
    </div>
  );
}

function Input({
  onSendMessage,
  cantSendMessage,
}: {
  onSendMessage: OnSendMessage;
  cantSendMessage: boolean;
}) {
  const [textContent, setTextContent] = useState("");

  // Listen to keybard
  const onKeyBoardPress: React.KeyboardEventHandler<HTMLTextAreaElement> = (
    e,
  ) => {
    const key = e.key;
    if (key == "Enter" && !e.shiftKey) {
      e.preventDefault();
      e.stopPropagation();
      onSendMessage({ textContent, setTextContent });
    }
  };

  return (
    <div className="bg-background sticky bottom-0 py-2 pb-5 md:px-30">
      <div className="bg-input border-border flex w-full items-center gap-5 rounded-2xl border px-5 py-3">
        <textarea
          className="text-foreground placeholder:text-muted-foreground h-auto max-h-30 w-full resize-none border-none focus:outline-none"
          placeholder="Entrer votre message..."
          value={textContent}
          onInput={(e) => setTextContent(e.currentTarget.value)}
          onKeyDown={onKeyBoardPress}
        />
        <button
          className="bg-primary rounded-full p-2 disabled:opacity-55"
          onClick={() => onSendMessage({ textContent, setTextContent })}
          disabled={cantSendMessage}
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
            strokeWidth={1.5}
            stroke="currentColor"
            className="text-primary-foreground size-5"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M6 12 3.269 3.125A59.769 59.769 0 0 1 21.485 12 59.768 59.768 0 0 1 3.27 20.875L5.999 12Zm0 0h7.5"
            />
          </svg>
        </button>
      </div>
    </div>
  );
}

function MessagesDiv({
  messages,
  historyRequestStatus,
  awaitingModelResponse,
}: {
  messages: { from: "ai" | "user" | "error"; textContent: string }[];
  historyRequestStatus: RequestStatus;
  awaitingModelResponse: boolean;
}) {
  const messageDivRef = useRef<HTMLDivElement>(null);

  if (historyRequestStatus == "pending")
    return (
      <div className="flex flex-1 items-center justify-center pb-10">
        <FireKeepeRoundedImg className="flex size-20 animate-bounce items-center justify-center overflow-hidden rounded-full" />
      </div>
    );

  if (messages.length == 0)
    return (
      <div className="flex flex-1 items-center justify-center pb-10">
        <div className="flex flex-col items-center gap-5">
          <FireKeepeRoundedImg />
          <span className="text-secondary-foreground font-bold">
            Comment puis je vous aider ?
          </span>
        </div>
      </div>
    );
  return (
    <div
      className="mb-3 flex flex-1 flex-col gap-10 pb-10 md:px-30"
      ref={messageDivRef}
    >
      {messages.map((v, i) =>
        v.from == "ai" ? (
          <ZokouMessage text={v.textContent} key={i} />
        ) : v.from == "user" ? (
          <UserMessage text={v.textContent} key={i} />
        ) : (
          <ErrorShowCase text={v.textContent} />
        ),
      )}
      {awaitingModelResponse && (
        <div className="h-40">
          <PendingResponse />
        </div>
      )}
    </div>
  );
}

function UserMessage({ text }: { text: string }) {
  return (
    <div className="bg-primary text-primary-foreground max-w-1/2 self-end rounded-s-lg rounded-br-lg p-2">
      {text}
    </div>
  );
}

export function ZokouMessage({ text }: { text: string }) {
  return (
    <div className="prose prose-invert flex-1 wrap-break-word">
      <Markdown
        remarkPlugins={[remarkGfm]}
        components={{
          code({ className, children, ...props }) {
            const match = /language-(\w+)/.exec(className || "");

            // Inline code (`) → rendu en badge
            if (!match) {
              return (
                <span className="bg-secondary rounded px-1 py-0.5 font-mono text-xs">
                  {children}
                </span>
              );
            }

            // Bloc de code (```) → notre composant Code avec bouton Copy
            return (
              <Code language={match[1]} {...props}>
                {children}
              </Code>
            );
          },
          h1: ({ children }) => (
            <h1 className="mt-6 mb-3 text-xl font-bold">{children}</h1>
          ),
          h2: ({ children }) => (
            <h2 className="mt-5 mb-2 text-lg font-semibold">{children}</h2>
          ),
          p: ({ children }) => (
            <p className="mb-3 leading-relaxed">{children}</p>
          ),
          ul: ({ children }) => (
            <ul className="mb-4 ml-6 list-disc space-y-1">{children}</ul>
          ),
          ol: ({ children }) => (
            <ol className="mb-4 ml-6 list-decimal space-y-1">{children}</ol>
          ),
          li: ({ children }) => <li>{children}</li>,
          blockquote: ({ children }) => (
            <blockquote className="border-muted-foreground text-muted-foreground my-4 border-l-2 pl-4 italic">
              {children}
            </blockquote>
          ),
          table: ({ children }) => (
            <div className="my-4 w-full overflow-x-auto">
              <table className="border-border w-full border-collapse overflow-hidden rounded-xl border">
                {children}
              </table>
            </div>
          ),

          thead: ({ children }) => (
            <thead className="bg-muted">{children}</thead>
          ),

          tbody: ({ children }) => (
            <tbody className="divide-border divide-y">{children}</tbody>
          ),

          tr: ({ children }) => (
            <tr className="hover:bg-muted/50 transition-colors">{children}</tr>
          ),

          th: ({ children }) => (
            <th className="text-foreground px-4 py-2 text-left text-sm font-semibold">
              {children}
            </th>
          ),

          td: ({ children }) => (
            <td className="text-muted-foreground px-4 py-2 text-sm">
              {children}
            </td>
          ),
        }}
      >
        {text}
      </Markdown>
    </div>
  );
}

function ErrorShowCase({ text }: { text: string }) {
  return (
    <span className="w-fit max-w-[70%] rounded-lg border border-[#f5c6cb] bg-[#f8d7da] p-2 wrap-break-word text-[#721c24] italic">
      {text}
    </span>
  );
}
