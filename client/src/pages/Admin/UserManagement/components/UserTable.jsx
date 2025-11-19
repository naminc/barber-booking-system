import {
  Edit,
  Lock,
  Unlock,
  Mail,
  Phone,
  Loader2,
  ArrowUpDown,
  ArrowUp,
  ArrowDown,
} from "lucide-react";
import { formatShortDate, formatTime } from "../../../../utils/dateHelpers";

function RoleBadge({ role }) {
  const config = {
    user: { text: "Khách hàng", color: "bg-blue-100 text-blue-800" },
    admin: { text: "Quản trị viên", color: "bg-green-100 text-green-800" },
  };
  const badge = config[role] || config.user;
  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${badge.color}`}
    >
      {badge.text}
    </span>
  );
}

function StatusBadge({ status }) {
  const config = {
    active: { text: "Hoạt động", color: "bg-green-100 text-green-800" },
    inactive: { text: "Không hoạt động", color: "bg-red-100 text-red-800" },
  };
  const badge = config[status] || config.active;
  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${badge.color}`}
    >
      {badge.text}
    </span>
  );
}

function SortableHeader({ field, sortField, sortOrder, onSort, children }) {
  const isSorted = sortField === field;

  return (
    <th
      className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100 select-none"
      onClick={() => onSort(field)}
    >
      <div className="flex items-center gap-2">
        {children}
        {isSorted ? (
          sortOrder === "asc" ? (
            <ArrowUp className="h-4 w-4 text-blue-600" />
          ) : (
            <ArrowDown className="h-4 w-4 text-blue-600" />
          )
        ) : (
          <ArrowUpDown className="h-4 w-4 text-gray-400" />
        )}
      </div>
    </th>
  );
}

export default function UserTable({
  users,
  onEdit,
  onToggleStatus,
  toggling,
  sortField,
  sortOrder,
  onSort,
}) {
  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <SortableHeader
                field="name"
                sortField={sortField}
                sortOrder={sortOrder}
                onSort={onSort}
              >
                Người dùng
              </SortableHeader>
              <SortableHeader
                field="role"
                sortField={sortField}
                sortOrder={sortOrder}
                onSort={onSort}
              >
                Vai trò
              </SortableHeader>
              <SortableHeader
                field="status"
                sortField={sortField}
                sortOrder={sortOrder}
                onSort={onSort}
              >
                Trạng thái
              </SortableHeader>
              <SortableHeader
                field="created_at"
                sortField={sortField}
                sortOrder={sortOrder}
                onSort={onSort}
              >
                Ngày tham gia
              </SortableHeader>
              <SortableHeader
                field="updated_at"
                sortField={sortField}
                sortOrder={sortOrder}
                onSort={onSort}
              >
                Cập nhật cuối
              </SortableHeader>
              <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                Thao tác
              </th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {users.map((user) => (
              <tr key={user.id} className="hover:bg-gray-50">
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="flex items-center">
                    <div className="flex-shrink-0 h-10 w-10">
                      <div className="h-10 w-10 rounded-full bg-gray-300 flex items-center justify-center">
                        <span className="text-sm font-medium text-gray-700">
                          {user.name
                            .split(" ")
                            .map((n) => n[0])
                            .join("")}
                        </span>
                      </div>
                    </div>
                    <div className="ml-4">
                      <div className="text-sm font-medium text-gray-900">
                        {user.name}
                      </div>
                      <div className="text-sm text-gray-500 flex items-center gap-1">
                        <Mail className="h-3 w-3" />
                        {user.email}
                      </div>
                      <div className="text-sm text-gray-500 flex items-center gap-1">
                        <Phone className="h-3 w-3" />
                        {user.phone}
                      </div>
                    </div>
                  </div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <RoleBadge role={user.role} />
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <StatusBadge status={user.status || "active"} />
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                  {user.created_at ? (
                    <div className="flex flex-col">
                      <span>{formatShortDate(user.created_at)}</span>
                      <span className="text-xs text-gray-400">
                        {formatTime(user.created_at)}
                      </span>
                    </div>
                  ) : (
                    "N/A"
                  )}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                  {user.updated_at ? (
                    <div className="flex flex-col">
                      <span>{formatShortDate(user.updated_at)}</span>
                      <span className="text-xs text-gray-400">
                        {formatTime(user.updated_at)}
                      </span>
                    </div>
                  ) : (
                    "N/A"
                  )}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                  <div className="flex items-center justify-end gap-2">
                    <button
                      onClick={() => onEdit(user)}
                      className="text-blue-600 hover:text-blue-900 p-1"
                      title="Chỉnh sửa"
                    >
                      <Edit className="h-4 w-4" />
                    </button>
                    <button
                      onClick={() =>
                        onToggleStatus(
                          user.id,
                          user.status || "active",
                          user.name
                        )
                      }
                      disabled={toggling === user.id}
                      className={`p-1 disabled:opacity-50 disabled:cursor-not-allowed ${
                        user.status === "active"
                          ? "text-orange-600 hover:text-orange-900"
                          : "text-green-600 hover:text-green-900"
                      }`}
                      title={
                        user.status === "active"
                          ? "Khóa tài khoản"
                          : "Mở khóa tài khoản"
                      }
                    >
                      {toggling === user.id ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : user.status === "active" ? (
                        <Lock className="h-4 w-4" />
                      ) : (
                        <Unlock className="h-4 w-4" />
                      )}
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
