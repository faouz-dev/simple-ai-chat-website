import { useMutation, type UseMutateFunction } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import Markdown from "react-markdown";
import remarkGfm from "remark-gfm";
import type { Message, OnSendMessage } from "../utils/types";
import { postMessage } from "../services/zokouGemService";
import { useToken } from "../hooks/useToken";

export function ChatPage() {
  // JwtToken
  const { token, setToken } = useToken();

  // LoadTokenIfProvided
  useEffect(() => {
    const url = new URL(window.location.href);
    if (url.searchParams.get("token")) {
      setToken(url.searchParams.get("token")!);
      const replaceUrl = new URL(window.location.href);
      window.history.replaceState({}, "", replaceUrl.origin);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const { mutate } = useMutation({
    mutationFn: ({ message, token }: { message: string; token: string }) =>
      postMessage(message, token),
    mutationKey: ["postMessage"],
  });

  return (
    <div className="bg-background fixed flex h-screen w-screen">
      <HistorySideBar />
      <div className="flex flex-1 flex-col px-5 pt-2">
        <Header />
        <DiscussionSide mutate={mutate} />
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
  return (
    <div className="bg-sidebar text-sidebar-foreground fixed inset-0 ms-[-100%] flex h-full w-full flex-col gap-4 p-3 md:static md:ms-0 md:w-65">
      <a className="text-primary-foreground bg-primary flex w-full items-center justify-between rounded-lg p-3 font-semibold">
        <span>New Chat</span> <span>+</span>
      </a>

      <a className="text-secondary-foreground bg-sidebar-primary flex w-full items-center gap-2 rounded-lg p-3 font-semibold">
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

        <span>New Chat</span>
      </a>
    </div>
  );
}

function DiscussionSide({
  mutate,
}: {
  mutate: UseMutateFunction<
    string,
    Error,
    { message: string; token: string },
    unknown
  >;
}) {
  const { token } = useToken();

  const onSendMessage: OnSendMessage = ({ textContent, setTextContent }) => {
    if (!textContent || textContent.length == 0) return;
    setMessage((prev) => [...prev, { from: "user", textContent }]);
    mutate(
      { message: textContent, token: token! },
      {
        onSuccess: (text) => {
          setMessage((prev) => [...prev, { from: "ai", textContent: text }]);
        },
      },
    );
    setTextContent("");
  };

  const [messages, setMessage] = useState<Message[]>([]);

  return (
    <div className="flex min-h-0 flex-1 flex-col overflow-auto pt-10">
      <MessagesDiv messages={messages} />
      {/* Send Message button */}
      <Input onSendMessage={onSendMessage} />
    </div>
  );
}

function Input({ onSendMessage }: { onSendMessage: OnSendMessage }) {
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
          className="bg-primary rounded-full p-2"
          onClick={() => onSendMessage({ textContent, setTextContent })}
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

function MessagesDiv({ messages }: { messages: Message[] }) {
  return (
    <div className="mb-3 flex flex-1 flex-col gap-10 pb-10 md:px-30">
      {messages.map((v, i) =>
        v.from == "ai" ? (
          <ZokouMessage text={v.textContent} key={i} />
        ) : (
          <UserMessage text={v.textContent} key={i} />
        ),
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

function ZokouMessage({ text }: { text: string }) {
  //   const markdown = `
  // **Salut !**
  // Voici un code exemple :

  // \`\`\`js
  // console.log("Hello World");
  // \`\`\`

  // - Liste item 1
  // - Liste item 2
  // `;

  return (
    <div className="max-w-3/4 wrap-break-word">
      <Markdown remarkPlugins={[remarkGfm]}>{text}</Markdown>
    </div>
  );
}
