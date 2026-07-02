import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import useAuth from "../hooks/useAuth.js";
import { getTasks } from "../services/taskService.js";
import Loader from "../components/Loader.jsx";

const Dashboard = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadStats = async () => {
      try {
        const [all, pending, inProgress, completed] = await Promise.all([
          getTasks({ limit: 1 }),
          getTasks({ status: "pending", limit: 1 }),
          getTasks({ status: "in-progress", limit: 1 }),
          getTasks({ status: "completed", limit: 1 }),
        ]);
        setStats({
          total: all.data.pagination.total,
          pending: pending.data.pagination.total,
          inProgress: inProgress.data.pagination.total,
          completed: completed.data.pagination.total,
        });
      } finally {
        setLoading(false);
      }
    };
    loadStats();
  }, []);

  if (loading) return <Loader label="Loading dashboard..." />;

  const cards = [
    { label: "Total Tasks", value: stats.total, color: "bg-slate-800" },
    { label: "Pending", value: stats.pending, color: "bg-amber-500" },
    { label: "In Progress", value: stats.inProgress, color: "bg-blue-500" },
    { label: "Completed", value: stats.completed, color: "bg-green-500" },
  ];

  return (
    <div>
      <h1 className="text-2xl font-bold text-slate-800">Welcome, {user?.name} 👋</h1>
      <p className="mt-1 text-sm text-slate-500">Here's an overview of your tasks</p>

      <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map((card) => (
          <div key={card.label} className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
            <div className={`mb-3 h-1.5 w-10 rounded-full ${card.color}`} />
            <p className="text-3xl font-bold text-slate-800">{card.value}</p>
            <p className="text-sm text-slate-500">{card.label}</p>
          </div>
        ))}
      </div>

      <div className="mt-8 flex gap-3">
        <Link
          to="/tasks/new"
          className="rounded-md bg-primary-600 px-4 py-2 text-sm font-medium text-white hover:bg-primary-700"
        >
          + Create New Task
        </Link>
        <Link
          to="/tasks"
          className="rounded-md border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
        >
          View All Tasks
        </Link>
      </div>
    </div>
  );
};

export default Dashboard;
