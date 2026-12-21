
import { useState, useRef, useEffect } from "react";

import DesktopIcon from "./DesktopIcon";
import Taskbar from "./Taskbar";
import StartMenu from "./StartMenu";
import Window from "./Window";

import Calculator from "../apps/Calculator";
import Notepad from "../apps/Notepad";
import Terminal from "../apps/Terminal";
import FileManager from "../apps/FileManager";

import {
  migrateNotepadFiles,
} from "../services/fileSystem";

import "../styles/Desktop.css";

// Available applications

const apps = [
  { id: 1, icon: "📁", name: "File Manager" },
  { id: 2, icon: "📝", name: "Notepad" },
  { id: 3, icon: "🧮", name: "Calculator" },
  { id: 4, icon: "💻", name: "Terminal" },
  { id: 5, icon: "🤖", name: "PRAVIX AI" },
  { id: 6, icon: "⚙️", name: "Settings" },
];

// Bring selected window to front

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

// Main Desktop component

function Desktop() {
  const desktopRef = useRef(null);

  const [windows, setWindows] = useState([]);

  const [showStartMenu, setShowStartMenu] =
    useState(false);

  const [requestedFile, setRequestedFile] =
    useState(null);

  // Migrate previously saved Notepad documents

  useEffect(() => {
    try {
      migrateNotepadFiles();
    } catch (error) {
      console.error(
        "Notepad migration failed:",
        error
      );
    }
  }, []);

  // Open application

  function openApp(name) {
    if (name === "Start Menu") {
      setShowStartMenu(
        (previous) => !previous
      );

      return;
    }

    const app = apps.find(
      (item) => item.name === name
    );

    if (!app) return;

    const desktop = desktopRef.current;

    if (!desktop) return;

    const width = Math.min(
      650,
      desktop.clientWidth - 20
    );

    const height = Math.min(
      400,
      desktop.clientHeight - 80
    );

    setWindows((previous) => {

      // Check if application is already open

      const existing = previous.find(
        (item) => item.id === app.id
      );

      if (existing) {
        const updated = previous.map(
          (item) =>
            item.id === app.id
              ? {
                  ...item,
                  isMinimized: false,
                }
              : item
        );

        return bringToFront(
          updated,
          app.id
        );
      }

      // Calculate window position

      const offset = previous.length * 25;

      const maxX = Math.max(
        0,
        desktop.clientWidth - width
      );

      const maxY = Math.max(
        0,
        desktop.clientHeight - height - 60
      );

      // Create new application window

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

  // Open file in Notepad
  // Used by File Manager and Terminal

  function openFileInNotepad(fileId) {
    setRequestedFile({
      id: fileId,
    });

    openApp("Notepad");
  }

  // Render applications

  function renderApplication(app) {
    switch (app.name) {

      // Calculator

      case "Calculator":
        return <Calculator />;

      // Notepad

      case "Notepad":
        return (
          <Notepad
            requestedFile={requestedFile}
          />
        );

      // Terminal with Notepad integration

      case "Terminal":
        return (
          <Terminal
            onOpenFile={openFileInNotepad}
          />
        );

      // File Manager with Notepad integration

      case "File Manager":
        return (
          <FileManager
            onOpenFile={openFileInNotepad}
          />
        );

      // Upcoming applications

      default:
        return (
          <div className="app-placeholder">

            <div className="placeholder-icon">
              {app.icon}
            </div>

            <h2>{app.name}</h2>

            <p>
              Application is under development.
            </p>

          </div>
        );
    }
  }

  // Close application

  function closeApp(id) {

    if (id === 2) {
      setRequestedFile(null);
    }

    setWindows((previous) =>
      previous.filter(
        (item) => item.id !== id
      )
    );
  }

  // Minimize application

  function minimizeApp(id) {
    setWindows((previous) =>
      previous.map((item) =>
        item.id === id
          ? {
              ...item,
              isMinimized: true,
            }
          : item
      )
    );
  }

  // Maximize and restore application

  function maximizeApp(id) {
    setWindows((previous) =>
      bringToFront(
        previous.map((item) =>
          item.id === id
            ? {
                ...item,
                isMaximized:
                  !item.isMaximized,
              }
            : item
        ),
        id
      )
    );
  }

  // Focus application

  function focusApp(id) {
    setWindows((previous) =>
      bringToFront(previous, id)
    );
  }

  // Move application window

  function moveApp(id, x, y) {
    setWindows((previous) =>
      previous.map((item) =>
        item.id === id
          ? {
              ...item,
              x,
              y,
            }
          : item
      )
    );
  }

  // Find currently focused application

  const focusedApp = windows
    .filter(
      (item) => !item.isMinimized
    )
    .reduce(
      (highest, item) =>
        !highest ||
        item.zIndex > highest.zIndex
          ? item
          : highest,
      null
    );

  // Handle taskbar application clicks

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

      {/* Desktop background */}

      <div className="background-glow"></div>

      {/* Desktop application icons */}

      <div className="desktop-icons">

        {apps.map((app) => (
          <DesktopIcon
            key={app.id}
            icon={app.icon}
            name={app.name}
            onClick={() =>
              openApp(app.name)
            }
          />
        ))}

      </div>

      {/* PRAVIX OS branding */}

      <div className="desktop-brand">

        <div className="pravix-logo">
          P
        </div>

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
          onClose={() =>
            setShowStartMenu(false)
          }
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
