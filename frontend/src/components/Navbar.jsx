import { Link, useNavigate } from "react-router-dom";
import useAuth from "../hooks/useAuth.js";

const Navbar = () => {
  const { user, isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate("/login");
  };

  return (
    <nav className="border-b border-slate-200 bg-white">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
        <Link to="/" className="text-lg font-bold text-primary-700">
          TaskManager
        </Link>

        <div className="flex items-center gap-4 text-sm">
          {isAuthenticated ? (
            <>
              <Link to="/dashboard" className="text-slate-600 hover:text-primary-700">
                Dashboard
              </Link>
              <Link to="/tasks" className="text-slate-600 hover:text-primary-700">
                Tasks
              </Link>
              <Link to="/tasks/new" className="text-slate-600 hover:text-primary-700">
                New Task
              </Link>
              <Link to="/profile" className="text-slate-600 hover:text-primary-700">
                Profile
              </Link>
              <span className="hidden text-slate-400 sm:inline">|</span>
              <span className="hidden text-slate-500 sm:inline">
                {user?.name} {user?.role === "admin" && <span className="text-primary-600">(admin)</span>}
              </span>
              <button
                onClick={handleLogout}
                className="rounded-md bg-slate-800 px-3 py-1.5 text-white hover:bg-slate-700"
              >
                Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="text-slate-600 hover:text-primary-700">
                Login
              </Link>
              <Link
                to="/register"
                className="rounded-md bg-primary-600 px-3 py-1.5 text-white hover:bg-primary-700"
              >
                Register
              </Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
