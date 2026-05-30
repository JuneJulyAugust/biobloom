import { render, screen, within } from '@testing-library/react'
import type React from 'react'
import { describe, expect, it, vi } from 'vitest'

import { MarkdownContent } from '@/components/markdown-content'

vi.mock('next/link', () => ({
  default: ({
    children,
    href,
    ...props
  }: {
    children: React.ReactNode
    href: string
  } & React.AnchorHTMLAttributes<HTMLAnchorElement>) => (
    <a data-next-link="true" href={href} {...props}>
      {children}
    </a>
  ),
}))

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

  it('renders app-internal Markdown links through Next navigation', () => {
    render(
      <MarkdownContent
        markdown="[amino acids and peptide bonds](/?chapter=ch05&guide=ch05%2Fessentials#:~:text=amino%20acids%20and%20peptide%20bonds)"
      />,
    )

    const link = screen.getByRole('link', { name: 'amino acids and peptide bonds' })

    expect(link).toHaveAttribute('data-next-link', 'true')
    expect(link).toHaveAttribute(
      'href',
      '/?chapter=ch05&guide=ch05%2Fessentials#:~:text=amino%20acids%20and%20peptide%20bonds',
    )
  })

  it('renders external Markdown links as plain anchors', () => {
    render(<MarkdownContent markdown="[Learn more](https://www.example.com/biology)" />)

    const link = screen.getByRole('link', { name: 'Learn more' })

    expect(link).not.toHaveAttribute('data-next-link')
    expect(link).toHaveAttribute('href', 'https://www.example.com/biology')
  })

  it('turns raw Markdown anchor tags into invisible heading anchors', () => {
    const { container } = render(
      <MarkdownContent
        markdown={`<a id="emergent-properties-mistaken"></a>
### Emergent properties require new ingredients

Believing emergence adds a new substance.

### <a id="population-community-ecosystem-mixup"></a>Population vs community vs ecosystem

Using these interchangeably.`}
      />,
    )

    expect(screen.queryByText(/<a id=/)).not.toBeInTheDocument()
    const emergentHeading = screen.getByRole('heading', {
      name: 'Emergent properties require new ingredients',
    })
    const populationHeading = screen.getByRole('heading', {
      name: 'Population vs community vs ecosystem',
    })

    expect(emergentHeading.querySelector('#emergent-properties-mistaken')).toBeInTheDocument()
    expect(populationHeading.querySelector('#population-community-ecosystem-mixup')).toBeInTheDocument()
    expect(container).toHaveTextContent('Believing emergence adds a new substance.')
  })
})
