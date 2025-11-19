import { Search, Filter, Star } from "lucide-react";
import { useRef, useEffect } from "react";

export default function SearchFilter({
  searchTerm,
  onSearchChange,
  statusFilter,
  ratingFilter,
  onStatusChange,
  onRatingChange,
  totalCount,
  loading,
}) {
  const inputRef = useRef(null);
  const wasFocused = useRef(false);

  // Track if input is focused
  useEffect(() => {
    const handleFocus = () => {
      wasFocused.current = true;
    };
    const handleBlur = () => {
      wasFocused.current = false;
    };

    const input = inputRef.current;
    if (input) {
      input.addEventListener("focus", handleFocus);
      input.addEventListener("blur", handleBlur);
      return () => {
        input.removeEventListener("focus", handleFocus);
        input.removeEventListener("blur", handleBlur);
      };
    }
  }, []);

  // Restore focus after re-render if it was focused
  useEffect(() => {
    if (
      wasFocused.current &&
      inputRef.current &&
      document.activeElement !== inputRef.current
    ) {
      inputRef.current.focus();
    }
  });

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
      <div className="space-y-4">
        {/* Search Input */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400 pointer-events-none" />
          <input
            ref={inputRef}
            type="text"
            placeholder="Tìm kiếm theo tên, dịch vụ, thợ, nội dung..."
            value={searchTerm}
            onChange={(e) => onSearchChange(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-gray-900 placeholder:text-gray-400"
          />
          {searchTerm && (
            <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-gray-400">
              Đang tìm kiếm...
            </span>
          )}
        </div>

        {/* Filters Row */}
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2">
            <Filter className="h-5 w-5 text-gray-500" />
            <span className="text-sm font-medium text-gray-700">Lọc theo:</span>
          </div>

          {/* Status Filter */}
          <select
            value={statusFilter}
            onChange={(e) => onStatusChange(e.target.value)}
            className="flex-1 min-w-[150px] px-4 py-2 bg-white text-gray-900 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none font-medium cursor-pointer"
          >
            <option value="">Tất cả trạng thái</option>
            <option value="pending">Chờ duyệt</option>
            <option value="approved">Đã duyệt</option>
            <option value="rejected">Từ chối</option>
          </select>

          {/* Rating Filter */}
          <select
            value={ratingFilter}
            onChange={(e) => onRatingChange(e.target.value)}
            className="flex-1 min-w-[130px] px-4 py-2 bg-white text-gray-900 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none font-medium cursor-pointer"
          >
            <option value="">Tất cả sao</option>
            <option value="5">⭐ 5 sao</option>
            <option value="4">⭐ 4 sao</option>
            <option value="3">⭐ 3 sao</option>
            <option value="2">⭐ 2 sao</option>
            <option value="1">⭐ 1 sao</option>
          </select>

          {/* Result Count */}
          <div className="w-full sm:w-auto sm:ml-auto text-sm text-gray-600 whitespace-nowrap">
            {loading ? (
              <span>Đang tải...</span>
            ) : (
              <>
                Tổng số: <span className="font-semibold">{totalCount}</span> kết
                quả
              </>
            )}
          </div>
        </div>

        {/* Active Filters Display */}
        {(searchTerm || statusFilter || ratingFilter) && (
          <div className="flex items-center gap-2 pt-2 border-t border-gray-200">
            <span className="text-xs text-gray-500">Đang lọc:</span>
            {searchTerm && (
              <span className="inline-flex items-center gap-1 px-2 py-1 bg-blue-100 text-blue-700 rounded text-xs">
                Tìm kiếm: "{searchTerm}"
              </span>
            )}
            {statusFilter && (
              <span className="inline-flex items-center gap-1 px-2 py-1 bg-green-100 text-green-700 rounded text-xs">
                Trạng thái:{" "}
                {statusFilter === "pending"
                  ? "Chờ duyệt"
                  : statusFilter === "approved"
                  ? "Đã duyệt"
                  : "Từ chối"}
              </span>
            )}
            {ratingFilter && (
              <span className="inline-flex items-center gap-1 px-2 py-1 bg-yellow-100 text-yellow-700 rounded text-xs">
                ⭐ {ratingFilter} sao
              </span>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
