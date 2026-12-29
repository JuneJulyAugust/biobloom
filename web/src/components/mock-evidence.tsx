import { memo } from 'react'
import type { EvidencePlot } from '@/content/mocks/profile-types'
import './mock-evidence.css'

// Keep exact values visible, including zero. All bars in the panel share
// the same zero baseline and denominator, including paired comparisons.
export const MockEvidence = memo(function MockEvidence({ plot }: { plot: EvidencePlot }) {
  const { label, categories, series } = plot
  const max = Math.max(...series.flatMap(([, values]) => values))
  return (
    <figure className="mockEvidence" aria-label={label}>
      <figcaption>{label}</figcaption>
      <div className="evidenceLegend" aria-hidden="true">
        {series.map(([name]) => <span key={name}>{name}</span>)}
      </div>
      {categories.map((category, index) => (
        <div className="evidenceRow" key={category}>
          <strong>{category}</strong>
          <div>
            {series.map(([name, values]) => (
              <div className="evidenceMeasure" key={name}>
                <span aria-hidden="true"><i style={{ width: values[index]! / max * 100 + '%' }} /></span>
                <b><span>{name} </span>{values[index]}</b>
              </div>
            ))}
          </div>
        </div>
      ))}
    </figure>
  )
})
