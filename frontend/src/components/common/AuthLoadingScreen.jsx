import { useEffect, useState } from "react";

const messages = [
  "Connecting market signals...",
  "Syncing portfolio engine...",
  "Preparing AI insights...",
  "Booting FirePulse...",
];

function AuthLoadingScreen({ message }) {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setIndex((prev) => (prev + 1) % messages.length);
    }, 1800);

    return () => clearInterval(interval);
  }, []);

  return (
    <div className="firepulse-loader">
      <div className="firepulse-loader-bg" />

      <div className="firepulse-loader-center">
        <div className="firepulse-orb">
          <div className="firepulse-ring blue" />
          <div className="firepulse-ring orange" />
          <div className="firepulse-core">🔥</div>
        </div>

        <h2 className="firepulse-loader-title">
          {message || "Entering FirePulse"}
        </h2>

        <p className="firepulse-loader-sub">
          {messages[index]}
        </p>

        <div className="firepulse-loader-bar">
          <div className="firepulse-loader-progress" />
        </div>
      </div>
    </div>
  );
}

export default AuthLoadingScreen;