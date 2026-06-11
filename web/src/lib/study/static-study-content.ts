import staticStudyAppData from '../../../public/study-content/study-app-data.json'

import type { StudyAppData } from './postgres-study-data'

export function loadStaticStudyAppData(): StudyAppData {
  return JSON.parse(JSON.stringify(staticStudyAppData)) as StudyAppData
}
