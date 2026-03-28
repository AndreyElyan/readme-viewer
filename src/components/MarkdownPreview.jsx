import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import rehypeHighlight from "rehype-highlight";
import rehypeRaw from "rehype-raw";
import rehypeSlug from "rehype-slug";
import "highlight.js/styles/github.css";

export default function MarkdownPreview({ content }) {
  return (
    <article className="prose prose-slate dark:prose-invert max-w-none p-8 prose-headings:scroll-mt-4 prose-a:text-accent prose-a:no-underline hover:prose-a:underline prose-pre:bg-surface-1 prose-pre:border prose-pre:border-border">
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        rehypePlugins={[rehypeSlug, rehypeHighlight, rehypeRaw]}
        components={{
          a: ({ href, children, ...props }) => {
            if (href?.startsWith("#")) {
              return (
                <a
                  href={href}
                  onClick={(e) => {
                    e.preventDefault();
                    const id = href.slice(1);
                    const target = document.getElementById(id);
                    if (!target) return;
                    const scrollContainer = target.closest('[data-scroll-container]');
                    if (scrollContainer) {
                      const top = target.offsetTop - scrollContainer.offsetTop - 16;
                      scrollContainer.scrollTo({ top, behavior: "smooth" });
                    } else {
                      target.scrollIntoView({ behavior: "smooth" });
                    }
                  }}
                  {...props}
                >
                  {children}
                </a>
              );
            }
            return (
              <a href={href} target="_blank" rel="noopener noreferrer" {...props}>
                {children}
              </a>
            );
          },
          input: ({ type, checked, ...props }) => {
            if (type === "checkbox") {
              return (
                <input
                  type="checkbox"
                  checked={checked}
                  disabled
                  className="mr-1.5 rounded accent-accent"
                  {...props}
                />
              );
            }
            return <input type={type} {...props} />;
          },
        }}
      >
        {content}
      </ReactMarkdown>
    </article>
  );
}
