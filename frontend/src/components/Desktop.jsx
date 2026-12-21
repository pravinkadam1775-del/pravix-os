
import { useState } from "react";
import DesktopIcon from "./DesktopIcon";
import Taskbar from "./Taskbar";
import StartMenu from "./StartMenu";
import Window from "./Window";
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

  const [activeApp, setActiveApp] = useState(null);

  const [showStartMenu, setShowStartMenu] =
    useState(false);

  const [isMinimized, setIsMinimized] =
    useState(false);

  const [isMaximized, setIsMaximized] =
    useState(false);

  // Open application

  function openApp(name) {

    if (name === "Start Menu") {
      setShowStartMenu((previous) => !previous);
      return;
    }

    const app = apps.find((item) => item.name === name);

    if (!app) return;

    if (activeApp?.id !== app.id) {
      setIsMaximized(false);
    }

    setActiveApp(app);
    setIsMinimized(false);
    setShowStartMenu(false);
  }

  // Close application

  function closeApp() {
    setActiveApp(null);
    setIsMinimized(false);
    setIsMaximized(false);
  }

  // Minimize application

  function minimizeApp() {
    setIsMinimized(true);
  }

  // Maximize or restore application

  function maximizeApp() {
    setIsMaximized((previous) => !previous);
  }

  // Handle taskbar application clicks

  function handleTaskbarClick(name) {

    if (name === "Start Menu") {
      openApp(name);
      return;
    }

    if (activeApp?.name === name) {
      setIsMinimized((previous) => !previous);
      setShowStartMenu(false);
    } else {
      openApp(name);
    }
  }

  return (
    <div className="pravix-desktop">

      <div className="background-glow"></div>

      {/* Desktop icons */}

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

      {/* Desktop branding */}

      <div className="desktop-brand">

        <div className="pravix-logo">P</div>

        <h1>PRAVIX OS</h1>

        <p>Your Digital Universe.</p>

      </div>

      {/* Developer watermark */}

      <div className="desktop-watermark">

        <h4>PRAVIX OS</h4>

        <p>Developer Preview 1.0.0</p>

        <p>Developed by Pravin Kadam</p>

      </div>

      {/* Application window */}

      {activeApp && (
        <Window
          key={activeApp.id}
          title={activeApp.name}
          icon={activeApp.icon}
          onClose={closeApp}
          onMinimize={minimizeApp}
          onMaximize={maximizeApp}
          isMinimized={isMinimized}
          isMaximized={isMaximized}
        >

          <div className="app-placeholder">

            <div className="placeholder-icon">
              {activeApp.icon}
            </div>

            <h2>{activeApp.name}</h2>

            <p>Application is under development.</p>

          </div>

        </Window>
      )}

      {/* Start Menu */}

      {showStartMenu && (
        <StartMenu
          apps={apps}
          onAppClick={openApp}
          onClose={() => setShowStartMenu(false)}
        />
      )}

      {/* Taskbar */}

      <Taskbar
        onAppClick={handleTaskbarClick}
        activeApp={activeApp}
        isMinimized={isMinimized}
      />

    </div>
  );
}

export default Desktop;
