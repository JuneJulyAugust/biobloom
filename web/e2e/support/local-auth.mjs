export async function signInAs(page, login, workspaceName) {
  await page.getByLabel('Email or name').fill(login)
  await page.getByRole('button', { name: 'Sign in' }).click()

  if (workspaceName) {
    await page.getByRole('button', { name: new RegExp(workspaceName) }).click()
  }
}
