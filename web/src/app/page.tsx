import { AppShell } from '@/components/app-shell'
import { loadStudyAppData } from '@/lib/study/load-study-app-data'

export const dynamic = 'force-dynamic'

type PageProps = {
  searchParams?: Promise<{
    chapter?: string
    guide?: string
    question?: string
    study?: string
    year?: string
    paper?: string
  }>
}

export default async function Page({ searchParams }: PageProps = {}) {
  const appData = await loadStudyAppData()
  const studyParams = await searchParams

  return (
    <AppShell
      bulkResetEnabled={process.env.BIOBLOOM_ENABLE_ADMIN_RESET === 'true'}
      chapters={appData.chapters}
      initialChapterId={studyParams?.chapter}
      initialGuideId={studyParams?.guide}
      initialQuestionId={studyParams?.question}
      initialStudyArea={studyParams?.study}
      initialMockId={studyParams?.paper ?? studyParams?.year}
      syncMocks={process.env.BIOBLOOM_DATA_SOURCE === 'postgres'}
      mockOnlyPapers={appData.mockOnlyPapers}
      parentProgress={appData.parentProgress}
    />
  )
}
