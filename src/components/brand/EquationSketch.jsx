import { Camera } from 'lucide-react'

/**
 * Purely decorative "notes + camera" drawing at the bottom of the branding
 * column. It has no behavior, so it is hidden from assistive technology.
 */
function EquationSketch() {
  return (
    <div className="equation-sketch" aria-hidden="true">
      <div className="equation-sketch__paper">
        <span className="equation-sketch__brace">{'{'}</span>
        <div className="equation-sketch__lines">
          <span>2x + y = 5</span>
          <span>x − y = 1</span>
        </div>
      </div>

      <div className="equation-sketch__camera">
        <span className="camera-frame__corner camera-frame__corner--tl" />
        <span className="camera-frame__corner camera-frame__corner--tr" />
        <span className="camera-frame__corner camera-frame__corner--bl" />
        <span className="camera-frame__corner camera-frame__corner--br" />
        <Camera size={40} strokeWidth={2} />
      </div>

      <span className="equation-sketch__spark equation-sketch__spark--one" />
      <span className="equation-sketch__spark equation-sketch__spark--two" />
    </div>
  )
}

export default EquationSketch
