function LoadingSpinner({
  text = "Loading...",
  fullPage = false,
}) {
  return (
    <div
      className={`loading-spinner-wrapper premium-loading-spinner ${
        fullPage ? "fullscreen-loader" : ""
      }`}
    >
      <div className="loading-spinner-orbit">
        <div className="loading-spinner-circle" />
        <div className="loading-spinner-core" />
      </div>

      {text && <span className="loading-spinner-text">{text}</span>}
    </div>
  );
}

export default LoadingSpinner;