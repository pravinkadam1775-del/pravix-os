
import { useState, useEffect } from "react";
import "../styles/Taskbar.css";

function Taskbar({ onAppClick }) {
  const [time, setTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => {
      setTime(new Date());
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  const pinnedApps = [
    { icon: "📁", name: "File Manager" },
    { icon: "📝", name: "Notepad" },
    { icon: "💻", name: "Terminal" },
    { icon: "🤖", name: "PRAVIX AI" },
  ];

  return (
    <div className="taskbar">

      <div className="taskbar-apps">

        <button
          className="start-button"
          title="Start"
          onClick={() => onAppClick("Start Menu")}
        >
          P
        </button>

        {pinnedApps.map((app) => (
          <button
            key={app.name}
            className="taskbar-icon"
            title={app.name}
            onClick={() => onAppClick(app.name)}
          >
            {app.icon}
          </button>
        ))}

      </div>

      <div className="system-tray">

        <span title="Network status placeholder">📶</span>
        <span title="Volume placeholder">🔊</span>

        <div className="taskbar-clock">

          <div>
            {time.toLocaleTimeString("en-IN", {
              hour: "2-digit",
              minute: "2-digit",
              hour12: true,
            })}
          </div>

          <div>
            {time.toLocaleDateString("en-GB")}
          </div>

        </div>

      </div>

    </div>
  );
}

export default Taskbar;
