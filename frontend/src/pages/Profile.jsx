import useAuth from "../hooks/useAuth.js";

const Profile = () => {
  const { user } = useAuth();

  if (!user) return null;

  return (
    <div className="mx-auto max-w-lg">
      <h1 className="mb-6 text-2xl font-bold text-slate-800">My Profile</h1>

      <div className="rounded-lg border border-slate-200 bg-white p-6 shadow-sm">
        <div className="mb-4 flex items-center gap-4">
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-primary-100 text-2xl font-bold text-primary-700">
            {user.name?.charAt(0).toUpperCase()}
          </div>
          <div>
            <p className="text-lg font-semibold text-slate-800">{user.name}</p>
            <p className="text-sm text-slate-500">{user.email}</p>
          </div>
        </div>

        <dl className="mt-4 space-y-3 border-t border-slate-100 pt-4 text-sm">
          <div className="flex justify-between">
            <dt className="text-slate-500">Role</dt>
            <dd className="font-medium capitalize text-slate-800">{user.role}</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-slate-500">Member Since</dt>
            <dd className="font-medium text-slate-800">
              {new Date(user.createdAt).toLocaleDateString()}
            </dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-slate-500">User ID</dt>
            <dd className="font-mono text-xs text-slate-500">{user._id}</dd>
          </div>
        </dl>
      </div>
    </div>
  );
};

export default Profile;
