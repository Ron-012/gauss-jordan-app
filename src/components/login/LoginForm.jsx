import { useState } from 'react'
import { ArrowRight, User } from 'lucide-react'
import Divider from '../ui/Divider.jsx'
import GoogleIcon from '../ui/GoogleIcon.jsx'
import PasswordField from './PasswordField.jsx'

/**
 * UI-only sign-in form. Submitting and the Google button are placeholders —
 * no authentication or API calls are made yet.
 */
function LoginForm() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')

  const handleSubmit = (event) => {
    event.preventDefault()
  }

  return (
    <form className="login-form" onSubmit={handleSubmit}>
      <div className="input-field">
        <User className="input-field__icon" size={20} aria-hidden="true" />

        <input
          id="username"
          name="username"
          type="text"
          placeholder="Username or Email"
          aria-label="Username or Email"
          autoComplete="username"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          required
        />
      </div>

      <PasswordField value={password} onChange={(event) => setPassword(event.target.value)} />

      <button type="submit" className="login-button">
        Login
        <ArrowRight size={20} strokeWidth={2.5} aria-hidden="true" />
      </button>

      <Divider />

      <button type="button" className="google-button">
        <GoogleIcon />
        Continue with Google
      </button>
    </form>
  )
}

export default LoginForm
