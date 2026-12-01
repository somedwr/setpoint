import { Outlet } from "react-router-dom";
import Navbar from "../components/Navbar";

export default function DashboardLayout() {
  return (
    <div>
      <Navbar />
      <main className="page-content">
        <Outlet />
      </main>
    </div>
  );
}