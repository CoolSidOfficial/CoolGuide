import { slugify, textOf } from "@/lib/slugify";

// Required by @next/mdx in the App Router. Headings get stable ids so the guide
// table of contents can link to them; styling comes from .prose-guide.
export function useMDXComponents(components) {
  return {
    h2: ({ children, ...props }) => (
      <h2 id={slugify(textOf(children))} {...props}>
        {children}
      </h2>
    ),
    h3: ({ children, ...props }) => (
      <h3 id={slugify(textOf(children))} {...props}>
        {children}
      </h3>
    ),
    table: (props) => (
      <div className="overflow-x-auto">
        <table {...props} />
      </div>
    ),
    ...components,
  };
}
