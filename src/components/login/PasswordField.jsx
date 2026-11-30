import { useState } from 'react'
import { Eye, EyeOff, Lock } from 'lucide-react'

/** Password input with a local show/hide toggle. */
function PasswordField({ value, onChange }) {
  const [isVisible, setIsVisible] = useState(false)

  return (
    <div className="input-field">
      <Lock className="input-field__icon" size={20} aria-hidden="true" />

      <input
        id="password"
        name="password"
        type={isVisible ? 'text' : 'password'}
        placeholder="Password"
        aria-label="Password"
        autoComplete="current-password"
        value={value}
        onChange={onChange}
        required
      />

      <button
        type="button"
        className="input-field__toggle"
        onClick={() => setIsVisible((current) => !current)}
        aria-label={isVisible ? 'Hide password' : 'Show password'}
        aria-pressed={isVisible}
      >
        {isVisible ? <EyeOff size={20} aria-hidden="true" /> : <Eye size={20} aria-hidden="true" />}
      </button>
    </div>
  )
}

export default PasswordField
