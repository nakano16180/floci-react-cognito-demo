import { useState, type FormEvent } from 'react'
import {
  CognitoIdentityProviderClient,
  InitiateAuthCommand,
  GetUserCommand,
  type AuthenticationResultType,
} from '@aws-sdk/client-cognito-identity-provider'
import { AWS_ENDPOINT, AWS_REGION, COGNITO_CLIENT_ID } from './config'

const client = new CognitoIdentityProviderClient({
  region: AWS_REGION,
  endpoint: AWS_ENDPOINT,
  // Floci does not verify SigV4 for cognito-idp; any credentials are fine.
  credentials: { accessKeyId: 'test', secretAccessKey: 'test' },
})

type Status = 'idle' | 'loading' | 'success' | 'error'

export default function App() {
  const [email, setEmail] = useState('demo@example.com')
  const [password, setPassword] = useState('Passw0rd!23')
  const [status, setStatus] = useState<Status>('idle')
  const [tokens, setTokens] = useState<AuthenticationResultType | null>(null)
  const [username, setUsername] = useState<string | null>(null)
  const [error, setError] = useState('')

  async function handleLogin(e: FormEvent) {
    e.preventDefault()
    setStatus('loading')
    setError('')
    setTokens(null)
    setUsername(null)
    try {
      const res = await client.send(
        new InitiateAuthCommand({
          ClientId: COGNITO_CLIENT_ID,
          AuthFlow: 'USER_PASSWORD_AUTH',
          AuthParameters: { USERNAME: email, PASSWORD: password },
        })
      )
      const auth = res.AuthenticationResult
      if (!auth?.AccessToken) throw new Error('No AuthenticationResult returned')
      setTokens(auth)

      // Call an authenticated API with the access token to prove it is valid.
      const user = await client.send(new GetUserCommand({ AccessToken: auth.AccessToken }))
      setUsername(user.Username ?? null)
      setStatus('success')
    } catch (err) {
      const e2 = err as { name?: string; message?: string }
      setError(`${e2.name ?? 'Error'}: ${e2.message ?? String(err)}`)
      setStatus('error')
    }
  }

  return (
    <div style={{ fontFamily: 'sans-serif', maxWidth: 640, margin: '40px auto' }}>
      <h1>Floci × Cognito React Demo</h1>
      {!COGNITO_CLIENT_ID && (
        <p data-testid="config-warning" style={{ color: 'crimson' }}>
          VITE_COGNITO_CLIENT_ID is not set. Run <code>npm run setup:floci</code> and copy the
          output into <code>.env</code>.
        </p>
      )}
      <form onSubmit={handleLogin}>
        <div>
          <label htmlFor="email">Email </label>
          <input
            id="email"
            data-testid="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </div>
        <div>
          <label htmlFor="password">Password </label>
          <input
            id="password"
            data-testid="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </div>
        <button data-testid="login" type="submit">
          ログイン
        </button>
      </form>

      <p>
        status: <span data-testid="status">{status}</span>
      </p>

      {error && (
        <pre data-testid="error" style={{ color: 'crimson', whiteSpace: 'pre-wrap' }}>
          {error}
        </pre>
      )}

      {tokens && (
        <div data-testid="result">
          <h2>✅ 認証成功</h2>
          <p>IdToken (先頭60字):</p>
          <code data-testid="idtoken" style={{ wordBreak: 'break-all' }}>
            {tokens.IdToken?.slice(0, 60)}…
          </code>
          {username && <p data-testid="username">GetUser username: {username}</p>}
        </div>
      )}
    </div>
  )
}
