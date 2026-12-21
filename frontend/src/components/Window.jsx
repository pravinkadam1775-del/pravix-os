
import "../styles/Window.css";

function Window({
  title,
  icon,
  onClose,
  onMinimize,
  onMaximize,
  isMaximized,
  isMinimized,
  children,
}) {
  return (
    <section
      className={`app-window
        ${isMaximized ? "maximized" : ""}
        ${isMinimized ? "minimized" : ""}`}
      aria-label={title}
    >
      <div className="window-titlebar">

        <div className="window-title">
          <span>{icon}</span>
          <span>{title}</span>
        </div>

        <div className="window-controls">

          {/* Minimize button */}

          <button
            className="window-control"
            onClick={onMinimize}
            title="Minimize"
            aria-label="Minimize window"
          >
            −
          </button>

          {/* Maximize and restore button */}

          <button
            className="window-control"
            onClick={onMaximize}
            title={isMaximized ? "Restore" : "Maximize"}
            aria-label={isMaximized ? "Restore window" : "Maximize window"}
          >
            {isMaximized ? "❐" : "□"}
          </button>

          {/* Close button */}

          <button
            className="window-close"
            onClick={onClose}
            title="Close"
            aria-label="Close window"
          >
            ×
          </button>

        </div>

      </div>

      <div className="window-content">
        {children}
      </div>

    </section>
  );
}

export default Window;
