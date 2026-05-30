import { AppShell } from '@/components/app-shell'
import { loadStudyAppData } from '@/lib/study/load-study-app-data'

export const dynamic = 'force-dynamic'

type PageProps = {
  searchParams?: Promise<{
    chapter?: string
    question?: string
  }>
}

export default async function Page({ searchParams }: PageProps = {}) {
  const appData = await loadStudyAppData()
  const studyParams = await searchParams

  return (
    <AppShell
      chapters={appData.chapters}
      initialChapterId={studyParams?.chapter}
      initialQuestionId={studyParams?.question}
      parentProgress={appData.parentProgress}
    />
  )
}
