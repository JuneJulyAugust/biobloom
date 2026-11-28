import { readdir, readFile } from 'node:fs/promises'
import path from 'node:path'

import type { ConceptCatalog, DiagramSpec, GuidedLab, ReviewCard, ReviewCorpus, TransferProbe } from './content-schema'

async function readJson<T>(filePath: string): Promise<T> {
  return JSON.parse(await readFile(filePath, 'utf8')) as T
}

async function jsonFiles(directory: string): Promise<string[]> {
  const entries = await readdir(directory)
  return entries.filter((entry) => entry.endsWith('.json')).sort().map((entry) => path.join(directory, entry))
}

export async function loadReviewCorpus(contentRoot: string): Promise<ReviewCorpus> {
  const diagrams = await readJson<DiagramSpec[]>(path.join(contentRoot, 'diagrams.json'))
  const labFiles = await Promise.all(
    (await jsonFiles(path.join(contentRoot, 'labs'))).map((file) =>
      readJson<{ lab: GuidedLab; transferProbes: TransferProbe[] }>(file),
    ),
  )
  const cardFiles = await Promise.all(
    (await jsonFiles(path.join(contentRoot, 'cards'))).map((file) => readJson<ReviewCard[]>(file)),
  )
  return {
    diagrams,
    labs: labFiles.map((file) => file.lab).sort((left, right) => left.number - right.number),
    transferProbes: labFiles.flatMap((file) => file.transferProbes),
    cards: cardFiles.flat(),
    concepts: await readJson<ConceptCatalog>(path.join(contentRoot, 'concept-lessons.json')),
  }
}
