import { useNavigate } from "react-router-dom";

export default function TopBar() {
  const navigate = useNavigate();

  const user = JSON.parse(localStorage.getItem("user") || "{}");

  const handleLogout = () => {
    localStorage.removeItem("user");
    navigate("/");
  };

  return (
    <div
      style={{
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        padding: "15px 20px",
        background: "#fff",
        borderBottom: "1px solid #ddd",
      }}
    >
      <h2>SAMS Dashboard</h2>

      <div>
        <span style={{ marginRight: "20px" }}>
          {user.full_name}
        </span>

        <button onClick={handleLogout}>
          Logout
        </button>
      </div>
    </div>
  );
}
