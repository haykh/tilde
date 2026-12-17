import { useMemo } from "react";
import katex from "katex";
import "katex/dist/katex.min.css";

/** Inline (or display) LaTeX via KaTeX. */
export default function Tex({ children, display = false, className = "" }) {
  const html = useMemo(
    () => katex.renderToString(String(children), { displayMode: display, throwOnError: false }),
    [children, display]
  );
  return <span className={`tex ${className}`} dangerouslySetInnerHTML={{ __html: html }} />;
}
