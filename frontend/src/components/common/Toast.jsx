function Toast({
  message,
  type = "success",
  duration = 2200,
  onClose,
}) {
  useEffect(() => {
    const timer = setTimeout(onClose, duration);
    return () => clearTimeout(timer);
  }, [onClose, duration]);

  return (
    <div className={`toast premium-toast ${type}`}>
      <span className="toast-dot" />
      <span>{message}</span>
    </div>
  );
}

export default Toast;