import EquationSketch from './EquationSketch.jsx'
import FeatureHighlights from './FeatureHighlights.jsx'
import LogoMark from './LogoMark.jsx'

/** Left column: branding, headline, benefits, and the decorative drawing. */
function BrandPanel() {
  return (
    <aside className="brand-panel">
      <span className="decorative-glyph decorative-glyph--x" aria-hidden="true">x</span>
      <span className="decorative-glyph decorative-glyph--y" aria-hidden="true">y</span>
      <span className="decorative-glyph decorative-glyph--sigma" aria-hidden="true">Σ</span>

      <div className="brand-panel__content">
        <header className="brand-header">
          <LogoMark className="logo-mark--large" />

          <div className="brand-header__text">
            <h1 className="brand-name">LinearSolve</h1>
            <p className="brand-tagline">Solve. See. Understand.</p>
          </div>
        </header>

        <div className="brand-intro">
          <h2 className="brand-intro__title">
            Gauss-Jordan Elimination <span className="brand-intro__highlight">Made Easy</span>
          </h2>
          <p className="brand-intro__description">
            Solve systems of linear equations with step-by-step row operations.
          </p>
        </div>

        <FeatureHighlights />
        <EquationSketch />
      </div>
    </aside>
  )
}

export default BrandPanel
