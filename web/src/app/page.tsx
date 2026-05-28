import { AppShell } from '@/components/app-shell'
import { loadStudyAppData } from '@/lib/study/load-study-app-data'

export default async function Page() {
  const appData = await loadStudyAppData()

  return (
    <AppShell
      chapters={appData.chapters}
      parentProgress={appData.parentProgress}
    />
  )
}
