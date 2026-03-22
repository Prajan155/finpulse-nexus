function ErrorMessage({
  message = "Something went wrong.",
  onRetry,
}) {
  return (
    <div className="premium-error-message" role="alert">
      <div className="premium-error-icon">!</div>

      <div className="premium-error-copy">
        <strong>Unable to load this section</strong>
        <span>{message}</span>

        {onRetry && (
          <button
            type="button"
            onClick={onRetry}
            className="error-retry-btn"
          >
            Retry
          </button>
        )}
      </div>
    </div>
  );
}

export default ErrorMessage;