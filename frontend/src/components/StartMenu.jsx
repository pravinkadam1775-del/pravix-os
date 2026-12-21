
import { useState } from "react";
import "../styles/StartMenu.css";

function StartMenu({ apps, onAppClick, onClose }) {
  const [search, setSearch] = useState("");

  const filteredApps = apps.filter((app) =>
    app.name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="start-menu">

      <div className="start-menu-header">
        <h2>PRAVIX OS</h2>

        <button
          className="start-close"
          onClick={onClose}
          aria-label="Close start menu"
        >
          ×
        </button>
      </div>

      <input
        type="text"
        className="start-search"
        placeholder="Search applications..."
        aria-label="Search applications"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
      />

      <h3 className="apps-heading">
        All Applications
      </h3>

      <div className="start-app-grid">

        {filteredApps.map((app) => (
          <button
            key={app.id}
            className="start-app"
            onClick={() => onAppClick(app.name)}
          >
            <span>{app.icon}</span>
            <p>{app.name}</p>
          </button>
        ))}

        {filteredApps.length === 0 && (
          <p className="no-results">
            No applications found.
          </p>
        )}

      </div>

      <div className="start-menu-footer">

        <div className="profile-avatar">PK</div>

        <div className="profile-info">
          <h4>Pravin Kadam</h4>
          <p>Local user</p>
        </div>

      </div>

    </div>
  );
}

export default StartMenu;
