import type { Metadata } from 'next'
import type { ReactNode } from 'react'

import './globals.css'
import './december-review.css'

export const metadata: Metadata = {
  title: 'BioBloom',
  description: 'Private USABO study workflow prototype',
}

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}
