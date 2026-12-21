
import { useState, useEffect } from "react";
import "../styles/Taskbar.css";

function Taskbar({
  onAppClick,
  activeApp,
  isMinimized,
}) {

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

  const taskbarApps = [...pinnedApps];

  // Add running applications to the taskbar

  if (
    activeApp &&
    !pinnedApps.some((app) => app.name === activeApp.name)
  ) {
    taskbarApps.push(activeApp);
  }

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

        {taskbarApps.map((app) => (

          <button
            key={app.name}
            className={`taskbar-icon
              ${activeApp?.name === app.name ? "running" : ""}
              ${
                activeApp?.name === app.name && !isMinimized
                  ? "focused"
                  : ""
              }`}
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
