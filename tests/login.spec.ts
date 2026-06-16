import { test, expect } from '@playwright/test'

test('logs in against Floci Cognito and calls an authenticated API', async ({ page }) => {
  const consoleErrors: string[] = []
  page.on('console', (m) => {
    if (m.type() === 'error') consoleErrors.push(m.text())
  })
  page.on('pageerror', (e) => consoleErrors.push(String(e)))

  await page.goto('/')
  await expect(page).toHaveTitle(/Floci Cognito React Demo/)

  // The form is pre-filled with the demo credentials created by setup:floci.
  await page.getByTestId('login').click()

  await expect(page.getByTestId('status')).toHaveText('success', { timeout: 15_000 })
  await expect(page.getByTestId('result')).toBeVisible()
  // IdToken is a JWT -> starts with the base64url-encoded header "eyJ".
  await expect(page.getByTestId('idtoken')).toContainText('eyJ')
  await expect(page.getByTestId('username')).toContainText('demo@example.com')

  expect(consoleErrors, `console errors: ${consoleErrors.join('\n')}`).toHaveLength(0)
})

test('direct cross-origin access to Floci is blocked by CORS (proxy is required)', async ({
  page,
}) => {
  await page.goto('/')
  // Bypass the Vite proxy and hit Floci directly -> browser preflight fails.
  const result = await page.evaluate(async () => {
    try {
      const r = await fetch('http://localhost:4566/', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-amz-json-1.1',
          'X-Amz-Target': 'AWSCognitoIdentityProviderService.ListUserPools',
        },
        body: JSON.stringify({ MaxResults: 1 }),
      })
      return `ok:${r.status}`
    } catch (e) {
      return `failed:${(e as Error).message}`
    }
  })
  expect(result).toContain('failed')
})
