
import { useState, useEffect, useRef } from "react";

import {
  getFiles,
  createItem,
  renameItem,
  deleteItem,
  updateFile,
  getUniqueName,
  ensureDocumentsFolder,
  migrateNotepadFiles,
} from "../services/fileSystem";

import "../styles/Notepad.css";

function Notepad({ requestedFile }) {
  const [documents, setDocuments] = useState([]);

  const [activeId, setActiveId] = useState(null);

  const [search, setSearch] = useState("");

  const [status, setStatus] = useState("Ready");

  const fileInput = useRef(null);

  // Synchronize with virtual file system

  useEffect(() => {
    function refreshDocuments() {
      try {
        const files = getFiles().filter(
          (file) => file.type === "file"
        );

        setDocuments(files);

        setActiveId((previous) =>
          files.some((file) => file.id === previous)
            ? previous
            : files[0]?.id || null
        );
      } catch {
        setStatus("Unable to load documents");
      }
    }

    try {
      migrateNotepadFiles();
    } catch {
      setStatus("Migration failed - old data retained");
    }

    refreshDocuments();

    window.addEventListener(
      "pravix-files-changed",
      refreshDocuments
    );

    window.addEventListener(
      "storage",
      refreshDocuments
    );

    return () => {
      window.removeEventListener(
        "pravix-files-changed",
        refreshDocuments
      );

      window.removeEventListener(
        "storage",
        refreshDocuments
      );
    };
  }, []);

  // Open a file requested by File Manager

  useEffect(() => {
    if (requestedFile?.id) {
      setActiveId(requestedFile.id);
      setSearch("");
      setStatus("Document opened");
    }
  }, [requestedFile]);

  const activeDocument = documents.find(
    (doc) => doc.id === activeId
  );

  // Create a new document

  function newFile() {
    try {
      const parentId = ensureDocumentsFolder();

      const name = getUniqueName(
        "Untitled.txt",
        parentId
      );

      const file = createItem(
        name,
        "file",
        parentId
      );

      setActiveId(file.id);
      setSearch("");
      setStatus("New document created");
    } catch (error) {
      setStatus(error.message);
    }
  }

  // Automatically save document content

  function changeContent(content) {
    if (!activeDocument) return;

    try {
      updateFile(activeDocument.id, content);

      setStatus("Auto-saved");
    } catch (error) {
      setStatus(error.message);
    }
  }

  // Rename document

  function renameFile() {
    if (!activeDocument) return;

    const name = window.prompt(
      "Enter filename:",
      activeDocument.name
    );

    if (name === null) return;

    try {
      renameItem(activeDocument.id, name);

      setStatus("Document renamed");
    } catch (error) {
      window.alert(error.message);
    }
  }

  // Save document

  function saveFile() {
    if (!activeDocument) return;

    try {
      updateFile(
        activeDocument.id,
        activeDocument.content || ""
      );

      setStatus("Saved successfully");
    } catch (error) {
      setStatus(error.message);
    }
  }

  // Import text file

  async function openFile(event) {
    const file = event.target.files?.[0];

    if (!file) return;

    try {
      const content = await file.text();

      const parentId = ensureDocumentsFolder();

      const name = getUniqueName(
        file.name,
        parentId
      );

      const importedFile = createItem(
        name,
        "file",
        parentId,
        content
      );

      setActiveId(importedFile.id);
      setSearch("");
      setStatus("File imported");
    } catch (error) {
      setStatus(error.message);
    } finally {
      event.target.value = "";
    }
  }

  // Download document

  function downloadFile() {
    if (!activeDocument) return;

    const blob = new Blob(
      [activeDocument.content || ""],
      { type: "text/plain;charset=utf-8" }
    );

    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");

    link.href = url;
    link.download = activeDocument.name;

    document.body.appendChild(link);

    link.click();
    link.remove();

    setTimeout(
      () => URL.revokeObjectURL(url),
      1000
    );

    setStatus("Download requested");
  }

  // Copy text

  async function copyText() {
    if (!activeDocument) return;

    try {
      await navigator.clipboard.writeText(
        activeDocument.content || ""
      );

      setStatus("Copied to clipboard");
    } catch {
      setStatus("Unable to copy");
    }
  }

  // Clear document

  function clearText() {
    if (!activeDocument) return;

    if (!window.confirm("Clear this document?")) {
      return;
    }

    changeContent("");
  }

  // Delete document

  function deleteFile() {
    if (!activeDocument) return;

    if (
      !window.confirm(
        `Delete "${activeDocument.name}" permanently?`
      )
    ) {
      return;
    }

    try {
      deleteItem(activeDocument.id);

      setStatus("Document deleted");
    } catch (error) {
      setStatus(error.message);
    }
  }

  // Keyboard shortcuts

  function handleKeyboard(event) {
    if (!event.ctrlKey && !event.metaKey) return;

    const key = event.key.toLowerCase();

    if (key === "s") {
      event.preventDefault();
      saveFile();
    }

    if (key === "n") {
      event.preventDefault();
      newFile();
    }
  }

  const filteredDocuments = documents.filter(
    (doc) =>
      doc.name
        .toLowerCase()
        .includes(search.toLowerCase())
  );

  const content = activeDocument?.content || "";

  const words = content.trim()
    ? content.trim().split(/\s+/).length
    : 0;

  const lines = content.split("\n").length;

  return (
    <div
      className="notepad-app"
      onKeyDown={handleKeyboard}
    >
      <div className="notepad-header">
        <h2>PRAVIX Notepad</h2>
        <span>Shared File System</span>
      </div>

      <div className="notepad-layout">

        <aside className="notepad-sidebar">

          <button
            className="notepad-new-button"
            onClick={newFile}
          >
            + New File
          </button>

          <input
            className="notepad-search"
            placeholder="Search files..."
            aria-label="Search files"
            value={search}
            onChange={(event) =>
              setSearch(event.target.value)
            }
          />

          <div className="notepad-sidebar-title">
            MY DOCUMENTS ({documents.length})
          </div>

          <div className="notepad-file-list">

            {filteredDocuments.map((doc) => (
              <button
                key={doc.id}
                className={`notepad-file-item ${
                  activeId === doc.id ? "active" : ""
                }`}
                onClick={() => {
                  setActiveId(doc.id);
                  setStatus("Document opened");
                }}
              >
                <span>📄</span>

                <span className="notepad-file-name">
                  {doc.name}
                </span>
              </button>
            ))}

            {filteredDocuments.length === 0 && (
              <p className="notepad-no-files">
                No documents found
              </p>
            )}

          </div>

        </aside>

        <div className="notepad-main">

          <div className="notepad-toolbar">

            <button
              onClick={() => fileInput.current.click()}
            >
              📂 Import
            </button>

            <button
              onClick={saveFile}
              disabled={!activeDocument}
            >
              💾 Save
            </button>

            <button
              onClick={renameFile}
              disabled={!activeDocument}
            >
              Rename
            </button>

            <button
              onClick={downloadFile}
              disabled={!activeDocument}
            >
              ⬇ Download
            </button>

            <button
              onClick={copyText}
              disabled={!activeDocument}
            >
              📋 Copy
            </button>

            <button
              onClick={clearText}
              disabled={!activeDocument}
            >
              Clear
            </button>

            <button
              className="notepad-delete"
              onClick={deleteFile}
              disabled={!activeDocument}
            >
              🗑 Delete
            </button>

          </div>

          <input
            ref={fileInput}
            type="file"
            accept=".txt,text/plain"
            onChange={openFile}
            hidden
          />

          {activeDocument ? (
            <>
              <input
                className="notepad-filename"
                value={activeDocument.name}
                aria-label="Current filename"
                readOnly
                onDoubleClick={renameFile}
                title="Double-click to rename"
              />

              <textarea
                className="notepad-editor"
                aria-label="Document content"
                placeholder="Start writing here..."
                spellCheck={false}
                value={content}
                onChange={(event) =>
                  changeContent(event.target.value)
                }
              />

              <div className="notepad-statusbar">

                <div className="notepad-statistics">
                  <span>Lines: {lines}</span>
                  <span>Words: {words}</span>
                  <span>Characters: {content.length}</span>
                </div>

                <span
                  className="notepad-status"
                  role="status"
                >
                  {status}
                </span>

              </div>
            </>
          ) : (
            <div className="notepad-empty">
              <span>📝</span>

              <h3>No document selected</h3>

              <p>Create a new file to start writing.</p>

              <button onClick={newFile}>
                + Create Document
              </button>
            </div>
          )}

        </div>

      </div>

    </div>
  );
}

export default Notepad;
