
import { useRef } from "react";
import "../styles/Window.css";

function Window({
  app,
  onClose,
  onMinimize,
  onMaximize,
  onFocus,
  onMove,
  children,
}) {
  const windowRef = useRef(null);
  const dragRef = useRef(null);

  function startDrag(event) {
    if (
      app.isMaximized ||
      event.button !== 0 ||
      event.target.closest("button")
    ) {
      return;
    }

    const element = windowRef.current;

    dragRef.current = {
      x: event.clientX - element.offsetLeft,
      y: event.clientY - element.offsetTop,
    };

    event.currentTarget.setPointerCapture(
      event.pointerId
    );
  }

  function moveWindow(event) {
    if (!dragRef.current) return;

    const element = windowRef.current;
    const desktop = element.parentElement;

    const maxX = Math.max(
      0,
      desktop.clientWidth - element.offsetWidth
    );

    const maxY = Math.max(
      0,
      desktop.clientHeight - element.offsetHeight - 60
    );

    const x = Math.max(
      0,
      Math.min(maxX, event.clientX - dragRef.current.x)
    );

    const y = Math.max(
      0,
      Math.min(maxY, event.clientY - dragRef.current.y)
    );

    onMove(app.id, x, y);
  }

  function stopDrag() {
    dragRef.current = null;
  }

  return (
    <section
      ref={windowRef}
      className={`app-window
        ${app.isMaximized ? "maximized" : ""}
        ${app.isMinimized ? "minimized" : ""}`}
      style={{
        left: app.isMaximized ? 0 : app.x,
        top: app.isMaximized ? 0 : app.y,
        zIndex: app.zIndex,
      }}
      onPointerDown={() => onFocus(app.id)}
      aria-label={app.name}
    >
      <div
        className="window-titlebar"
        onPointerDown={startDrag}
        onPointerMove={moveWindow}
        onPointerUp={stopDrag}
        onPointerCancel={stopDrag}
        onLostPointerCapture={stopDrag}
        onDoubleClick={(event) => {
          if (!event.target.closest("button")) {
            onMaximize(app.id);
          }
        }}
      >
        <div className="window-title">
          <span>{app.icon}</span>
          <span>{app.name}</span>
        </div>

        <div className="window-controls">
          <button
            className="window-control"
            title="Minimize"
            aria-label="Minimize window"
            onClick={() => onMinimize(app.id)}
          >
            −
          </button>

          <button
            className="window-control"
            title={app.isMaximized ? "Restore" : "Maximize"}
            aria-label={app.isMaximized ? "Restore" : "Maximize"}
            onClick={() => onMaximize(app.id)}
          >
            {app.isMaximized ? "❐" : "□"}
          </button>

          <button
            className="window-close"
            title="Close"
            aria-label="Close window"
            onClick={() => onClose(app.id)}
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
