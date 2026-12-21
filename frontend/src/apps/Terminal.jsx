
import { useState, useEffect, useRef } from "react";

import {
  getFiles,
  getChildren,
  getPath,
  getItem,
  createItem,
  deleteItem,
  renameItem,
  updateFile,
} from "../services/fileSystem";

import "../styles/Terminal.css";

const welcomeMessage = [
  {
    type: "output",
    text: "PRAVIX OS [Version 1.0.0]",
  },
  {
    type: "output",
    text: "Developed by Pravin Kadam",
  },
  {
    type: "success",
    text: "Shared Virtual File System connected.",
  },
  {
    type: "output",
    text: "Type 'help' to view available commands.",
  },
];

const helpMessage = `
PRAVIX TERMINAL 2.0
========================================

BASIC COMMANDS
----------------------------------------
help       Show available commands
clear      Clear terminal
date       Display current date
time       Display current time
whoami     Display username
version    Display OS version
sysinfo    Display system information
echo       Print a message
history    Show command history
about      About PRAVIX OS
calc       Perform calculations

FILE SYSTEM COMMANDS
----------------------------------------
ls         List files and folders
dir        List files and folders
pwd        Display current directory
cd         Change directory
mkdir      Create a folder
touch      Create a file
cat        Read a file
write      Write content to a file
append     Append content to a file
rm         Delete a file
rmdir      Delete an empty folder
rename     Rename a file or folder
tree       Display directory structure
search     Search virtual storage
open       Open file in Notepad
storage    Display storage information

EXAMPLES
----------------------------------------
cd Documents
mkdir College
touch Java.txt
write Java.txt Hello Java
cat Java.txt
rename Java.txt Notes.txt
open Notes.txt

Use quotes for names containing spaces:
mkdir "My Projects"

KEYBOARD SHORTCUTS
----------------------------------------
Up Arrow     Previous command
Down Arrow   Next command
Ctrl + L     Clear terminal
`;

function Terminal({ onOpenFile }) {
  const [output, setOutput] =
    useState(welcomeMessage);

  const [command, setCommand] =
    useState("");

  const [history, setHistory] =
    useState([]);

  const [historyIndex, setHistoryIndex] =
    useState(0);

  const [currentFolder, setCurrentFolder] =
    useState("root");

  const inputRef = useRef(null);

  const terminalRef = useRef(null);

  // Automatically scroll terminal

  useEffect(() => {
    if (terminalRef.current) {
      terminalRef.current.scrollTop =
        terminalRef.current.scrollHeight;
    }
  }, [output]);

  // Handle folders deleted from other apps

  useEffect(() => {
    function synchronizeFolder() {
      try {
        const files = getFiles();

        setCurrentFolder((previous) => {
          if (previous === "root") {
            return previous;
          }

          const exists = files.some(
            (file) =>
              file.id === previous &&
              file.type === "folder"
          );

          return exists ? previous : "root";
        });
      } catch {
        // Keep current folder if storage fails
      }
    }

    window.addEventListener(
      "pravix-files-changed",
      synchronizeFolder
    );

    window.addEventListener(
      "storage",
      synchronizeFolder
    );

    return () => {
      window.removeEventListener(
        "pravix-files-changed",
        synchronizeFolder
      );

      window.removeEventListener(
        "storage",
        synchronizeFolder
      );
    };
  }, []);

  // Generate directory path

  function getCurrentPath() {
    const path = getPath(currentFolder)
      .slice(1)
      .map((folder) => folder.name)
      .join("/");

    return path ? `/${path}` : "/";
  }

  // Generate terminal prompt

  function getPrompt() {
    try {
      const path = getCurrentPath();

      return path === "/"
        ? "pravin@pravix:~$"
        : `pravin@pravix:~${path}$`;
    } catch {
      return "pravin@pravix:~$";
    }
  }

  // Parse commands including quoted arguments

  function parseCommand(text) {
    const matches =
      text.match(/"[^"]*"|'[^']*'|[^\s"']+/g) || [];

    return matches.map((part) =>
      part.replace(/^["']|["']$/g, "")
    );
  }

  // Find an item using a virtual path

  function resolvePath(path) {
    if (!path) return null;

    let folderId = path.startsWith("/")
      ? "root"
      : currentFolder;

    const parts = path
      .split("/")
      .filter(Boolean);

    for (let index = 0; index < parts.length; index++) {
      const part = parts[index];

      if (part === ".") continue;

      if (part === "..") {
        folderId =
          getItem(folderId)?.parentId || "root";

        continue;
      }

      const item = getChildren(folderId).find(
        (file) =>
          file.name.toLowerCase() ===
          part.toLowerCase()
      );

      if (!item) return null;

      if (
        index < parts.length - 1 &&
        item.type !== "folder"
      ) {
        return null;
      }

      folderId = item.id;
    }

    if (folderId === "root") {
      return {
        id: "root",
        name: "Home",
        type: "folder",
      };
    }

    return getItem(folderId);
  }

  // Find a file or folder in current directory

  function findItem(name) {
    return getChildren(currentFolder).find(
      (file) =>
        file.name.toLowerCase() ===
        name.toLowerCase()
    );
  }

  // Generate directory tree

  function generateTree(
    folderId,
    prefix = "",
    visited = new Set()
  ) {
    if (visited.has(folderId)) return "";

    visited.add(folderId);

    const children = getChildren(folderId)
      .sort((a, b) => {
        if (a.type !== b.type) {
          return a.type === "folder" ? -1 : 1;
        }

        return a.name.localeCompare(b.name);
      });

    let result = "";

    children.forEach((item, index) => {
      const last =
        index === children.length - 1;

      result +=
        prefix +
        (last ? "└── " : "├── ") +
        item.name +
        (item.type === "folder" ? "/" : "") +
        "\n";

      if (item.type === "folder") {
        result += generateTree(
          item.id,
          prefix + (last ? "    " : "│   "),
          visited
        );
      }
    });

    return result;
  }

  // Safe calculator without eval()

  function calculate(expression) {
    const match = expression.match(
      /^(-?\d+(?:\.\d+)?)\s*([+\-*/])\s*(-?\d+(?:\.\d+)?)$/
    );

    if (!match) {
      throw new Error("Usage: calc 10 + 20");
    }

    const first = Number(match[1]);

    const operator = match[2];

    const second = Number(match[3]);

    let result;

    switch (operator) {
      case "+":
        result = first + second;
        break;

      case "-":
        result = first - second;
        break;

      case "*":
        result = first * second;
        break;

      case "/":
        if (second === 0) {
          throw new Error("Division by zero");
        }

        result = first / second;
        break;

      default:
        throw new Error("Invalid operator");
    }

    if (!Number.isFinite(result)) {
      throw new Error("Result out of range");
    }

    return String(
      Number(result.toPrecision(12))
    );
  }

  // Execute terminal command

  function executeCommand(event) {
    event.preventDefault();

    const enteredCommand = command.trim();

    if (!enteredCommand) return;

    const prompt = getPrompt();

    const [name, ...args] =
      parseCommand(enteredCommand);

    const commandName =
      name?.toLowerCase() || "";

    const argument = args.join(" ");

    const updatedHistory = [
      ...history,
      enteredCommand,
    ];

    setHistory(updatedHistory);

    setHistoryIndex(updatedHistory.length);

    setCommand("");

    if (commandName === "clear") {
      setOutput([]);
      return;
    }

    let result = "";

    let type = "output";

    try {
      switch (commandName) {

        // BASIC COMMANDS

        case "help":
          result = helpMessage;
          break;

        case "date":
          result = new Date().toLocaleDateString(
            "en-IN",
            {
              weekday: "long",
              day: "numeric",
              month: "long",
              year: "numeric",
            }
          );
          break;

        case "time":
          result =
            new Date().toLocaleTimeString("en-IN");
          break;

        case "whoami":
          result = "Pravin Kadam";
          break;

        case "version":
          result = "PRAVIX OS v1.0.0";
          break;

        case "echo":
          result = argument;
          break;

        case "history":
          result = updatedHistory
            .map(
              (item, index) =>
                `${index + 1}  ${item}`
            )
            .join("\n");
          break;

        case "calc":
          result = calculate(argument);
          break;

        case "about":
          result = [
            "PRAVIX OS",
            "Your Digital Universe.",
            "",
            "Developed by Pravin Kadam",
            "Browser-based Virtual Operating System",
            "Terminal Version: 2.0",
          ].join("\n");
          break;

        case "sysinfo":
          result = [
            "PRAVIX SYSTEM INFORMATION",
            "==============================",
            "OS: PRAVIX OS",
            "Version: 1.0.0",
            "Frontend: React JS",
            "Backend: Planned Spring Boot",
            "Database: Planned MySQL",
            "Storage: Browser localStorage",
            `Logical processors: ${
              navigator.hardwareConcurrency ||
              "Unknown"
            }`,
            `Screen: ${window.screen.width} x ${
              window.screen.height
            }`,
            `Language: ${navigator.language}`,
          ].join("\n");
          break;

        // FILE SYSTEM COMMANDS

        case "pwd":
          result = getCurrentPath();
          break;

        case "ls":
        case "dir": {
          const folder = argument
            ? resolvePath(argument)
            : {
                id: currentFolder,
                type: "folder",
              };

          if (!folder || folder.type !== "folder") {
            throw new Error("Folder not found");
          }

          const items = getChildren(folder.id)
            .sort((a, b) =>
              a.name.localeCompare(b.name)
            );

          result = items.length
            ? items
                .map(
                  (item) =>
                    `${item.type === "folder"
                      ? "📁"
                      : "📄"} ${item.name}`
                )
                .join("\n")
            : "Directory is empty.";

          break;
        }

        case "cd": {
          const destination =
            !argument || argument === "~"
              ? "/"
              : argument;

          const folder =
            resolvePath(destination);

          if (!folder || folder.type !== "folder") {
            throw new Error(
              `Directory not found: ${destination}`
            );
          }

          setCurrentFolder(folder.id);

          break;
        }

        case "mkdir": {
          if (!argument) {
            throw new Error(
              "Usage: mkdir foldername"
            );
          }

          const folder = createItem(
            argument,
            "folder",
            currentFolder
          );

          result =
            `Folder created: ${folder.name}`;

          type = "success";

          break;
        }

        case "touch": {
          if (!argument) {
            throw new Error(
              "Usage: touch filename.txt"
            );
          }

          const file = createItem(
            argument,
            "file",
            currentFolder
          );

          result =
            `File created: ${file.name}`;

          type = "success";

          break;
        }

        case "cat": {
          if (!argument) {
            throw new Error(
              "Usage: cat filename.txt"
            );
          }

          const file = resolvePath(argument);

          if (!file || file.type !== "file") {
            throw new Error("File not found");
          }

          result = file.content || "(Empty file)";

          break;
        }

        case "write":
        case "append": {
          if (args.length < 2) {
            throw new Error(
              `Usage: ${commandName} filename.txt content`
            );
          }

          const filename = args[0];

          const content = args
            .slice(1)
            .join(" ");

          const file = resolvePath(filename);

          if (!file || file.type !== "file") {
            throw new Error(
              "File not found. Create it using touch."
            );
          }

          const updatedContent =
            commandName === "append"
              ? [
                  file.content || "",
                  content,
                ].filter(Boolean).join("\n")
              : content;

          updateFile(
            file.id,
            updatedContent
          );

          result = "File saved successfully.";

          type = "success";

          break;
        }

        case "rm": {
          if (!argument) {
            throw new Error(
              "Usage: rm filename.txt"
            );
          }

          const file = resolvePath(argument);

          if (!file || file.type !== "file") {
            throw new Error("File not found");
          }

          if (
            !window.confirm(
              `Permanently delete "${file.name}"?`
            )
          ) {
            result = "Deletion cancelled.";
            break;
          }

          deleteItem(file.id);

          result =
            `File deleted: ${file.name}`;

          type = "success";

          break;
        }

        case "rmdir": {
          if (!argument) {
            throw new Error(
              "Usage: rmdir foldername"
            );
          }

          const folder = resolvePath(argument);

          if (
            !folder ||
            folder.type !== "folder" ||
            folder.id === "root"
          ) {
            throw new Error(
              "Invalid folder"
            );
          }

          if (getChildren(folder.id).length) {
            throw new Error(
              "Folder is not empty"
            );
          }

          if (
            !window.confirm(
              `Delete folder "${folder.name}"?`
            )
          ) {
            result = "Deletion cancelled.";
            break;
          }

          deleteItem(folder.id);

          result =
            `Folder deleted: ${folder.name}`;

          type = "success";

          break;
        }

        case "rename": {
          if (args.length !== 2) {
            throw new Error(
              "Usage: rename oldname newname"
            );
          }

          const item = resolvePath(args[0]);

          if (!item || item.id === "root") {
            throw new Error("Item not found");
          }

          renameItem(item.id, args[1]);

          result =
            `Renamed to: ${args[1]}`;

          type = "success";

          break;
        }

        case "tree": {
          const folder = argument
            ? resolvePath(argument)
            : {
                id: currentFolder,
                type: "folder",
                name: getCurrentPath(),
              };

          if (!folder || folder.type !== "folder") {
            throw new Error("Folder not found");
          }

          result =
            folder.name +
            "\n" +
            generateTree(folder.id);

          break;
        }

        case "search": {
          if (!argument) {
            throw new Error(
              "Usage: search filename"
            );
          }

          const matches = getFiles().filter(
            (item) =>
              item.name
                .toLowerCase()
                .includes(argument.toLowerCase())
          );

          result = matches.length
            ? matches.map((item) => {
                const parentPath = getPath(
                  item.parentId
                )
                  .slice(1)
                  .map((folder) => folder.name)
                  .join("/");

                return (
                  "/" +
                  (parentPath
                    ? parentPath + "/"
                    : "") +
                  item.name
                );
              }).join("\n")
            : "No matching items found.";

          break;
        }

        case "open": {
          if (!argument) {
            throw new Error(
              "Usage: open filename.txt"
            );
          }

          const file = resolvePath(argument);

          if (!file || file.type !== "file") {
            throw new Error("File not found");
          }

          if (typeof onOpenFile !== "function") {
            throw new Error(
              "Notepad integration unavailable"
            );
          }

          onOpenFile(file.id);

          result =
            `Opening ${file.name} in Notepad...`;

          type = "success";

          break;
        }

        case "storage": {
          const files = getFiles();

          const totalFiles = files.filter(
            (item) => item.type === "file"
          ).length;

          const totalFolders = files.filter(
            (item) => item.type === "folder"
          ).length;

          const size = new Blob([
            JSON.stringify(files),
          ]).size;

          result = [
            "VIRTUAL STORAGE INFORMATION",
            "==============================",
            `Total files: ${totalFiles}`,
            `Total folders: ${totalFolders}`,
            `Serialized data: ${size} bytes`,
            `Approximate size: ${
              (size / 1024).toFixed(2)
            } KB`,
            "Storage type: Browser localStorage",
          ].join("\n");

          break;
        }

        default:
          throw new Error(
            `Command not found: ${name}\nType 'help' for available commands.`
          );
      }
    } catch (error) {
      result = `Error: ${error.message}`;

      type = "error";
    }

    setOutput((previous) => [
      ...previous,
      {
        type: "command",
        text: `${prompt} ${enteredCommand}`,
      },
      ...(result
        ? [{ type, text: result }]
        : []),
    ]);
  }

  // Keyboard shortcuts

  function handleKeyboard(event) {
    if (event.key === "ArrowUp") {
      event.preventDefault();

      if (historyIndex > 0) {
        const index = historyIndex - 1;

        setHistoryIndex(index);

        setCommand(history[index]);
      }
    }

    if (event.key === "ArrowDown") {
      event.preventDefault();

      if (historyIndex < history.length) {
        const index = historyIndex + 1;

        setHistoryIndex(index);

        setCommand(history[index] || "");
      }
    }

    if (
      event.ctrlKey &&
      event.key.toLowerCase() === "l"
    ) {
      event.preventDefault();

      setOutput([]);
    }
  }

  return (
    <div className="terminal-app">

      <div className="terminal-header">

        <div className="terminal-heading">
          <span>💻</span>
          <span>PRAVIX Terminal 2.0</span>
        </div>

        <span className="terminal-online">
          ● Active
        </span>

      </div>

      <div
        className="terminal-body"
        ref={terminalRef}
        onClick={(event) => {
          if (
            !window.getSelection()?.toString() &&
            event.target.tagName !== "INPUT"
          ) {
            inputRef.current?.focus();
          }
        }}
      >

        {output.map((line, index) => (
          <div
            key={index}
            className={`terminal-line ${line.type}`}
          >
            {line.text}
          </div>
        ))}

        <form
          className="terminal-input-row"
          onSubmit={executeCommand}
        >

          <span className="terminal-prompt">
            {getPrompt()}
          </span>

          <input
            ref={inputRef}
            className="terminal-input"
            type="text"
            aria-label="Terminal command"
            value={command}
            onChange={(event) =>
              setCommand(event.target.value)
            }
            onKeyDown={handleKeyboard}
            autoComplete="off"
            spellCheck={false}
          />

        </form>

      </div>

      <div className="terminal-footer">

        <span>PRAVIX Shell v2.0</span>

        <span>Shared VFS | UTF-8</span>

      </div>

    </div>
  );
}

export default Terminal;
