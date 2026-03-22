import { useContext } from "react";
import { ThemeContext } from "../common/ThemeContext";

function ProfileDropdown() {
  const themeContext = useContext(ThemeContext);

  if (!themeContext) return null;

  const { theme, toggleTheme } = themeContext;

  return (
    <div className="premium-profile-dropdown">
      <button type="button" className="premium-profile-item">
        Profile
      </button>

      <button
        type="button"
        onClick={toggleTheme}
        className="premium-profile-item"
      >
        Theme: {theme === "dark" ? "Dark" : "Light"}
      </button>

      <button type="button" className="premium-profile-item">
        Subscription
      </button>

      <button type="button" className="premium-profile-item">
        Settings
      </button>

      <button type="button" className="premium-profile-item logout">
        Log out
      </button>
    </div>
  );
}

export default ProfileDropdown;