import { Camera, ListOrdered, Zap } from 'lucide-react'

const FEATURES = [
  { id: 'instant', label: 'Instant Solutions', Icon: Zap },
  { id: 'steps', label: 'Step-by-Step Process', Icon: ListOrdered },
  { id: 'scan', label: 'Type or Scan Your System', Icon: Camera },
]

/** Short list of benefits shown under the intro text in the branding column. */
function FeatureHighlights() {
  return (
    <ul className="feature-list">
      {FEATURES.map(({ id, label, Icon }) => (
        <li className="feature-pill" key={id}>
          <Icon className="feature-pill__icon" size={20} strokeWidth={2.4} aria-hidden="true" />
          <span>{label}</span>
        </li>
      ))}
    </ul>
  )
}

export default FeatureHighlights
