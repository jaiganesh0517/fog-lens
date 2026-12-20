import { useNavigate } from "react-router";
import { logoutUser } from "../services/authService";

export default function Dashboard() {
  const navigate = useNavigate();

  const user = JSON.parse(
    sessionStorage.getItem("user") || "{}"
  );

  const handleLogout = async () => {
    try {
      await logoutUser();
    } catch {
      console.warn("Server logout could not be confirmed.");
    } finally {
      navigate("/login", { replace: true });
    }
  };

  return (
    <section className="mx-auto max-w-7xl px-6 py-10">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold">
            Welcome, {user.name || "Driver"}
          </h1>

          <p className="mt-2 text-muted">
            Your FogLens navigation dashboard
          </p>
        </div>

        <button
          onClick={handleLogout}
          className="rounded-lg border border-line px-5 py-2"
        >
          Logout
        </button>
      </div>
    </section>
  );
}