import { X } from 'lucide-react'
import { useRef } from 'react'

import { labCoverSource, type ReviewIllustration } from '@/lib/review/content-schema'

export function LabCover({ labId }: { labId: string }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element -- covers are resized and encoded ahead of time
    <img className="decemberLabCover" src={labCoverSource(labId)} alt="" width={800} height={400} decoding="async" loading="lazy" />
  )
}

export function ReviewFigure({ figure, className }: { figure: ReviewIllustration; className?: string }) {
  const preview = useRef<HTMLDialogElement>(null)
  return (
    <figure className={className}>
      <button type="button" className="decemberFigureTrigger" onClick={() => preview.current?.showModal()} aria-label={`Enlarge: ${figure.alt}`}>
        {/* eslint-disable-next-line @next/next/no-img-element -- source figures retain their original aspect ratios */}
        <img src={figure.src} alt={figure.alt} loading="lazy" />
      </button>
      <figcaption>
        {figure.caption}{' '}
        {figure.source.url ? <a href={figure.source.url} target="_blank" rel="noreferrer">{figure.source.label}</a> : figure.source.label}
      </figcaption>
      <dialog ref={preview} className="decemberFigurePreview" aria-label={`Enlarged figure: ${figure.alt}`} onClick={(event) => {
        if (event.currentTarget === event.target) preview.current?.close()
      }}>
        <div className="decemberFigurePreviewBody">
          <button type="button" className="secondaryAction compact" onClick={() => preview.current?.close()}>
            <X size={16} aria-hidden="true" /> Close figure
          </button>
          <button type="button" className="decemberFigurePreviewImage" onClick={() => preview.current?.close()} aria-label="Close enlarged figure">
            {/* eslint-disable-next-line @next/next/no-img-element -- source figures retain their original aspect ratios */}
            <img src={figure.src} alt={figure.alt} loading="lazy" />
          </button>
        </div>
      </dialog>
    </figure>
  )
}
