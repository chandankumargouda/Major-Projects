
import { useState } from "react";
import React from "react";

import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import rehypeHighlight from "rehype-highlight";
import rehypeSanitize from "rehype-sanitize";

import { Copy, Check } from "lucide-react";

import "highlight.js/styles/github-dark.css";

export default function MarkdownRenderer({ content }) {
  const [copiedCode, setCopiedCode] = useState("");

  const markdown =
    typeof content === "string"
      ? content
      : content?.response || "";

  // Copy code to clipboard
  const copyCode = async (code) => {
    try {
      await navigator.clipboard.writeText(code);

      setCopiedCode(code);

      setTimeout(() => {
        setCopiedCode((current) =>
          current === code ? "" : current
        );
      }, 2000);
    } catch (error) {
      console.error("Failed to copy code:", error);
    }
  };

  return (
    <div className="markdown-body min-w-0 w-full text-sm leading-7 text-slate-200">

      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        rehypePlugins={[rehypeSanitize, rehypeHighlight]}
        components={{

          // Headings
          h1: ({ children }) => (
            <h1 className="mb-4 mt-6 text-2xl font-bold text-white">
              {children}
            </h1>
          ),

          h2: ({ children }) => (
            <h2 className="mb-3 mt-6 border-b border-white/10 pb-2 text-xl font-semibold text-white">
              {children}
            </h2>
          ),

          h3: ({ children }) => (
            <h3 className="mb-2 mt-5 text-lg font-semibold text-white">
              {children}
            </h3>
          ),

          // Paragraph
          p: ({ children }) => (
            <p className="mb-4 leading-7 text-slate-300">
              {children}
            </p>
          ),

          // Bold
          strong: ({ children }) => (
            <strong className="font-semibold text-white">
              {children}
            </strong>
          ),

          // Lists
          ul: ({ children }) => (
            <ul className="mb-4 ml-6 list-disc space-y-2 text-slate-300">
              {children}
            </ul>
          ),

          ol: ({ children }) => (
            <ol className="mb-4 ml-6 list-decimal space-y-2 text-slate-300">
              {children}
            </ol>
          ),

          li: ({ children }) => (
            <li className="pl-1">{children}</li>
          ),

          // Links
          a: ({ children, href }) => (
            <a
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              className="break-all text-cyan-400 underline decoration-cyan-400/40 underline-offset-4 transition hover:text-cyan-300"
            >
              {children}
            </a>
          ),

          // Tables
          table: ({ children }) => (
            <div className="my-5 w-full overflow-x-auto rounded-xl border border-white/10">
              <table className="w-full border-collapse text-left text-sm">
                {children}
              </table>
            </div>
          ),

          thead: ({ children }) => (
            <thead className="bg-white/[0.08] text-white">
              {children}
            </thead>
          ),

          th: ({ children }) => (
            <th className="border-b border-white/10 px-4 py-3 font-semibold">
              {children}
            </th>
          ),

          td: ({ children }) => (
            <td className="border-b border-white/[0.06] px-4 py-3 text-slate-300">
              {children}
            </td>
          ),

          // Blockquotes
          blockquote: ({ children }) => (
            <blockquote className="my-4 border-l-4 border-cyan-500/50 bg-white/[0.04] px-4 py-2 text-slate-300">
              {children}
            </blockquote>
          ),

          // Code Block with Copy Button
          pre: ({ children }) => {
            const codeElement = React.Children.toArray(children).find(
              (child) => React.isValidElement(child)
            );

            const code = String(
              codeElement?.props?.children ?? ""
            ).replace(/\n$/, "");

            const className = codeElement?.props?.className || "";

            const language =
              className.match(/language-([\w-]+)/)?.[1] || "code";

            const isCopied = copiedCode === code;

            return (
              <div className="my-5 w-full min-w-0 overflow-hidden rounded-xl border border-white/10 bg-[#0b101b] shadow-lg">

                {/* Code Header */}
                <div className="flex items-center justify-between gap-3 border-b border-white/10 bg-[#111823] px-4 py-2.5">

                  {/* Language */}
                  <span className="truncate text-xs font-semibold uppercase tracking-wider text-slate-400">
                    {language}
                  </span>

                  {/* Copy Button */}
                  <button
                    type="button"
                    onClick={() => copyCode(code)}
                    className="flex shrink-0 items-center gap-2 rounded-md border border-white/10 bg-white/[0.04] px-2.5 py-1.5 text-xs text-slate-400 transition duration-200 hover:border-cyan-400/30 hover:bg-white/[0.08] hover:text-white"
                    aria-label="Copy code"
                  >
                    {isCopied ? (
                      <>
                        <Check size={14} className="text-emerald-400" />
                        <span className="text-emerald-400">
                          Copied
                        </span>
                      </>
                    ) : (
                      <>
                        <Copy size={14} />
                        <span>Copy</span>
                      </>
                    )}
                  </button>

                </div>

                {/* Code Content */}
                <pre className="m-0 w-full overflow-x-auto bg-transparent p-4 text-sm leading-6">

                  <code
                    className={`${className} block min-w-0 whitespace-pre`}
                  >
                    {children.props?.children ?? children}
                  </code>

                </pre>

              </div>
            );
          },

          // Inline Code
          code: ({ className, children, ...props }) => {
            const isBlock = Boolean(className);

            return isBlock ? (
              <code className={className} {...props}>
                {children}
              </code>
            ) : (
              <code className="rounded bg-white/10 px-1.5 py-0.5 font-mono text-cyan-300">
                {children}
              </code>
            );
          },

          // Horizontal Line
          hr: () => (
            <hr className="my-5 border-white/10" />
          ),

        }}
      >
        {markdown}
      </ReactMarkdown>

    </div>
  );
}
