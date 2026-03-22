function LoadingBar({
  height = 6,
  rounded = true,
  animated = true,
}) {
  return (
    <div className="loading-bar-shell" style={{ height }}>
      <div
        className={`loading-bar-track ${
          rounded ? "loading-bar-rounded" : ""
        }`}
      >
        <div
          className={`loading-bar-fill ${
            animated ? "loading-bar-animated" : ""
          }`}
        />
      </div>
    </div>
  );
}

export default LoadingBar;