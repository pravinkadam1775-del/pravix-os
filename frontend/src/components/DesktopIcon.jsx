
import "../styles/DesktopIcon.css";

function DesktopIcon({ icon, name, onClick }) {
  return (
    <button
      type="button"
      className="desktop-icon"
      onClick={onClick}
    >
      <span className="app-icon">{icon}</span>

      <span className="app-name">{name}</span>
    </button>
  );
}

export default DesktopIcon;
