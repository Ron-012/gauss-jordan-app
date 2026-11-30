/** Thin horizontal rule with a centered label, used between sign-in options. */
function Divider({ label = 'or' }) {
  return (
    <div className="divider" role="separator" aria-label={label}>
      <span>{label}</span>
    </div>
  )
}

export default Divider
