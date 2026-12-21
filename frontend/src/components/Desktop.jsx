
import { useState, useRef } from "react";

import DesktopIcon from "./DesktopIcon";
import Taskbar from "./Taskbar";
import StartMenu from "./StartMenu";
import Window from "./Window";

import Calculator from "../apps/Calculator";
import Notepad from "../apps/Notepad";

import "../styles/Desktop.css";

const apps = [
  { id: 1, icon: "📁", name: "File Manager" },
  { id: 2, icon: "📝", name: "Notepad" },
  { id: 3, icon: "🧮", name: "Calculator" },
  { id: 4, icon: "💻", name: "Terminal" },
  { id: 5, icon: "🤖", name: "PRAVIX AI" },
  { id: 6, icon: "⚙️", name: "Settings" },
];

function bringToFront(items, id) {
  const sorted = [...items].sort(
    (a, b) => a.zIndex - b.zIndex
  );

  const selected = sorted.find(
    (item) => item.id === id
  );

  if (!selected) return items;

  const remaining = sorted.filter(
    (item) => item.id !== id
  );

  return [...remaining, selected].map(
    (item, index) => ({
      ...item,
      zIndex: 20 + index,
    })
  );
}

// Load built-in applications

function renderApplication(app) {
  switch (app.name) {

    case "Calculator":
      return <Calculator />;

    case "Notepad":
      return <Notepad />;

    default:
      return (
        <div className="app-placeholder">

          <div className="placeholder-icon">
            {app.icon}
          </div>

          <h2>{app.name}</h2>

          <p>Application is under development.</p>

        </div>
      );
  }
}

function Desktop() {
  const desktopRef = useRef(null);

  const [windows, setWindows] = useState([]);

  const [showStartMenu, setShowStartMenu] =
    useState(false);

  function openApp(name) {
    if (name === "Start Menu") {
      setShowStartMenu((previous) => !previous);
      return;
    }

    const app = apps.find(
      (item) => item.name === name
    );

    if (!app) return;

    const desktop = desktopRef.current;

    const width = Math.min(
      650,
      desktop.clientWidth - 20
    );

    const height = Math.min(
      400,
      desktop.clientHeight - 80
    );

    setWindows((previous) => {
      const existing = previous.find(
        (item) => item.id === app.id
      );

      if (existing) {
        const updated = previous.map((item) =>
          item.id === app.id
            ? { ...item, isMinimized: false }
            : item
        );

        return bringToFront(updated, app.id);
      }

      const offset = previous.length * 25;

      const maxX = Math.max(
        0,
        desktop.clientWidth - width
      );

      const maxY = Math.max(
        0,
        desktop.clientHeight - height - 60
      );

      const newWindow = {
        ...app,

        x: Math.max(
          0,
          Math.min(
            maxX,
            (desktop.clientWidth - width) / 2
              + offset
          )
        ),

        y: Math.max(
          0,
          Math.min(
            maxY,
            (desktop.clientHeight - height - 60)
              / 2 + offset
          )
        ),

        isMinimized: false,
        isMaximized: false,
        zIndex: 20,
      };

      return bringToFront(
        [...previous, newWindow],
        app.id
      );
    });

    setShowStartMenu(false);
  }

  function closeApp(id) {
    setWindows((previous) =>
      previous.filter((item) => item.id !== id)
    );
  }

  function minimizeApp(id) {
    setWindows((previous) =>
      previous.map((item) =>
        item.id === id
          ? { ...item, isMinimized: true }
          : item
      )
    );
  }

  function maximizeApp(id) {
    setWindows((previous) =>
      bringToFront(
        previous.map((item) =>
          item.id === id
            ? {
                ...item,
                isMaximized: !item.isMaximized,
              }
            : item
        ),
        id
      )
    );
  }

  function focusApp(id) {
    setWindows((previous) =>
      bringToFront(previous, id)
    );
  }

  function moveApp(id, x, y) {
    setWindows((previous) =>
      previous.map((item) =>
        item.id === id
          ? { ...item, x, y }
          : item
      )
    );
  }

  const focusedApp = windows
    .filter((item) => !item.isMinimized)
    .reduce(
      (highest, item) =>
        !highest || item.zIndex > highest.zIndex
          ? item
          : highest,
      null
    );

  function handleTaskbarClick(name) {
    if (name === "Start Menu") {
      openApp(name);
      return;
    }

    const existing = windows.find(
      (item) => item.name === name
    );

    if (
      existing &&
      !existing.isMinimized &&
      focusedApp?.id === existing.id
    ) {
      minimizeApp(existing.id);
      setShowStartMenu(false);
    } else {
      openApp(name);
    }
  }

  return (
    <div
      className="pravix-desktop"
      ref={desktopRef}
    >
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

      {/* Application windows */}

      {windows.map((app) => (
        <Window
          key={app.id}
          app={app}
          onClose={closeApp}
          onMinimize={minimizeApp}
          onMaximize={maximizeApp}
          onFocus={focusApp}
          onMove={moveApp}
        >
          {renderApplication(app)}
        </Window>
      ))}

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
        windows={windows}
        focusedApp={focusedApp}
      />

    </div>
  );
}

export default Desktop;
