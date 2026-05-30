import type { UserRole } from '@/lib/study/types'

type BioBloomLogoProps = {
  compact?: boolean
}

type UserAvatarProps = {
  displayName: string
  role: UserRole
}

const roleInitials: Record<UserRole, string> = {
  admin: 'A',
  parent: 'F',
  student: 'C',
}

export function BioBloomLogo({ compact = false }: BioBloomLogoProps) {
  return (
    <div className={compact ? 'brandMark compact' : 'brandMark'} aria-label="BioBloom learning mark">
      <svg aria-hidden="true" viewBox="0 0 48 48">
        <circle cx="24" cy="24" r="22" />
        <path d="M23.8 34.4c0-10.1 4.6-18.2 13.2-23.8.4 8.3-4.7 15.5-13.2 18.2" />
        <path d="M24.2 34.4c0-8.4-4.7-14.8-13.5-18.5-.2 7.7 5.1 13.7 13.5 15.1" />
        <path d="M24 35.5v-19" />
      </svg>
      {compact ? null : (
        <div className="brandText">
          <h1>BioBloom</h1>
          <small>USABO practice</small>
        </div>
      )}
    </div>
  )
}

export function UserAvatar({ displayName, role }: UserAvatarProps) {
  return (
    <span
      aria-label={`Signed-in user avatar for ${displayName}`}
      className={`userAvatar ${role}`}
      title={displayName}
    >
      {roleInitials[role]}
    </span>
  )
}
