import rehypeKatex from 'rehype-katex'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import remarkMath from 'remark-math'

type MarkdownContentProps = {
  className?: string
  markdown: string
}

export function MarkdownContent({ className = 'markdownContent', markdown }: MarkdownContentProps) {
  if (!markdown.trim()) return null

  return (
    <div className={className}>
      <ReactMarkdown
        rehypePlugins={[rehypeKatex]}
        remarkPlugins={[remarkGfm, remarkMath]}
        components={{
          img: ({ alt, src }) => (
            // eslint-disable-next-line @next/next/no-img-element
            <img alt={alt ?? ''} decoding="async" loading="lazy" src={src ?? ''} />
          ),
        }}
      >
        {markdown}
      </ReactMarkdown>
    </div>
  )
}
