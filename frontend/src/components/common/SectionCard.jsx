function SectionCard({
  title,
  subtitle,
  actions,
  children,
  className = "",
  variant = "default",
}) {
  const variantClass =
    variant === "firepulse"
      ? "section-card--firepulse"
      : variant === "soft"
      ? "section-card--soft"
      : "";

  return (
    <section className={`section-card ${variantClass} ${className}`.trim()}>
      {(title || subtitle || actions) && (
        <div className="section-card-header">
          <div className="section-card-header-left">
            {title ? <h2 className="section-card-title">{title}</h2> : null}
            {subtitle ? <p className="section-card-subtitle">{subtitle}</p> : null}
          </div>

          {actions ? <div className="section-card-toolbar">{actions}</div> : null}
        </div>
      )}

      <div className="section-card-body">{children}</div>
    </section>
  );
}

export default SectionCard;