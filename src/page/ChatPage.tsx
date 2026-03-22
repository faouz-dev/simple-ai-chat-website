import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useRef, useState } from "react";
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
export function ChatPage() {
  const { token } = useToken();

  return (
    <div className="bg-background fixed flex h-screen w-screen">
      <HistorySideBar />
      <div className="flex min-w-0 flex-1 flex-col px-5 pt-2">
        <Header />
        <DiscussionSide />
      </div>
      {!token && (
        <div className="fixed inset-0 flex h-screen w-screen items-center justify-center bg-black/55">
          <div className="border-primary bg-background flex w-80 flex-col items-center gap-10 rounded-4xl border-2 p-10 text-center">
            <span className="text-foreground font-bold">
              Please Login to an account
            </span>
            <a
              className="bg-primary text-primary-foreground w-full rounded-2xl p-3 font-bold"
              href={
                "http://localhost:3000/login?redirect=" + window.location.href
              }
            >
              Login
            </a>
          </div>
        </div>
      )}
    </div>
  );
}

function Header() {
  return (
    <div className="flex items-center justify-between">
      <span>=</span>
      <span className="uppercase">zokou-gem</span>
      <span>...</span>
    </div>
  );
}

function HistorySideBar() {
  const {
    setChatId,
    chatHistory: history,
    historyRequestStatus: requestStatus,
  } = useChat();

  return (
    <div className="bg-sidebar text-sidebar-foreground fixed inset-0 ms-[-100%] flex h-full w-full flex-col gap-5 p-3 md:static md:ms-0 md:w-65">
      <button
        className="text-primary-foreground bg-primary flex w-full items-center justify-between rounded-lg p-3 font-semibold disabled:opacity-55"
        disabled={requestStatus == "pending"}
        onClick={() => setChatId("new_chat")}
      >
        <span>New Chat</span> <span>+</span>
      </button>

      <div className="flex flex-col gap-2">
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

      <span>{title}</span>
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
  const { chatId, initNewChat, onNewChat } = useChat();
  const [messages, setMessage] = useState<Message[]>([]);
  const ref = useRef<HTMLDivElement>(null);
  const queryClient = useQueryClient();

  // Load chat history
  const { status: fetchMessageHistoryStatus, data } = useQuery({
    queryKey: ["load-history-message", chatId],
    queryFn: () => getChatMessageHistory(chatId, token!),
    enabled: !!token && chatId.length > 0,
    refetchOnWindowFocus: false,
    staleTime: Infinity,
  });

  // Send Message
  const { mutate, status: postMessageRequestStatus } = useMutation({
    mutationFn: (props: { message: string; chatId?: string }) =>
      postMessage(props, token!),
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
      scrollToEnd();
    }
  }, [data]);

  // Vider la liste des message a chaque new triger de chat
  useEffect(() => {
    const unSubscribe = onNewChat(() => setMessage([]));
    return unSubscribe();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Handle send message
  const onSendMessage: OnSendMessage = ({ textContent, setTextContent }) => {
    if (!textContent || textContent.length == 0) return;
    const text = textContent;
    setTextContent("");
    setMessage((prev) => [...prev, { from: "user", textContent: text }]);
    mutate(
      { message: text, chatId: chatId.length > 0 ? chatId : undefined },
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

  return (
    <div className="bg-background sticky bottom-0 py-2 pb-5 md:px-30">
      <div className="bg-input border-border flex w-full items-center gap-5 rounded-2xl border px-5 py-3">
        <textarea
          className="text-foreground placeholder:text-muted-foreground h-auto max-h-30 w-full resize-none border-none focus:outline-none"
          placeholder="Entrer votre message..."
          value={textContent}
          onInput={(e) => setTextContent(e.currentTarget.value)}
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
  messages: Message[];
  historyRequestStatus: RequestStatus;
  awaitingModelResponse: boolean;
}) {
  const messageDivRef = useRef<HTMLDivElement>(null);

  if (historyRequestStatus == "pending")
    return (
      <div className="flex flex-1 items-center justify-center pb-10">
        <div className="bg-primary flex size-15 animate-bounce items-center justify-center rounded-full">
          <span className="text-4xl font-bold">Z</span>
        </div>
      </div>
    );

  if (messages.length == 0)
    return (
      <div className="flex flex-1 items-center justify-center pb-10">
        <div className="flex flex-col items-center gap-5">
          <div className="bg-primary flex size-15 items-center justify-center rounded-full">
            <span className="text-4xl font-bold">Z</span>
          </div>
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
        ) : (
          <UserMessage text={v.textContent} key={i} />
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
        }}
      >
        {text}
      </Markdown>
    </div>
  );
}
