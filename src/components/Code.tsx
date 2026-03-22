import { useState } from "react";
import { Prism as SyntaxHighlighter } from "react-syntax-highlighter";
import { vscDarkPlus } from "react-syntax-highlighter/dist/esm/styles/prism";

export function Code({
  children,
  language = "text",
  ...props
}: {
  children: React.ReactNode;
  language?: string;
}) {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(String(children));
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  console.log("props", props);

  return (
    <div className="bg-muted relative mb-4 overflow-hidden rounded-2xl p-3">
      {/* Header */}
      <div className="mb-2 flex items-center justify-between">
        <span className="text-muted-foreground font-mono text-sm">
          {language}
        </span>
        <button
          onClick={handleCopy}
          className="bg-secondary hover:bg-primary rounded px-2 py-1 text-xs transition"
        >
          {copied ? "Copied!" : "Copy"}
        </button>
      </div>

      {/* Code block */}
      <SyntaxHighlighter
        {...props}
        language={language}
        style={vscDarkPlus}
        wrapLines
        wrapLongLines
        customStyle={{
          background: "transparent",
          margin: 0,
          fontSize: "0.875rem",
        }}
        PreTag="div"
      >
        {String(children).replace(/\n$/, "")}
      </SyntaxHighlighter>
    </div>
  );
}
