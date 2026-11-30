import { Check } from 'lucide-react'

/**
 * The square app icon: a small [x y] matrix with a blue "verified" check.
 * `className` lets callers change only the size without changing the markup.
 */
function LogoMark({ className = '' }) {
  return (
    <span className={`logo-mark ${className}`.trim()} aria-hidden="true">
      <span className="logo-mark__frame">
        <span className="logo-mark__bracket logo-mark__bracket--left" />

        <span className="logo-mark__matrix">
          <span>x</span>
          <span>y</span>
        </span>

        <span className="logo-mark__bracket logo-mark__bracket--right" />
      </span>

      <span className="logo-mark__badge">
        <Check size={16} strokeWidth={3.5} />
      </span>
    </span>
  )
}

export default LogoMark
