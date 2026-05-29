import { render, screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { MarkdownContent } from '@/components/markdown-content'

describe('MarkdownContent', () => {
  it('renders nothing for empty Markdown', () => {
    const { container } = render(<MarkdownContent markdown="  " />)

    expect(container).toBeEmptyDOMElement()
  })

  it('renders tables and app-served figures', () => {
    render(
      <MarkdownContent
        markdown={`| Gene | Distance |
| --- | --- |
| E-F | 22 |

![Choice A](/api/content-assets/raw/usabo-open-exam/markdown/2013/images/page02_image01.png)`}
      />,
    )

    const table = screen.getByRole('table')

    expect(within(table).getByText('Gene')).toBeInTheDocument()
    expect(within(table).getByText('E-F')).toBeInTheDocument()
    expect(screen.getByRole('img', { name: 'Choice A' })).toHaveAttribute(
      'src',
      '/api/content-assets/raw/usabo-open-exam/markdown/2013/images/page02_image01.png',
    )
  })

  it('uses a custom class name for embedded Markdown fragments', () => {
    const { container } = render(<MarkdownContent className="choiceMarkdown" markdown="**Alpha**" />)

    expect(container.firstChild).toHaveClass('choiceMarkdown')
    expect(screen.getByText('Alpha')).toBeInTheDocument()
  })
})
