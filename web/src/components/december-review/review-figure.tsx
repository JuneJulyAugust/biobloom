import { Maximize2, Minus, Plus, X } from 'lucide-react'
import { useRef, useState, type ReactNode } from 'react'

import { labCoverSource, type ReviewIllustration } from '@/lib/review/content-schema'

export function LabCover({ labId }: { labId: string }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element -- covers are resized and encoded ahead of time
    <img className="decemberLabCover" src={labCoverSource(labId)} alt="" width={800} height={400} decoding="async" loading="lazy" />
  )
}

export function VisualViewer({ label, children, caption, controls }: {
  label: string
  children: ReactNode
  caption: ReactNode
  controls?: ReactNode
}) {
  const preview = useRef<HTMLDialogElement>(null)
  const [scale, setScale] = useState(1)
  const [open, setOpen] = useState(false)

  return (
    <>
      <button type="button" className="decemberFigureTrigger" onClick={() => {
        setScale(1)
        setOpen(true)
        preview.current?.showModal()
      }} aria-label={`Enlarge: ${label}`}>
        {children}
        <span className="decemberZoomHint"><Maximize2 size={14} aria-hidden="true" /> Enlarge</span>
      </button>
      <dialog ref={preview} className="decemberFigurePreview" aria-label={`Enlarged figure: ${label}`}
        onClose={() => setOpen(false)} onClick={(event) => {
          if (event.currentTarget === event.target) preview.current?.close()
        }}>
        <div className="decemberFigurePreviewBody">
          <div className="decemberZoomToolbar">
            <button type="button" className="secondaryAction compact" onClick={() => preview.current?.close()}>
              <X size={16} aria-hidden="true" /> Close figure
            </button>
            <button type="button" className="secondaryAction compact" aria-label="Zoom out" disabled={scale === 1} onClick={() => setScale(scale - 0.5)}><Minus size={16} /></button>
            <button type="button" className="secondaryAction compact" aria-label="Fit figure" onClick={() => setScale(1)}>{scale === 1 ? 'Fit' : scale + '×'}</button>
            <button type="button" className="secondaryAction compact" aria-label="Zoom in" disabled={scale === 4} onClick={() => setScale(scale + 0.5)}><Plus size={16} /></button>
          </div>
          <div className="decemberZoomViewport" tabIndex={0} role="region" aria-label="Figure detail">
            <button type="button" className="decemberFigurePreviewImage" style={{ width: scale * 100 + '%' }}
              data-fit={scale === 1} onClick={() => preview.current?.close()} aria-label="Close enlarged figure">
              {open && children}
            </button>
          </div>
          {open && <div className="decemberZoomCaption">{caption}</div>}
          {open && controls}
        </div>
      </dialog>
    </>
  )
}

export function ReviewFigure({ figure, className }: { figure: ReviewIllustration; className?: string }) {
  return (
    <figure className={className}>
      <VisualViewer label={figure.alt} caption={<>{figure.caption} <small>{figure.source.label}</small></>}>
        {/* eslint-disable-next-line @next/next/no-img-element -- source figures retain their original aspect ratios */}
        <img src={figure.src} alt={figure.alt} loading="lazy" />
      </VisualViewer>
      <figcaption>
        {figure.caption}{' '}
        {figure.source.url ? <a href={figure.source.url} target="_blank" rel="noreferrer">{figure.source.label}</a> : <small>{figure.source.label}</small>}
      </figcaption>
    </figure>
  )
}
