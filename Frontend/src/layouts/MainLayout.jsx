import { Outlet, useLocation } from "react-router";
import Navbar from "../components/common/Navbar";
import Footer from "../components/common/Footer";

function getStoredUser() {
  try {
    return JSON.parse(
      sessionStorage.getItem("user") || "{}"
    ) || {};
  } catch {
    return {};
  }
}

export default function MainLayout() {
  const location = useLocation();

  const isAuthenticated = Boolean(
    sessionStorage.getItem("token")
  );

  const user = getStoredUser();

  const isDashboard =
    location.pathname === "/dashboard" ||
    location.pathname.startsWith("/dashboard/");

  return (
    <div className="flex min-h-screen flex-col bg-canvas text-ink">

      <Navbar
        key={location.key}
        isAuthenticated={isAuthenticated}
        user={user}
        isDashboard={isDashboard}
      />

      <div className="min-w-0 flex-1">
        <Outlet />
      </div>

      {!isDashboard && <Footer />}

    </div>
  );
}