import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'

export async function signInAs(user: ReturnType<typeof userEvent.setup>, login: string) {
  await user.type(screen.getByLabelText('Email or name'), login)
  await user.click(screen.getByRole('button', { name: 'Sign in' }))
}
