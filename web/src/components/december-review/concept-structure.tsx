import type { ConceptMap } from '@/lib/review/content-schema'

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
  return (
    <figure className="decemberConceptMap" aria-label={map.title} data-layout={map.layout}>
      <figcaption>{map.title}</figcaption>
      {map.layout === 'hierarchy' ? (
        <div className="decemberConceptTree">
          <ConceptTerm term={map.root} />
          <ul role="list" className="decemberConceptBranches">
            {map.nodes.map((node) => (
              <li key={node.label}>
                <ConceptTerm term={node} />
                {node.members && (
                  <ul role="list" className="decemberConceptMembers">
                    {node.members.map((member) => <li key={member.label}><ConceptTerm term={member} /></li>)}
                  </ul>
                )}
              </li>
            ))}
          </ul>
        </div>
      ) : (
        <ol role="list" className="decemberConceptNodes">
          {map.nodes.map((node, index) => (
            <li key={node.label}>
              {map.layout === 'signal' && (
                <span className="decemberConceptSignal" data-node={index} aria-hidden="true"><i /><i /><i /></span>
              )}
              <ConceptTerm term={node} />
            </li>
          ))}
        </ol>
      )}
      <p className="decemberConceptTakeaway">{map.takeaway}</p>
    </figure>
  )
}
