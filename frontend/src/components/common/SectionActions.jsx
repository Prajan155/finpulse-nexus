function SectionActions({ children, className = "" }) {
  return <div className={`action-row ${className}`.trim()}>{children}</div>;
}

export default SectionActions;