import BrandPanel from './components/brand/BrandPanel.jsx'
import LoginCard from './components/login/LoginCard.jsx'

/**
 * The login screen is a two-column layout on desktop and a stacked layout on
 * small screens. Each column lives in its own component so it can be reused or
 * replaced independently later.
 */
function App() {
  return (
    <main className="login-page">
      <BrandPanel />

      <section className="login-page__form-side" aria-label="Sign in to LinearSolve">
        <LoginCard />
      </section>
    </main>
  )
}

export default App
