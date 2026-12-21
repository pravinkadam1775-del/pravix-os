
import { useState, useEffect } from "react";
import "../styles/Taskbar.css";

function Taskbar({
  onAppClick,
  windows = [],
  focusedApp,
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

  windows.forEach((app) => {
    const exists = taskbarApps.some(
      (item) => item.name === app.name
    );

    if (!exists) {
      taskbarApps.push(app);
    }
  });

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

        {taskbarApps.map((app) => {
          const running = windows.some(
            (item) => item.name === app.name
          );

          const focused =
            focusedApp?.name === app.name;

          return (
            <button
              key={app.name}
              className={`taskbar-icon
                ${running ? "running" : ""}
                ${focused ? "focused" : ""}`}
              title={app.name}
              aria-label={app.name}
              onClick={() => onAppClick(app.name)}
            >
              {app.icon}
            </button>
          );
        })}
      </div>

      <div className="system-tray">
        <span title="Network placeholder">📶</span>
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
