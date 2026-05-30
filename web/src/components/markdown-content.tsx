import Link from 'next/link'
import rehypeKatex from 'rehype-katex'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import remarkMath from 'remark-math'

type MarkdownContentProps = {
  className?: string
  markdown: string
}

const studyAnchorHrefPrefix = '#biobloom-anchor-'

export function MarkdownContent({ className = 'markdownContent', markdown }: MarkdownContentProps) {
  const normalizedMarkdown = normalizeRawMarkdownAnchors(markdown)
  if (!normalizedMarkdown.trim()) return null

  return (
    <div className={className}>
      <ReactMarkdown
        rehypePlugins={[rehypeKatex]}
        remarkPlugins={[remarkGfm, remarkMath]}
        components={{
          a: ({ children, href, node, ...props }) => {
            void node
            const studyAnchorId = internalStudyAnchorId(href)

            if (studyAnchorId) {
              return <span aria-hidden="true" className="markdownAnchor" id={studyAnchorId} />
            }

            return isAppInternalHref(href) ? (
              <Link href={href} {...props}>
                {children}
              </Link>
            ) : (
              <a href={href} {...props}>
                {children}
              </a>
            )
          },
          img: ({ alt, src }) => (
            // eslint-disable-next-line @next/next/no-img-element
            <img alt={alt} decoding="async" loading="lazy" src={src} />
          ),
        }}
      >
        {normalizedMarkdown}
      </ReactMarkdown>
    </div>
  )
}

function isAppInternalHref(href: unknown): href is string {
  return typeof href === 'string' && (href.startsWith('#') || (href.startsWith('/') && !href.startsWith('//')))
}

function normalizeRawMarkdownAnchors(markdown: string) {
  return markdown
    .replace(
      /^<a\b(?=[^>]*(?:id|name)=["']([^"']+)["'])[^>]*><\/a>[ \t]*\r?\n[ \t]*(#{1,6}[ \t]+)/gim,
      (_match, id: string, headingStart: string) => `${headingStart}${studyAnchorMarkdown(id)}`,
    )
    .replace(
      /<a\b(?=[^>]*(?:id|name)=["']([^"']+)["'])[^>]*><\/a>/gi,
      (_match, id: string) => studyAnchorMarkdown(id),
    )
}

function studyAnchorMarkdown(id: string) {
  return `[](${studyAnchorHrefPrefix}${encodeURIComponent(id)})`
}

function internalStudyAnchorId(href: unknown) {
  if (typeof href !== 'string' || !href.startsWith(studyAnchorHrefPrefix)) {
    return null
  }

  return decodeURIComponent(href.slice(studyAnchorHrefPrefix.length))
}
