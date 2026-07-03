"use client";

import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import rehypeSanitize, { defaultSchema } from "rehype-sanitize";
import { Skeleton } from "./Skeleton";

interface Props {
  content: string;
  streaming: boolean;
  error: string | null;
}

/**
 * MarkdownViewer
 *
 * Renders streamed markdown safely.
 * rehype-sanitize strips all HTML tags and attributes not in the allowlist,
 * including <script>, event handlers (onerror, onclick, etc.), and raw HTML.
 * We use the defaultSchema which permits only safe structural elements.
 * dangerouslySetInnerHTML is never used — ReactMarkdown renders to React elements.
 */
export function MarkdownViewer({ content, streaming, error }: Props) {
  if (error) {
    return (
      <div className="p-4 rounded-lg bg-red-50 border border-red-100 text-sm text-red-700">
        Failed to load summary: {error}
      </div>
    );
  }

  if (!content && streaming) {
    return (
      <div className="space-y-2">
        <Skeleton className="h-4 w-3/4" />
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-5/6" />
      </div>
    );
  }

  if (!content) return null;

  return (
    <div className="relative">
      <div className="prose prose-sm max-w-none text-[#111827] [&_code]:bg-[#FAF8F5] [&_code]:px-1 [&_code]:rounded [&_pre]:bg-[#FAF8F5] [&_pre]:border [&_pre]:border-[#ECE8E1] [&_pre]:rounded-lg [&_pre]:p-3 [&_pre]:overflow-x-auto">
        <ReactMarkdown
          remarkPlugins={[remarkGfm]}
          rehypePlugins={[[rehypeSanitize, defaultSchema]]}
        >
          {content}
        </ReactMarkdown>
      </div>
      {streaming && (
        <span className="inline-block w-1.5 h-4 bg-[#6B7280] animate-pulse ml-0.5 align-middle" />
      )}
    </div>
  );
}
