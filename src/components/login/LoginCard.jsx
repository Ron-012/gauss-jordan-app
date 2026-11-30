import LogoMark from '../brand/LogoMark.jsx'
import LoginForm from './LoginForm.jsx'

/** Right column: the white sign-in card and its call to action. */
function LoginCard() {
  return (
    <div className="login-card">
      <LogoMark className="logo-mark--card" />

      <h2 className="login-card__title">Welcome Back!</h2>
      <p className="login-card__subtitle">Sign in to continue to LinearSolve</p>

      <LoginForm />

      <p className="signup-prompt">
        Don&apos;t have an account? <a href="#signup">Sign Up</a>
      </p>
    </div>
  )
}

export default LoginCard
