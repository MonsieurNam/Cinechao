// src/features/management/bookings/pages/ManageBookingsPage.tsx

import {
  faChevronLeft,
  faChevronRight,
  faExclamationTriangle,
  faEye,
  faSearch,
  faSortDown,
  faSortUp,
  faSpinner,
  faTicketAlt,
  faFilter,
  faDownload,
  faRefresh,
  faCalendarAlt,
  faDollarSign,
  faUsers,
} from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import React, { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAppDispatch, useAppSelector } from "../../../../app/hooks";
import useDebounce from "@/app/hooks/useDebounce";
import { fetchAllInvoices } from "../invoicesSlice";
import { InvoiceListItem } from "@/types/invoice";

// Cấu hình số lượng hóa đơn trên mỗi trang
const ITEMS_PER_PAGE = 10;

const ManageBookingsPage: React.FC = () => {
  const navigate = useNavigate();
  const dispatch = useAppDispatch();

  // Lấy danh sách gốc (masterList) và trạng thái fetch từ Redux
  const { masterList, status, error } = useAppSelector(
    (state) => state.invoices
  );
  // State cục bộ để quản lý các bộ lọc, sắp xếp và trang hiện tại
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [sortBy, setSortBy] = useState("BOOKING_DATE");
  const [sortOrder, setSortOrder] = useState("desc");
  const [currentPage, setCurrentPage] = useState(1);
  const [showFilters, setShowFilters] = useState(false);

  // Sử dụng debounce cho searchTerm để tối ưu hóa, chỉ tìm kiếm sau khi người dùng ngừng gõ
  const debouncedSearchTerm = useDebounce(searchTerm, 500);

  // Fetch toàn bộ dữ liệu một lần duy nhất khi component được tải
  useEffect(() => {
    if (status === "idle") {
      dispatch(fetchAllInvoices());
    }
  }, [status, dispatch]);

  // Pipeline xử lý dữ liệu: Filter -> Sort
  const processedBookings = useMemo(() => {
    let filteredList = [...masterList];

    // 1. Lọc theo Trạng thái
    if (statusFilter !== "all") {
      filteredList = filteredList.filter(
        (booking) => (booking.STATUS || "pending") === statusFilter
      );
    }

    // 2. Lọc theo Từ khóa Tìm kiếm
    if (debouncedSearchTerm) {
      const lowercasedSearch = debouncedSearchTerm.toLowerCase();
      filteredList = filteredList.filter(
        (booking) =>
          (booking.customer_name || "").toLowerCase().includes(lowercasedSearch) ||
          (booking.movie_name || "").toLowerCase().includes(lowercasedSearch) ||
          booking.INVOICE_ID.toLowerCase().includes(lowercasedSearch)
      );
    }

    // 3. Sắp xếp
    filteredList.sort((a, b) => {
      type SortableKeys = "BOOKING_DATE" | "CREATED_AT" | "TOTAL_AMOUNT" | "customer_name" | "movie_name";
      const key = sortBy as SortableKeys;
      // Map keys to property accessors for type safety
      const getValue = (item: InvoiceListItem) => {
        switch (key) {
          case "BOOKING_DATE":
            return item.BOOKING_DATE;
          case "CREATED_AT":
            return item.CREATED_AT;
          case "TOTAL_AMOUNT":
            return item.TOTAL_AMOUNT;
          case "customer_name":
            return item.customer_name || "";
          case "movie_name":
            return item.movie_name || "";
          default:
            return "";
        }
      };
      const aValue = getValue(a);
      const bValue = getValue(b);
      const order = sortOrder === "asc" ? 1 : -1;

      if (key === "BOOKING_DATE" || key === "CREATED_AT") {
        return (new Date(aValue as string).getTime() - new Date(bValue as string).getTime()) * order;
      }
      if (key === "TOTAL_AMOUNT") {
        return (Number(aValue) - Number(bValue)) * order;
      }

      if (String(aValue).toLowerCase() < String(bValue).toLowerCase()) return -1 * order;
      if (String(aValue).toLowerCase() > String(bValue).toLowerCase()) return 1 * order;
      return 0;
    });

    return filteredList;
  }, [masterList, debouncedSearchTerm, statusFilter, sortBy, sortOrder]);

  // Logic phân trang trên kết quả đã xử lý
  const totalPages = Math.ceil(processedBookings.length / ITEMS_PER_PAGE);
  const paginatedBookings = useMemo(() => {
    const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
    return processedBookings.slice(startIndex, startIndex + ITEMS_PER_PAGE);
  }, [processedBookings, currentPage]);

  // Calculate statistics
  const statistics = useMemo(() => {
    const totalBookings = processedBookings.length;
    const totalRevenue = processedBookings.reduce((sum, booking) => sum + booking.TOTAL_AMOUNT, 0);
    const statusCounts = processedBookings.reduce((acc, booking) => {
      const status = booking.STATUS || 'pending';
      acc[status] = (acc[status] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    return {
      totalBookings,
      totalRevenue,
      paidCount: statusCounts.paid || 0,
      pendingCount: statusCounts.pending || 0,
      failedCount: statusCounts.failed || 0,
      cancelledCount: statusCounts.cancelled || 0,
    };
  }, [processedBookings]);

  // Reset về trang 1 mỗi khi người dùng thay đổi bộ lọc
  useEffect(() => {
    if (currentPage !== 1) {
      setCurrentPage(1);
    }
  }, [debouncedSearchTerm, statusFilter, sortBy, sortOrder]);

  // Các hàm helper
  const handleViewDetails = (invoiceId: string) => {
    navigate(`/app/employee/bookings/${invoiceId}`);
  };

  const handleRefresh = () => {
    dispatch(fetchAllInvoices());
  };

  const formatDateTime = (dateTimeString: string) => {
    if (!dateTimeString) return 'N/A';
    const date = new Date(dateTimeString);
    return date.toLocaleString('vi-VN', {
        day: '2-digit', month: '2-digit', year: 'numeric',
        hour: '2-digit', minute: '2-digit',
    });
  };

  const getStatusClasses = (status: string | null) => {
    switch (status) {
        case "paid": return "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800";
        case "pending": return "bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-300 border border-amber-200 dark:border-amber-800";
        case "cancelled": case "failed": return "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300 border border-red-200 dark:border-red-800";
        default: return "bg-gray-100 text-gray-800 dark:bg-gray-700/50 dark:text-gray-300 border border-gray-200 dark:border-gray-600";
    }
  };

  // Hàm render nội dung chính của bảng
  const renderContent = () => {
    const colSpan = 6;
    if (status === 'loading') {
      return (
        <tr>
          <td colSpan={colSpan} className="text-center py-16">
            <div className="flex flex-col items-center space-y-4">
              <div className="relative">
                <div className="w-16 h-16 border-4 border-orange-200 dark:border-orange-800 rounded-full animate-spin border-t-orange-500"></div>
              </div>
              <div className="space-y-2">
                <p className="text-lg font-medium text-gray-900 dark:text-gray-100">Loading bookings...</p>
                <p className="text-sm text-gray-500 dark:text-gray-400">Please wait while we fetch your data</p>
              </div>
            </div>
          </td>
        </tr>
      );
    }
    if (status === 'failed') {
      return (
        <tr>
          <td colSpan={colSpan} className="text-center py-16">
            <div className="flex flex-col items-center space-y-4">
              <div className="w-16 h-16 bg-red-100 dark:bg-red-900/30 rounded-full flex items-center justify-center">
                <FontAwesomeIcon icon={faExclamationTriangle} size="2x" className="text-red-500" />
              </div>
              <div className="space-y-2">
                <p className="text-lg font-medium text-red-600 dark:text-red-400">Error loading data</p>
                <p className="text-sm text-gray-500 dark:text-gray-400">{error}</p>
                <button 
                  onClick={handleRefresh}
                  className="mt-3 px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors"
                >
                  <FontAwesomeIcon icon={faRefresh} className="mr-2" />
                  Try Again
                </button>
              </div>
            </div>
          </td>
        </tr>
      );
    }
    if (processedBookings.length === 0) {
      return (
        <tr>
          <td colSpan={colSpan} className="text-center py-16">
            <div className="flex flex-col items-center space-y-4">
              <div className="w-16 h-16 bg-gray-100 dark:bg-gray-700 rounded-full flex items-center justify-center">
                <FontAwesomeIcon icon={faTicketAlt} size="2x" className="text-gray-400"/>
              </div>
              <div className="space-y-2">
                <p className="text-lg font-medium text-gray-900 dark:text-gray-100">
                  {masterList.length > 0 ? "No matching bookings" : "No bookings found"}
                </p>
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  {masterList.length > 0 ? "Try adjusting your search criteria" : "Bookings will appear here once customers make reservations"}
                </p>
              </div>
            </div>
          </td>
        </tr>
      );
    }
    return paginatedBookings.map((booking: InvoiceListItem, index: number) => (
      <tr 
        key={booking.INVOICE_ID} 
        className="group hover:bg-gradient-to-r hover:from-orange-50 hover:to-transparent dark:hover:from-orange-900/10 dark:hover:to-transparent transition-all duration-200 border-b border-gray-100 dark:border-gray-700"
      >
        <td className="px-6 py-4 whitespace-nowrap">
          <div className="flex items-center space-x-3">
            <div className="w-2 h-2 bg-orange-400 rounded-full opacity-0 group-hover:opacity-100 transition-opacity"></div>
            <span className="text-sm font-medium text-gray-900 dark:text-gray-100">{formatDateTime(String(booking.BOOKING_DATE))}</span>
          </div>
        </td>
        <td className="px-6 py-4 whitespace-nowrap">
          <div className="flex items-center">
            <div className="w-8 h-8 bg-gradient-to-r from-orange-400 to-orange-500 rounded-full flex items-center justify-center text-white text-sm font-semibold mr-3">
              {booking.customer_name?.charAt(0).toUpperCase() || 'U'}
            </div>
            <span className="text-sm font-medium text-gray-900 dark:text-gray-100">{booking.customer_name}</span>
          </div>
        </td>
        <td className="px-6 py-4">
          <div className="max-w-xs">
            <p className="text-sm font-medium text-gray-900 dark:text-gray-100 truncate">{booking.movie_name}</p>
            <p className="text-xs text-gray-500 dark:text-gray-400">#{booking.INVOICE_ID}</p>
          </div>
        </td>
        <td className="px-6 py-4 whitespace-nowrap">
          <span className="text-sm font-medium text-gray-900 dark:text-gray-100">${booking.TOTAL_AMOUNT.toFixed(2)}</span>
        </td>
        <td className="px-6 py-4 whitespace-nowrap">
          <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium capitalize ${getStatusClasses(booking.STATUS)}`}>
            <div className={`w-1.5 h-1.5 rounded-full mr-1.5 ${
              booking.STATUS === 'paid' ? 'bg-emerald-400' :
              booking.STATUS === 'pending' ? 'bg-amber-400' :
              booking.STATUS === 'failed' || booking.STATUS === 'cancelled' ? 'bg-red-400' : 'bg-gray-400'
            }`}></div>
            {booking.STATUS || 'Unknown'}
          </span>
        </td>
        <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
          <button
            onClick={() => handleViewDetails(booking.INVOICE_ID)}
            className="inline-flex items-center px-3 py-1.5 text-sm font-medium text-orange-600 bg-orange-50 rounded-lg hover:bg-orange-100 hover:text-orange-700 dark:text-orange-400 dark:bg-orange-900/20 dark:hover:bg-orange-900/30 transition-all duration-200 group"
          >
            <FontAwesomeIcon icon={faEye} className="mr-2 h-3 w-3 group-hover:scale-110 transition-transform" />
            View Details
          </button>
        </td>
      </tr>
    ));
  };

  const StatCard = ({ title, value, icon, color, subtitle }: {
    title: string;
    value: string | number;
    icon: any;
    color: string;
    subtitle?: string;
  }) => (
    <div className="bg-white dark:bg-gray-800 rounded-xl p-6 border border-gray-200 dark:border-gray-700 hover:shadow-lg transition-all duration-200 group">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-gray-600 dark:text-gray-400 mb-1">{title}</p>
          <p className="text-2xl font-bold text-gray-900 dark:text-gray-100">{value}</p>
          {subtitle && <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">{subtitle}</p>}
        </div>
        <div className={`w-12 h-12 ${color} rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform duration-200`}>
          <FontAwesomeIcon icon={icon} className="text-white text-lg" />
        </div>
      </div>
    </div>
  );

  return (
    <div className="content-section p-4 md:p-6 min-h-screen bg-gray-50 dark:bg-gray-900">
      {/* Header Section */}
      <div className="mb-8">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100 mb-2">Booking Management</h1>
            <p className="text-gray-600 dark:text-gray-400">Monitor and manage all customer bookings in one place</p>
          </div>
          <div className="flex items-center space-x-3">
            <button
              onClick={handleRefresh}
              disabled={status === 'loading'}
              className="inline-flex items-center px-4 py-2 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors disabled:opacity-50"
            >
              <FontAwesomeIcon 
                icon={faRefresh} 
                className={`mr-2 h-4 w-4 ${status === 'loading' ? 'animate-spin' : ''}`} 
              />
              Refresh
            </button>
          </div>
        </div>

        {/* Statistics Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
        <StatCard
          title="Total Bookings" 
          value={statistics.totalBookings}
          icon={faTicketAlt}
          color="bg-gradient-to-r from-blue-500 to-blue-600"
          subtitle={`${statistics.paidCount} completed`}
        />
        <StatCard
          title="Pending"
          value={statistics.pendingCount}
          icon={faCalendarAlt}
          color="bg-gradient-to-r from-amber-500 to-amber-600"
          subtitle="Awaiting payment"
        />
          <StatCard
            title="Active Customers"
            value={new Set(processedBookings.map(b => b.customer_name)).size}
            icon={faUsers}
            color="bg-gradient-to-r from-purple-500 to-purple-600"
            subtitle="Unique customers"
          />
        </div>
      </div>

      {/* Search and Filter Section */}
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-6 mb-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">Search & Filter</h3>
          <button
            onClick={() => setShowFilters(!showFilters)}
            className="inline-flex items-center px-3 py-2 text-sm bg-gray-100 dark:bg-gray-700 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors"
          >
            <FontAwesomeIcon icon={faFilter} className="mr-2 h-4 w-4" />
            Filters
          </button>
        </div>

        <div className="space-y-4">
          {/* Main Search */}
          <div className="relative">
            <input 
              type="text" 
              placeholder="Search by booking ID, customer name, or movie title..." 
              value={searchTerm} 
              onChange={(e) => setSearchTerm(e.target.value)} 
              className="w-full pl-12 pr-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent dark:bg-gray-700 dark:text-gray-100 transition-all"
            />
            <FontAwesomeIcon icon={faSearch} className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
          </div>

          {/* Filters */}
          {showFilters && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-4 border-t border-gray-200 dark:border-gray-600">
              <select 
                value={statusFilter} 
                onChange={(e) => setStatusFilter(e.target.value)} 
                className="px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent dark:bg-gray-700 dark:text-gray-100"
              >
                <option value="all">All Statuses</option>
                <option value="paid">✅ Paid</option>
                <option value="pending">⏳ Pending</option>
                <option value="failed">❌ Failed</option>
                <option value="cancelled">🚫 Cancelled</option>
              </select>
              
              <select 
                value={sortBy} 
                onChange={(e) => setSortBy(e.target.value)} 
                className="px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent dark:bg-gray-700 dark:text-gray-100"
              >
                <option value="BOOKING_DATE">📅 Booking Date</option>
                <option value="TOTAL_AMOUNT">💰 Total Amount</option>
                <option value="customer_name">👤 Customer Name</option>
                <option value="movie_name">🎬 Movie Name</option>
              </select>
              
              <div className="flex gap-2">
                <button 
                  onClick={() => setSortOrder(sortOrder === "asc" ? "desc" : "asc")} 
                  className="flex-1 inline-flex items-center justify-center px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
                >
                  <FontAwesomeIcon icon={sortOrder === "asc" ? faSortUp : faSortDown} className="mr-2" />
                  {sortOrder === "asc" ? "Ascending" : "Descending"}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Main Table */}
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-750">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
            Bookings ({processedBookings.length})
          </h3>
        </div>

        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
            <thead className="bg-gray-50 dark:bg-gray-750">
              <tr>
                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider dark:text-gray-300">Booking Date</th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider dark:text-gray-300">Customer</th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider dark:text-gray-300">Movie & ID</th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider dark:text-gray-300">Amount</th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider dark:text-gray-300">Status</th>
                <th className="relative px-6 py-4"><span className="sr-only">Actions</span></th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200 dark:bg-gray-800 dark:divide-gray-700">
              {renderContent()}
            </tbody>
          </table>
        </div>

        {/* Enhanced Pagination */}
        {processedBookings.length > ITEMS_PER_PAGE && (
          <div className="flex items-center justify-between bg-gray-50 dark:bg-gray-750 px-6 py-4 border-t border-gray-200 dark:border-gray-700">
            <div className="flex items-center space-x-2">
              <p className="text-sm text-gray-700 dark:text-gray-300">
                Showing{' '}
                <span className="font-semibold text-orange-600">{(currentPage - 1) * ITEMS_PER_PAGE + 1}</span>
                {' '}to{' '}
                <span className="font-semibold text-orange-600">{Math.min(currentPage * ITEMS_PER_PAGE, processedBookings.length)}</span>
                {' '}of{' '}
                <span className="font-semibold text-orange-600">{processedBookings.length}</span>
                {' '}results
              </p>
            </div>
            <div className="flex items-center space-x-2">
              <button
                onClick={() => setCurrentPage(1)}
                disabled={currentPage === 1}
                className="px-3 py-2 text-sm border border-gray-300 dark:border-gray-600 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                First
              </button>
              <button
                onClick={() => setCurrentPage(currentPage - 1)}
                disabled={currentPage === 1}
                className="inline-flex items-center px-4 py-2 border border-gray-300 dark:border-gray-600 text-sm font-medium rounded-lg text-gray-700 dark:text-gray-200 bg-white dark:bg-gray-800 hover:bg-gray-50 dark:hover:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                <FontAwesomeIcon icon={faChevronLeft} className="mr-2 h-4 w-4" />
                Previous
              </button>
              
              {/* Page numbers */}
              <div className="flex space-x-1">
                {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                  const pageNumber = currentPage <= 3 ? i + 1 : currentPage - 2 + i;
                  if (pageNumber > totalPages) return null;
                  return (
                    <button
                      key={pageNumber}
                      onClick={() => setCurrentPage(pageNumber)}
                      className={`px-3 py-2 text-sm rounded-lg transition-colors ${
                        currentPage === pageNumber
                          ? 'bg-orange-500 text-white'
                          : 'bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-700'
                      }`}
                    >
                      {pageNumber}
                    </button>
                  );
                })}
              </div>

              <button
                onClick={() => setCurrentPage(currentPage + 1)}
                disabled={currentPage === totalPages || totalPages === 0}
                className="inline-flex items-center px-4 py-2 border border-gray-300 dark:border-gray-600 text-sm font-medium rounded-lg text-gray-700 dark:text-gray-200 bg-white dark:bg-gray-800 hover:bg-gray-50 dark:hover:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                Next
                <FontAwesomeIcon icon={faChevronRight} className="ml-2 h-4 w-4" />
              </button>
              <button
                onClick={() => setCurrentPage(totalPages)}
                disabled={currentPage === totalPages}
                className="px-3 py-2 text-sm border border-gray-300 dark:border-gray-600 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                Last
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ManageBookingsPage;