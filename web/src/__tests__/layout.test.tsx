import { describe, expect, it } from 'vitest'

import RootLayout, { metadata } from '@/app/layout'

describe('root layout', () => {
  it('sets stable app metadata and renders children inside the html shell', () => {
    const layout = RootLayout({ children: <main>Study workspace</main> })

    expect(metadata).toMatchObject({
      description: 'Private USABO study workflow prototype',
      title: 'BioBloom',
    })
    expect(layout.type).toBe('html')
    expect(layout.props.lang).toBe('en')
    expect(layout.props.children.type).toBe('body')
    expect(layout.props.children.props.children.props.children).toBe('Study workspace')
  })
})
