import { reasons2020 } from './semifinal-reasons-2020'
import { reasons2021 } from './semifinal-reasons-2021'
import { reasons2022 } from './semifinal-reasons-2022'
import { reasons2023 } from './semifinal-reasons-2023'
import { reasons2024 } from './semifinal-reasons-2024'
import { reasons2025 } from './semifinal-reasons-2025'

export const semifinalReasons: Record<string, Record<string, string>> = {
  ...reasons2020,
  ...reasons2021,
  ...reasons2022,
  ...reasons2023,
  ...reasons2024,
  ...reasons2025,
}
