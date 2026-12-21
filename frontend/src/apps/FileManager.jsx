
import { useState, useEffect } from "react";

import {
  getFiles,
  createItem,
  renameItem,
  deleteItem,
  getPath,
} from "../services/fileSystem";

import "../styles/FileManager.css";

function FileManager({ onOpenFile }) {
  const [files, setFiles] = useState([]);

  const [currentFolder, setCurrentFolder] =
    useState("root");

  const [navigationHistory, setNavigationHistory] =
    useState([]);

  const [selectedId, setSelectedId] =
    useState(null);

  const [search, setSearch] = useState("");

  const [status, setStatus] = useState("Ready");

  // Load and synchronize files

  useEffect(() => {
    function refreshFiles() {
      try {
        const updatedFiles = getFiles();

        setFiles(updatedFiles);

        setCurrentFolder((previous) =>
          previous === "root" ||
          updatedFiles.some(
            (file) =>
              file.id === previous &&
              file.type === "folder"
          )
            ? previous
            : "root"
        );

        setSelectedId((previous) =>
          updatedFiles.some(
            (file) => file.id === previous
          )
            ? previous
            : null
        );

        setNavigationHistory((previous) =>
          previous.filter(
            (id) =>
              id === "root" ||
              updatedFiles.some(
                (file) =>
                  file.id === id &&
                  file.type === "folder"
              )
          )
        );
      } catch {
        setStatus("Unable to load virtual storage");
      }
    }

    refreshFiles();

    window.addEventListener(
      "pravix-files-changed",
      refreshFiles
    );

    window.addEventListener(
      "storage",
      refreshFiles
    );

    return () => {
      window.removeEventListener(
        "pravix-files-changed",
        refreshFiles
      );

      window.removeEventListener(
        "storage",
        refreshFiles
      );
    };
  }, []);

  // Find selected item

  const selectedItem = files.find(
    (file) =>
      file.id === selectedId &&
      file.parentId === currentFolder
  );

  // Filter and sort files

  const visibleFiles = files
    .filter(
      (file) =>
        file.parentId === currentFolder &&
        file.name
          .toLowerCase()
          .includes(search.toLowerCase())
    )
    .sort((a, b) => {
      if (a.type !== b.type) {
        return a.type === "folder" ? -1 : 1;
      }

      return a.name.localeCompare(b.name);
    });

  // Generate current folder path

  let path = [
    {
      id: "root",
      name: "Home",
    },
  ];

  try {
    path = getPath(currentFolder);
  } catch {
    // Use default path if storage is unavailable
  }

  // Navigate into folder

  function navigate(folderId) {
    if (folderId === currentFolder) return;

    if (
      folderId !== "root" &&
      !files.some(
        (file) =>
          file.id === folderId &&
          file.type === "folder"
      )
    ) {
      setStatus("Folder not found");
      return;
    }

    setNavigationHistory((previous) => [
      ...previous,
      currentFolder,
    ]);

    setCurrentFolder(folderId);

    setSelectedId(null);

    setSearch("");

    setStatus("Ready");
  }

  // Back navigation

  function goBack() {
    if (!navigationHistory.length) return;

    const previousFolder =
      navigationHistory[
        navigationHistory.length - 1
      ];

    setCurrentFolder(previousFolder);

    setNavigationHistory((previous) =>
      previous.slice(0, -1)
    );

    setSelectedId(null);

    setSearch("");

    setStatus("Ready");
  }

  // Navigate to parent folder

  function goUp() {
    if (currentFolder === "root") return;

    const folder = files.find(
      (file) => file.id === currentFolder
    );

    navigate(folder?.parentId || "root");
  }

  // Create new folder

  function newFolder() {
    const name = window.prompt(
      "Enter folder name:",
      "New Folder"
    );

    if (name === null) return;

    try {
      const folder = createItem(
        name,
        "folder",
        currentFolder
      );

      setSelectedId(folder.id);

      setSearch("");

      setStatus("Folder created successfully");
    } catch (error) {
      window.alert(error.message);
    }
  }

  // Create new text file

  function newFile() {
    const name = window.prompt(
      "Enter file name:",
      "NewFile.txt"
    );

    if (name === null) return;

    try {
      const cleanedName = name.trim();

      if (!cleanedName) {
        throw new Error("Name cannot be empty");
      }

      const filename =
        cleanedName.toLowerCase().endsWith(".txt")
          ? cleanedName
          : `${cleanedName}.txt`;

      const file = createItem(
        filename,
        "file",
        currentFolder
      );

      setSelectedId(file.id);

      setSearch("");

      setStatus("File created successfully");
    } catch (error) {
      window.alert(error.message);
    }
  }

  // Open folder or launch Notepad

  function openItem(item) {
    if (!item) return;

    if (item.type === "folder") {
      navigate(item.id);
    } else {
      if (typeof onOpenFile === "function") {
        onOpenFile(item.id);

        setStatus(
          `Opened ${item.name} in Notepad`
        );
      } else {
        setStatus("Notepad integration unavailable");
      }
    }
  }

  // Rename selected file or folder

  function renameSelected() {
    if (!selectedItem) return;

    const name = window.prompt(
      "Enter new name:",
      selectedItem.name
    );

    if (name === null) return;

    try {
      renameItem(selectedItem.id, name);

      setStatus("Item renamed successfully");
    } catch (error) {
      window.alert(error.message);
    }
  }

  // Delete selected file or folder

  function deleteSelected() {
    if (!selectedItem) return;

    const message =
      selectedItem.type === "folder"
        ? `Permanently delete "${selectedItem.name}" and all its contents?`
        : `Permanently delete "${selectedItem.name}"?`;

    if (!window.confirm(message)) return;

    try {
      deleteItem(selectedItem.id);

      setSelectedId(null);

      setStatus("Item deleted successfully");
    } catch (error) {
      window.alert(error.message);
    }
  }

  // Download selected text file

  function downloadSelected() {
    if (
      !selectedItem ||
      selectedItem.type !== "file"
    ) {
      return;
    }

    const blob = new Blob(
      [selectedItem.content || ""],
      {
        type: "text/plain;charset=utf-8",
      }
    );

    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");

    link.href = url;

    link.download = selectedItem.name;

    document.body.appendChild(link);

    link.click();

    link.remove();

    setTimeout(
      () => URL.revokeObjectURL(url),
      1000
    );

    setStatus("Download requested");
  }

  // Keyboard shortcuts

  function handleKeyboard(event) {
    if (
      event.target.tagName === "INPUT" ||
      event.target.tagName === "TEXTAREA"
    ) {
      return;
    }

    if (event.key === "Delete" && selectedItem) {
      event.preventDefault();

      deleteSelected();
    }

    if (event.key === "F2" && selectedItem) {
      event.preventDefault();

      renameSelected();
    }
  }

  // Quick access folders

  const quickAccess = [
    {
      id: "root",
      name: "Home",
      icon: "🏠",
    },

    ...files
      .filter(
        (file) =>
          file.parentId === "root" &&
          file.type === "folder"
      )
      .map((file) => ({
        ...file,

        icon:
          file.id === "desktop"
            ? "🖥️"
            : file.id === "downloads"
            ? "📥"
            : file.id === "pictures"
            ? "🖼️"
            : "📁",
      })),
  ];

  return (
    <div
      className="fm-app"
      onKeyDown={handleKeyboard}
      tabIndex={0}
    >

      {/* Header */}

      <div className="fm-header">

        <h2>PRAVIX File Manager</h2>

        <span>Shared Virtual File System</span>

      </div>

      {/* Toolbar */}

      <div className="fm-toolbar">

        <button
          onClick={goBack}
          disabled={!navigationHistory.length}
          title="Go back"
        >
          ← Back
        </button>

        <button
          onClick={goUp}
          disabled={currentFolder === "root"}
          title="Go to parent folder"
        >
          ↑ Up
        </button>

        <button
          onClick={newFolder}
          title="Create new folder"
        >
          + Folder
        </button>

        <button
          onClick={newFile}
          title="Create new text file"
        >
          + File
        </button>

        <button
          disabled={!selectedItem}
          onClick={() => openItem(selectedItem)}
        >
          Open
        </button>

        <button
          disabled={!selectedItem}
          onClick={renameSelected}
          title="Rename selected item (F2)"
        >
          Rename
        </button>

        <button
          disabled={!selectedItem}
          onClick={deleteSelected}
          className="fm-delete"
          title="Delete selected item"
        >
          Delete
        </button>

        <button
          disabled={selectedItem?.type !== "file"}
          onClick={downloadSelected}
        >
          Download
        </button>

      </div>

      {/* Address bar */}

      <div className="fm-address">

        {path.map((folder, index) => (
          <span key={folder.id}>

            {index > 0 && " / "}

            <button
              onClick={() => navigate(folder.id)}
            >
              {folder.name}
            </button>

          </span>
        ))}

      </div>

      {/* Main layout */}

      <div className="fm-layout">

        {/* Sidebar */}

        <aside className="fm-sidebar">

          <div className="fm-sidebar-title">
            QUICK ACCESS
          </div>

          {quickAccess.map((folder) => (
            <button
              key={folder.id}
              className={
                currentFolder === folder.id
                  ? "active"
                  : ""
              }
              onClick={() => navigate(folder.id)}
            >

              <span>{folder.icon}</span>

              {folder.name}

            </button>
          ))}

        </aside>

        {/* Main file area */}

        <main className="fm-main">

          {/* Search bar */}

          <input
            className="fm-search"
            type="text"
            placeholder="Search current folder..."
            aria-label="Search current folder"
            value={search}
            onChange={(event) =>
              setSearch(event.target.value)
            }
          />

          {/* File and folder grid */}

          <div className="fm-grid">

            {visibleFiles.map((item) => (
              <button
                key={item.id}
                className={`fm-item ${
                  selectedId === item.id
                    ? "selected"
                    : ""
                }`}
                title={item.name}
                aria-pressed={selectedId === item.id}
                onClick={() =>
                  setSelectedId(item.id)
                }
                onDoubleClick={() =>
                  openItem(item)
                }
                onKeyDown={(event) => {
                  if (event.key === "Enter") {
                    event.preventDefault();
                    openItem(item);
                  }
                }}
              >

                <span className="fm-item-icon">

                  {item.type === "folder"
                    ? "📁"
                    : "📄"}

                </span>

                <span className="fm-item-name">

                  {item.name}

                </span>

              </button>
            ))}

            {/* Empty folder message */}

            {visibleFiles.length === 0 && (
              <div className="fm-empty">

                <span>📂</span>

                <p>
                  {search
                    ? "No matching items found"
                    : "This folder is empty"}
                </p>

              </div>
            )}

          </div>

        </main>

      </div>

      {/* Status bar */}

      <div className="fm-statusbar">

        <span>
          {visibleFiles.length} items
        </span>

        <span role="status">
          {status}
        </span>

        <span>
          ● Virtual Storage
        </span>

      </div>

    </div>
  );
}

export default FileManager;
