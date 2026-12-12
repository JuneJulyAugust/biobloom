import type { ConceptMap } from '@/lib/review/content-schema'
import { conceptExamples } from './concept-examples'
import { ConceptIllustration } from './concept-illustration'

function ConceptTerm({ term }: { term: ConceptMap['nodes'][number] }) {
  return (
    <div className="decemberConceptTerm" data-association={term.association}>
      <strong>{term.label}</strong>
      <span>{term.detail}</span>
      {term.association && <small>{term.association}</small>}
    </div>
  )
}

export function ConceptStructure({ map }: { map: ConceptMap }) {
  const example = conceptExamples[map.id]
  const nodes = map.nodes.map((node, index) => (
    <li key={node.label}>
      <div className="conceptPoint">
        <ConceptTerm term={node} />
        {example && (
          <div className="conceptExample">
            <ConceptIllustration id={map.id} index={index} />
            <span>{example.cues[index]}</span>
          </div>
        )}
      </div>
      {map.layout === 'hierarchy' && map.nodes[index]?.members && (
        <ul role="list" className="decemberConceptMembers">
          {map.nodes[index].members.map((member) => <li key={member.label}><ConceptTerm term={member} /></li>)}
        </ul>
      )}
    </li>
  ))

  return (
    <figure className="decemberConceptMap" aria-label={map.title} data-layout={map.layout}>
      <figcaption>{map.title}{example?.context && <span>{example.context}</span>}</figcaption>
      {map.layout === 'hierarchy' ? (
        <div className="decemberConceptTree">
          <ConceptTerm term={map.root} />
          <ul role="list" className="decemberConceptBranches">{nodes}</ul>
        </div>
      ) : (
        <ol role="list" className="decemberConceptNodes" data-count={nodes.length}>{nodes}</ol>
      )}
      <p className="decemberConceptTakeaway">{map.takeaway}</p>
    </figure>
  )
}
