
const STORAGE_KEY = "pravix-file-system";

const OLD_NOTEPAD_KEY = "pravix-notepad-files";

const MIGRATION_KEY = "pravix-notepad-migrated-v1";

const defaultFiles = [
  {
    id: "desktop",
    name: "Desktop",
    type: "folder",
    parentId: "root",
  },
  {
    id: "documents",
    name: "Documents",
    type: "folder",
    parentId: "root",
  },
  {
    id: "downloads",
    name: "Downloads",
    type: "folder",
    parentId: "root",
  },
  {
    id: "pictures",
    name: "Pictures",
    type: "folder",
    parentId: "root",
  },
  {
    id: "welcome",
    name: "Welcome.txt",
    type: "file",
    parentId: "documents",
    content: "Welcome to PRAVIX OS!",
  },
];

// Load files

export function getFiles() {
  const saved = localStorage.getItem(STORAGE_KEY);

  if (saved !== null) {
    const files = JSON.parse(saved);

    if (!Array.isArray(files)) {
      throw new Error("Invalid file system data");
    }

    return files;
  }

  saveFiles(defaultFiles);

  return defaultFiles.map((file) => ({ ...file }));
}

// Save files and notify applications

export function saveFiles(files) {
  localStorage.setItem(
    STORAGE_KEY,
    JSON.stringify(files)
  );

  window.dispatchEvent(
    new Event("pravix-files-changed")
  );
}

// Validate names

function validateName(name) {
  const cleaned = name.trim();

  if (!cleaned) {
    throw new Error("Name cannot be empty");
  }

  if (
    /[\\/:*?"<>|]/.test(cleaned) ||
    cleaned === "." ||
    cleaned === ".."
  ) {
    throw new Error("Invalid name");
  }

  return cleaned;
}

// Find an item

export function getItem(id) {
  return getFiles().find(
    (file) => file.id === id
  );
}

// Generate a unique filename

export function getUniqueName(
  name,
  parentId = "documents"
) {
  const names = new Set(
    getFiles()
      .filter((file) => file.parentId === parentId)
      .map((file) => file.name.toLowerCase())
  );

  if (!names.has(name.toLowerCase())) {
    return name;
  }

  const dot = name.lastIndexOf(".");

  const base =
    dot > 0 ? name.slice(0, dot) : name;

  const extension =
    dot > 0 ? name.slice(dot) : "";

  let number = 1;

  while (
    names.has(
      `${base}-${number}${extension}`.toLowerCase()
    )
  ) {
    number++;
  }

  return `${base}-${number}${extension}`;
}

// Ensure Documents folder exists

export function ensureDocumentsFolder() {
  const files = getFiles();

  const existing = files.find(
    (file) =>
      file.id === "documents" &&
      file.type === "folder"
  );

  if (existing) {
    return existing.id;
  }

  const folder = {
    id: "documents",
    name: getUniqueName("Documents", "root"),
    type: "folder",
    parentId: "root",
  };

  saveFiles([...files, folder]);

  return folder.id;
}

// Create file or folder

export function createItem(
  name,
  type,
  parentId = "root",
  content = ""
) {
  const files = getFiles();

  const cleanedName = validateName(name);

  if (!["file", "folder"].includes(type)) {
    throw new Error("Invalid item type");
  }

  if (
    parentId !== "root" &&
    !files.some(
      (file) =>
        file.id === parentId &&
        file.type === "folder"
    )
  ) {
    throw new Error("Parent folder not found");
  }

  const exists = files.some(
    (file) =>
      file.parentId === parentId &&
      file.name.toLowerCase() ===
        cleanedName.toLowerCase()
  );

  if (exists) {
    throw new Error("Name already exists");
  }

  const item = {
    id: crypto.randomUUID(),
    name: cleanedName,
    type,
    parentId,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  if (type === "file") {
    item.content = content;
  }

  saveFiles([...files, item]);

  return item;
}

// Rename item

export function renameItem(id, newName) {
  const files = getFiles();

  const item = files.find(
    (file) => file.id === id
  );

  if (!item) {
    throw new Error("Item not found");
  }

  const cleanedName = validateName(newName);

  const exists = files.some(
    (file) =>
      file.id !== id &&
      file.parentId === item.parentId &&
      file.name.toLowerCase() ===
        cleanedName.toLowerCase()
  );

  if (exists) {
    throw new Error("Name already exists");
  }

  saveFiles(
    files.map((file) =>
      file.id === id
        ? {
            ...file,
            name: cleanedName,
            updatedAt: new Date().toISOString(),
          }
        : file
    )
  );
}

// Delete file or folder

export function deleteItem(id) {
  const files = getFiles();

  const deletedIds = new Set([id]);

  let changed = true;

  while (changed) {
    changed = false;

    files.forEach((file) => {
      if (
        deletedIds.has(file.parentId) &&
        !deletedIds.has(file.id)
      ) {
        deletedIds.add(file.id);
        changed = true;
      }
    });
  }

  saveFiles(
    files.filter(
      (file) => !deletedIds.has(file.id)
    )
  );
}

// Update file content

export function updateFile(id, content) {
  const files = getFiles();

  const item = files.find(
    (file) =>
      file.id === id &&
      file.type === "file"
  );

  if (!item) {
    throw new Error("File not found");
  }

  saveFiles(
    files.map((file) =>
      file.id === id
        ? {
            ...file,
            content,
            updatedAt: new Date().toISOString(),
          }
        : file
    )
  );
}

// Get folder children

export function getChildren(parentId) {
  return getFiles().filter(
    (file) => file.parentId === parentId
  );
}

// Get folder path

export function getPath(folderId) {
  const files = getFiles();

  const path = [];

  const visited = new Set();

  let currentId = folderId;

  while (
    currentId !== "root" &&
    !visited.has(currentId)
  ) {
    visited.add(currentId);

    const folder = files.find(
      (file) => file.id === currentId
    );

    if (!folder) break;

    path.unshift(folder);

    currentId = folder.parentId;
  }

  return [
    { id: "root", name: "Home" },
    ...path,
  ];
}

// Migrate old Notepad documents

export function migrateNotepadFiles() {
  if (localStorage.getItem(MIGRATION_KEY)) {
    return;
  }

  const saved = localStorage.getItem(
    OLD_NOTEPAD_KEY
  );

  if (!saved) {
    localStorage.setItem(MIGRATION_KEY, "true");
    return;
  }

  const oldDocuments = JSON.parse(saved);

  if (!Array.isArray(oldDocuments)) {
    throw new Error("Invalid old Notepad data");
  }

  const parentId = ensureDocumentsFolder();

  const files = getFiles();

  const migratedFiles = [...files];

  oldDocuments.forEach((doc) => {
    const migrationId = `notepad-${doc.id}`;

    if (
      migratedFiles.some(
        (file) => file.id === migrationId
      )
    ) {
      return;
    }

    let name =
      doc.filename?.trim() || "Untitled.txt";

    name = name.replace(/[\\/:*?"<>|]/g, "_");

    if (name === "." || name === "..") {
      name = "Untitled.txt";
    }

    const originalName = name;

    let number = 1;

    while (
      migratedFiles.some(
        (file) =>
          file.parentId === parentId &&
          file.name.toLowerCase() ===
            name.toLowerCase()
      )
    ) {
      name = `${number}-${originalName}`;
      number++;
    }

    migratedFiles.push({
      id: migrationId,
      name,
      type: "file",
      parentId,
      content: doc.content || "",
      updatedAt:
        doc.updatedAt || new Date().toISOString(),
    });
  });

  saveFiles(migratedFiles);

  localStorage.setItem(MIGRATION_KEY, "true");
}
