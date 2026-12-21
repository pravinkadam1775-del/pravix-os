
import { useState, useEffect, useRef } from "react";
import "../styles/Notepad.css";

const STORAGE_KEY = "pravix-notepad-files";
const OLD_STORAGE_KEY = "pravix-notepad";

// Create a document

function createDocument(
  filename = "Untitled.txt",
  content = ""
) {
  return {
    id: crypto.randomUUID(),
    filename,
    content,
    updatedAt: new Date().toISOString(),
  };
}

// Load saved documents

function loadDocuments() {
  try {
    const saved = JSON.parse(
      localStorage.getItem(STORAGE_KEY)
    );

    if (Array.isArray(saved)) {
      return saved;
    }

    // Preserve document from previous version

    const oldDocument = JSON.parse(
      localStorage.getItem(OLD_STORAGE_KEY)
    );

    if (oldDocument) {
      return [
        createDocument(
          oldDocument.filename || "Untitled.txt",
          oldDocument.content || ""
        ),
      ];
    }
  } catch (error) {
    console.error("Unable to load documents", error);
  }

  return [createDocument()];
}

function Notepad() {
  const [documents, setDocuments] =
    useState(loadDocuments);

  const [activeId, setActiveId] = useState(
    () => documents[0]?.id || null
  );

  const [search, setSearch] = useState("");

  const [status, setStatus] = useState("Ready");

  const fileInput = useRef(null);

  const activeDocument = documents.find(
    (doc) => doc.id === activeId
  );

  // Automatically save all documents

  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(documents)
      );

      setStatus("Auto-saved");
    } catch {
      setStatus("Storage unavailable");
    }
  }, [documents]);

  // Create a unique filename

  function getUniqueName(name) {
    const existingNames = new Set(
      documents.map((doc) =>
        doc.filename.toLowerCase()
      )
    );

    if (!existingNames.has(name.toLowerCase())) {
      return name;
    }

    const extensionIndex = name.lastIndexOf(".");

    const base =
      extensionIndex > 0
        ? name.slice(0, extensionIndex)
        : name;

    const extension =
      extensionIndex > 0
        ? name.slice(extensionIndex)
        : "";

    let number = 1;

    while (
      existingNames.has(
        `${base}-${number}${extension}`.toLowerCase()
      )
    ) {
      number++;
    }

    return `${base}-${number}${extension}`;
  }

  // Create a new file

  function newFile() {
    const newDocument = createDocument(
      getUniqueName("Untitled.txt")
    );

    setDocuments((previous) => [
      ...previous,
      newDocument,
    ]);

    setActiveId(newDocument.id);
    setSearch("");
    setStatus("New document created");
  }

  // Update the selected document

  function updateDocument(field, value) {
    setDocuments((previous) =>
      previous.map((doc) =>
        doc.id === activeId
          ? {
              ...doc,
              [field]: value,
              updatedAt: new Date().toISOString(),
            }
          : doc
      )
    );
  }

  // Save all documents

  function saveFile() {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(documents)
      );

      setStatus("Saved successfully");
    } catch {
      setStatus("Unable to save");
    }
  }

  // Import a text file

  async function openFile(event) {
    const file = event.target.files?.[0];

    if (!file) return;

    try {
      const content = await file.text();

      const importedDocument = createDocument(
        getUniqueName(file.name),
        content
      );

      setDocuments((previous) => [
        ...previous,
        importedDocument,
      ]);

      setActiveId(importedDocument.id);
      setSearch("");
      setStatus("File imported");
    } catch {
      setStatus("Unable to open file");
    } finally {
      event.target.value = "";
    }
  }

  // Download the selected document

  function downloadFile() {
    if (!activeDocument) return;

    const blob = new Blob(
      [activeDocument.content],
      { type: "text/plain;charset=utf-8" }
    );

    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");

    const name =
      activeDocument.filename.trim() ||
      "Untitled.txt";

    link.href = url;

    link.download = name.toLowerCase().endsWith(".txt")
      ? name
      : `${name}.txt`;

    document.body.appendChild(link);

    link.click();
    link.remove();

    setTimeout(() => URL.revokeObjectURL(url), 1000);

    setStatus("Download requested");
  }

  // Copy document content

  async function copyText() {
    if (!activeDocument) return;

    try {
      await navigator.clipboard.writeText(
        activeDocument.content
      );

      setStatus("Copied to clipboard");
    } catch {
      setStatus("Unable to copy");
    }
  }

  // Clear the selected document

  function clearText() {
    if (!activeDocument) return;

    if (!window.confirm("Clear this document?")) {
      return;
    }

    updateDocument("content", "");
  }

  // Delete the selected document

  function deleteFile() {
    if (!activeDocument) return;

    const confirmed = window.confirm(
      `Delete "${activeDocument.filename}" permanently?`
    );

    if (!confirmed) return;

    const remainingDocuments = documents.filter(
      (doc) => doc.id !== activeId
    );

    setDocuments(remainingDocuments);

    setActiveId(
      remainingDocuments[0]?.id || null
    );

    setStatus("Document deleted");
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

  // Search documents

  const filteredDocuments = documents.filter(
    (doc) =>
      doc.filename
        .toLowerCase()
        .includes(search.toLowerCase())
  );

  // Document statistics

  const content = activeDocument?.content || "";

  const words = content.trim()
    ? content.trim().split(/\s+/).length
    : 0;

  const characters = content.length;

  const lines = content.split("\n").length;

  return (
    <div
      className="notepad-app"
      onKeyDown={handleKeyboard}
    >
      {/* Header */}

      <div className="notepad-header">
        <h2>PRAVIX Notepad</h2>

        <span>Multi-Document Editor</span>
      </div>

      <div className="notepad-layout">

        {/* File management sidebar */}

        <aside className="notepad-sidebar">

          <button
            className="notepad-new-button"
            onClick={newFile}
          >
            + New File
          </button>

          <input
            className="notepad-search"
            type="text"
            placeholder="Search files..."
            aria-label="Search documents"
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
                className={`notepad-file-item
                  ${
                    activeId === doc.id
                      ? "active"
                      : ""
                  }`}
                title={doc.filename}
                onClick={() => {
                  setActiveId(doc.id);
                  setStatus("Document opened");
                }}
              >
                <span>📄</span>

                <span className="notepad-file-name">
                  {doc.filename || "Untitled.txt"}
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

        {/* Main editor */}

        <div className="notepad-main">

          <div className="notepad-toolbar">

            <button
              onClick={() => fileInput.current.click()}
            >
              📂 Open
            </button>

            <button
              onClick={saveFile}
              disabled={!activeDocument}
            >
              💾 Save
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
              {/* Filename */}

              <input
                className="notepad-filename"
                type="text"
                aria-label="Filename"
                placeholder="Enter filename"
                value={activeDocument.filename}
                onChange={(event) =>
                  updateDocument(
                    "filename",
                    event.target.value
                  )
                }
              />

              {/* Text editor */}

              <textarea
                className="notepad-editor"
                aria-label="Document content"
                placeholder="Start writing here..."
                spellCheck={false}
                value={activeDocument.content}
                onChange={(event) =>
                  updateDocument(
                    "content",
                    event.target.value
                  )
                }
              />

              {/* Status bar */}

              <div className="notepad-statusbar">

                <div className="notepad-statistics">
                  <span>Lines: {lines}</span>
                  <span>Words: {words}</span>
                  <span>Characters: {characters}</span>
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
