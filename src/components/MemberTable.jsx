import { Trash2 } from "lucide-react";
import Select from "./Select";
import { PROJECT_ROLES, ROLE_LABELS } from "../utils/status";
import { initials } from "../utils/format";

export default function MemberTable({ members, onRoleChange, onRemove, canManage }) {
  if (!members?.length) {
    return (
      <div className="card p-8 text-center text-sm text-slate-500 dark:text-slate-400">
        No members yet. Invite someone to get this project moving.
      </div>
    );
  }

  return (
    <div className="card overflow-hidden">
      <table className="w-full text-left text-sm">
        <thead>
          <tr className="border-b border-slate-100 text-xs uppercase tracking-wide text-slate-500 dark:border-ink-700 dark:text-slate-400">
            <th className="px-5 py-3 font-medium">Member</th>
            <th className="px-5 py-3 font-medium">Role</th>
            {canManage && <th className="px-5 py-3 font-medium text-right">Actions</th>}
          </tr>
        </thead>
        <tbody>
          {members.map((member) => {
            const userInfo = member.user || member;
            return (
              <tr
                key={member._id}
                className="border-b border-slate-50 last:border-0 dark:border-ink-800"
              >
                <td className="px-5 py-3">
                  <div className="flex items-center gap-3">
                    <span className="flex h-8 w-8 items-center justify-center rounded-full bg-brand-100 text-xs font-semibold text-brand-700 dark:bg-brand-900/40 dark:text-brand-300">
                      {initials(userInfo.username || userInfo.email)}
                    </span>
                    <div>
                      <p className="font-medium text-slate-900 dark:text-white">
                        {userInfo.username || "Unknown"}
                      </p>
                      <p className="text-xs text-slate-500 dark:text-slate-400">{userInfo.email}</p>
                    </div>
                  </div>
                </td>
                <td className="px-5 py-3">
                  {canManage ? (
                    <Select
                      value={member.role}
                      onChange={(e) => onRoleChange(userInfo._id, e.target.value)}
                      className="max-w-[180px] !py-1.5"
                    >
                      {PROJECT_ROLES.map((role) => (
                        <option key={role} value={role}>
                          {ROLE_LABELS[role]}
                        </option>
                      ))}
                    </Select>
                  ) : (
                    <span className="badge bg-slate-100 text-slate-600 dark:bg-ink-800 dark:text-slate-300">
                      {ROLE_LABELS[member.role] || member.role}
                    </span>
                  )}
                </td>
                {canManage && (
                  <td className="px-5 py-3 text-right">
                    <button
                      onClick={() => onRemove(userInfo._id)}
                      className="btn-ghost !p-2 text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-900/20"
                      aria-label="Remove member"
                    >
                      <Trash2 size={16} />
                    </button>
                  </td>
                )}
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
