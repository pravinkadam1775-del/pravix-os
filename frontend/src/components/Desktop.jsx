
import { useState } from "react";
import DesktopIcon from "./DesktopIcon";
import Taskbar from "./Taskbar";
import StartMenu from "./StartMenu";
import "../styles/Desktop.css";

const apps = [
  { id: 1, icon: "📁", name: "File Manager" },
  { id: 2, icon: "📝", name: "Notepad" },
  { id: 3, icon: "🧮", name: "Calculator" },
  { id: 4, icon: "💻", name: "Terminal" },
  { id: 5, icon: "🤖", name: "PRAVIX AI" },
  { id: 6, icon: "⚙️", name: "Settings" },
];

function Desktop() {
  const [selectedApp, setSelectedApp] = useState("");
  const [showStartMenu, setShowStartMenu] = useState(false);

  function openApp(name) {
    if (name === "Start Menu") {
      setShowStartMenu((previous) => !previous);
      return;
    }

    setSelectedApp(name);
    setShowStartMenu(false);
  }

  return (
    <div className="pravix-desktop">

      <div className="background-glow"></div>

      <div className="desktop-icons">
        {apps.map((app) => (
          <DesktopIcon
            key={app.id}
            icon={app.icon}
            name={app.name}
            onClick={() => openApp(app.name)}
          />
        ))}
      </div>

      <div className="desktop-brand">

        <div className="pravix-logo">P</div>

        <h1>PRAVIX OS</h1>

        <p>Your Digital Universe.</p>

        {selectedApp && (
          <div className="selected-app" role="status">
            {selectedApp} selected
          </div>
        )}

      </div>

      <div className="desktop-watermark">
        <h4>PRAVIX OS</h4>
        <p>Developer Preview 1.0.0</p>
        <p>Developed by Pravin Kadam</p>
      </div>

      {showStartMenu && (
        <StartMenu
          apps={apps}
          onAppClick={openApp}
          onClose={() => setShowStartMenu(false)}
        />
      )}

      <Taskbar onAppClick={openApp} />

    </div>
  );
}

export default Desktop;
