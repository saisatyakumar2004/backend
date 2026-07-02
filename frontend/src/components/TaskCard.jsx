import { Link } from "react-router-dom";

const STATUS_STYLES = {
  pending: "bg-amber-100 text-amber-700",
  "in-progress": "bg-blue-100 text-blue-700",
  completed: "bg-green-100 text-green-700",
};

const PRIORITY_STYLES = {
  low: "bg-slate-100 text-slate-600",
  medium: "bg-orange-100 text-orange-700",
  high: "bg-red-100 text-red-700",
};

const TaskCard = ({ task, onDelete }) => {
  return (
    <div className="flex flex-col justify-between rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
      <div>
        <div className="flex items-start justify-between gap-2">
          <h3 className="font-semibold text-slate-800">{task.title}</h3>
          <span className={`whitespace-nowrap rounded-full px-2 py-0.5 text-xs font-medium ${STATUS_STYLES[task.status]}`}>
            {task.status}
          </span>
        </div>

        {task.description && (
          <p className="mt-2 line-clamp-2 text-sm text-slate-500">{task.description}</p>
        )}

        <div className="mt-3 flex items-center gap-2 text-xs">
          <span className={`rounded-full px-2 py-0.5 font-medium ${PRIORITY_STYLES[task.priority]}`}>
            {task.priority} priority
          </span>
          {task.dueDate && (
            <span className="text-slate-400">Due {new Date(task.dueDate).toLocaleDateString()}</span>
          )}
        </div>

        {task.user?.name && (
          <p className="mt-2 text-xs text-slate-400">Owner: {task.user.name}</p>
        )}
      </div>

      <div className="mt-4 flex gap-2">
        <Link
          to={`/tasks/${task._id}/edit`}
          className="flex-1 rounded-md border border-slate-300 px-3 py-1.5 text-center text-sm text-slate-700 hover:bg-slate-50"
        >
          Edit
        </Link>
        <button
          onClick={() => onDelete(task._id)}
          className="flex-1 rounded-md border border-red-200 px-3 py-1.5 text-sm text-red-600 hover:bg-red-50"
        >
          Delete
        </button>
      </div>
    </div>
  );
};

export default TaskCard;
