import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { Box } from "@primer/react";

export function MarkdownViewer({ content }: { content: string }) {
  return (
    <Box
      className="markdown-body"
      sx={{
        fontSize: 1,
        lineHeight: 1.6,
        "& pre": {
          p: 3,
          borderRadius: 2,
          backgroundColor: "canvas.inset",
          overflowX: "auto"
        },
        "& code": {
          fontFamily: "mono"
        }
      }}
    >
      <ReactMarkdown remarkPlugins={[remarkGfm]}>{content}</ReactMarkdown>
    </Box>
  );
}
