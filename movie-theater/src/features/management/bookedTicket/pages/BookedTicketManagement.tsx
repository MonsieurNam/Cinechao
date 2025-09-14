/* eslint-disable @typescript-eslint/no-explicit-any */
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { DatePicker } from "@/components/ui/date-picker";
import { Input } from "@/components/ui/input";
import LoadingOverlay from "@/components/ui/LoadingOverlay";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import axiosInstance from "@/services/api/axiosInstance";
import { InvoiceListResponse } from "@/services/user/purchaseHistoryService";
import React, { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";

const itemsPerPage = 10;

const BookedTicketManagement: React.FC = () => {
  const [currentPage, setCurrentPage] = useState(1);
  const [filterStatus, setFilterStatus] = useState("all");
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(
    new Date()
  ); // Mặc định là ngày hiện tại
  const [searchTerm, setSearchTerm] = useState("");
  const [data, setData] = useState<any[]>([]);
  const [totalPages, setTotalPages] = useState(1);
  const [totalItems, setTotalItems] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [initialLoading, setInitialLoading] = useState(true); // Loading ban đầu

  const navigate = useNavigate();

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      setError(null);
      try {
        const res = await axiosInstance.get<InvoiceListResponse>(
          `/invoices?page=${currentPage}&limit=${itemsPerPage}`
        );
        setData(res.data.data);
        setTotalPages(res.data.pagination.totalPages);
        setTotalItems(res.data.pagination.totalItems);
      } catch (err: unknown) {
        if (
          err &&
          typeof err === "object" &&
          "response" in err &&
          err.response &&
          typeof err.response === "object" &&
          "data" in err.response &&
          err.response.data &&
          typeof err.response.data === "object" &&
          "message" in err.response.data
        ) {
          setError(
            (err.response.data as { message?: string }).message ||
              "Failed to load invoices"
          );
        } else {
          setError("Failed to load invoices");
        }
      } finally {
        setLoading(false);
        setInitialLoading(false); // Kết thúc loading ban đầu
      }
    };
    fetchData();
  }, [currentPage]);

  // Filter client-side cho page hiện tại
  const filteredData = useMemo(() => {
    let filtered = [...data];
    if (searchTerm.trim()) {
      const searchLower = searchTerm.trim().toLowerCase();
      filtered = filtered.filter(
        (item) =>
          item.customer_name.toLowerCase().includes(searchLower) ||
          item.movie_name.toLowerCase().includes(searchLower)
      );
    }
    if (filterStatus !== "all") {
      filtered = filtered.filter(
        (item) => (item.STATUS || "pending") === filterStatus
      );
    }
    if (selectedDate) {
      const y = selectedDate.getFullYear();
      const m = (selectedDate.getMonth() + 1).toString().padStart(2, "0");
      const d = selectedDate.getDate().toString().padStart(2, "0");
      const selectedDateStr = `${y}-${m}-${d}`;
      filtered = filtered.filter((item) => {
        const bookingDateStr = item.BOOKING_DATE.split(" ")[0];
        return bookingDateStr === selectedDateStr;
      });
    }
    return filtered;
  }, [data, searchTerm, filterStatus, selectedDate]);

  const handleViewDetails = (invoiceId: string) => {
    navigate(`/app/admin/booked-ticket-management/view/${invoiceId}`);
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
    }).format(amount);
  };

  const getStatusBadge = (status: string | null) => {
    const variants: Record<string, string> = {
      paid: "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/20 dark:text-emerald-400",
      pending:
        "bg-amber-100 text-amber-800 dark:bg-amber-900/20 dark:text-amber-400",
      cancelled: "bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-400",
    };
    const key = status || "pending";
    return (
      <Badge
        className={`${
          variants[key] || "bg-slate-200 text-slate-700"
        } border-0 font-medium`}
      >
        {key.charAt(0).toUpperCase() + key.slice(1)}
      </Badge>
    );
  };

  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-800 p-6">
        <div className="max-w-7xl mx-auto">
          <div className="text-center py-12">
            <div className="text-red-600 dark:text-red-400 mb-4">
              <svg
                className="w-16 h-16 mx-auto mb-4"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                />
              </svg>
            </div>
            <h3 className="text-lg font-medium text-slate-900 dark:text-white mb-2">
              Error Loading Invoices
            </h3>
            <p className="text-slate-600 dark:text-slate-400 mb-4">{error}</p>
            <Button
              onClick={() => setCurrentPage(1)}
              className="bg-orange-500 hover:bg-orange-600 text-white"
            >
              Try Again
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <>
      <LoadingOverlay show={initialLoading} text="Loading booked tickets..." />
      <div className="space-y-6">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-slate-900 dark:text-white mb-2">
            Booked Ticket Management
          </h1>
          <p className="text-slate-600 dark:text-slate-400">
            View and manage all ticket bookings
          </p>
        </div>
        <div className="flex flex-col md:flex-row gap-4 mb-6">
          <div className="relative flex-1 md:max-w-md">
            <Input
              placeholder="Search customer, movie..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 bg-white/90 dark:bg-slate-800/70 border-slate-300 dark:border-slate-600 text-slate-900 dark:text-white placeholder:text-slate-500 dark:placeholder:text-slate-400 focus:bg-white dark:focus:bg-slate-800 focus:ring-2 focus:ring-orange-500/20 focus:border-orange-400 dark:focus:border-orange-500 transition-all duration-200"
            />
            <svg
              className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 dark:text-slate-500 w-4 h-4"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
              />
            </svg>
          </div>
          <div className="flex gap-3 md:ml-auto">
            <Select value={filterStatus} onValueChange={setFilterStatus}>
              <SelectTrigger className="w-[140px] bg-white/90 dark:bg-slate-800/70 border-slate-300 dark:border-slate-600 text-slate-900 dark:text-white hover:bg-slate-50 dark:hover:bg-slate-700/80 focus:bg-white dark:focus:bg-slate-800 focus:ring-2 focus:ring-orange-500/20 focus:border-orange-400 dark:focus:border-orange-500 transition-all duration-200 data-[state=open]:border-orange-400 dark:data-[state=open]:border-orange-500">
                <SelectValue placeholder="All Status" />
              </SelectTrigger>
              <SelectContent className="bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 shadow-xl dark:shadow-2xl">
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="paid">Paid</SelectItem>
                <SelectItem value="pending">Pending</SelectItem>
                <SelectItem value="cancelled">Cancelled</SelectItem>
              </SelectContent>
            </Select>
            <div className="w-[200px]">
              <DatePicker
                date={selectedDate}
                onDateChange={setSelectedDate}
                placeholder="Select date"
                className="w-full bg-white/90 dark:bg-slate-800/70 border-slate-300 dark:border-slate-600 text-slate-900 dark:text-white hover:bg-slate-50 dark:hover:bg-slate-700/80 focus:bg-white dark:focus:bg-slate-800 focus:ring-2 focus:ring-orange-500/20 focus:border-orange-400 dark:focus:border-orange-500 transition-all duration-200"
              />
            </div>
          </div>
        </div>
        {loading ? (
          <div className="flex items-center justify-center py-12">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-orange-500"></div>
            <span className="ml-3 text-slate-600 dark:text-slate-400">
              Loading invoices...
            </span>
          </div>
        ) : (
          <div className="bg-white/90 dark:bg-slate-800/70 backdrop-blur-sm rounded-lg shadow-sm border border-slate-200 dark:border-slate-700 overflow-hidden">
            {filteredData.length === 0 ? (
              <div className="text-center py-12">
                <div className="text-slate-400 dark:text-slate-500 mb-4">
                  <svg
                    className="w-16 h-16 mx-auto mb-4"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"
                    />
                  </svg>
                </div>
                <h3 className="text-lg font-medium text-slate-900 dark:text-white mb-2">
                  No invoices found
                </h3>
                <p className="text-slate-600 dark:text-slate-400">
                  {searchTerm || filterStatus !== "all" || selectedDate
                    ? "Try adjusting your search criteria"
                    : "No invoices have been made yet"}
                </p>
              </div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow className="border-slate-200 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-700/50">
                    <TableHead className="font-semibold text-slate-900 dark:text-white">
                      Movie
                    </TableHead>
                    <TableHead className="font-semibold text-slate-900 dark:text-white">
                      Customer
                    </TableHead>
                    <TableHead className="font-semibold text-slate-900 dark:text-white">
                      Booking Date
                    </TableHead>
                    <TableHead className="font-semibold text-slate-900 dark:text-white">
                      Total
                    </TableHead>
                    <TableHead className="font-semibold text-slate-900 dark:text-white">
                      Payment
                    </TableHead>
                    <TableHead className="font-semibold text-slate-900 dark:text-white">
                      Status
                    </TableHead>
                    <TableHead className="font-semibold text-slate-900 dark:text-white">
                      Actions
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredData.map((item) => (
                    <TableRow
                      key={item.INVOICE_ID}
                      className="border-slate-200 dark:border-slate-700 hover:bg-slate-50/50 dark:hover:bg-slate-700/30 transition-colors"
                    >
                      <TableCell>
                        <div
                          className="font-medium text-slate-900 dark:text-white max-w-[200px] line-clamp-2 leading-tight"
                          title={item.movie_name}
                        >
                          {item.movie_name}
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="font-medium text-slate-900 dark:text-white">
                          {item.customer_name}
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="font-medium text-slate-900 dark:text-white">
                          {item.BOOKING_DATE}
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="font-bold text-slate-900 dark:text-white text-lg">
                          {formatCurrency(item.TOTAL_AMOUNT)}
                        </div>
                      </TableCell>
                      <TableCell>
                        <span className="capitalize">
                          {item.PAYMENT_METHOD}
                        </span>
                      </TableCell>
                      <TableCell>{getStatusBadge(item.STATUS)}</TableCell>
                      <TableCell>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleViewDetails(item.INVOICE_ID)}
                          className="border-slate-300 dark:border-slate-600 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors"
                        >
                          View Details
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
            {/* Pagination */}
            {totalPages > 1 && (
              <div className="flex items-center justify-between p-4 border-t border-slate-200 dark:border-slate-700">
                <div className="text-sm text-slate-600 dark:text-slate-400">
                  Showing {(currentPage - 1) * itemsPerPage + 1} to{" "}
                  {Math.min(currentPage * itemsPerPage, totalItems)} of{" "}
                  {totalItems} invoices
                </div>
                <div className="flex items-center gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
                    disabled={currentPage === 1}
                    className="px-3 py-1.5"
                  >
                    Previous
                  </Button>
                  <div className="flex items-center gap-1">
                    {Array.from({ length: totalPages }, (_, i) => i + 1)
                      .filter((page) => {
                        const current = currentPage;
                        return (
                          page === 1 ||
                          page === totalPages ||
                          (page >= current - 1 && page <= current + 1)
                        );
                      })
                      .map((page, index, array) => (
                        <React.Fragment key={page}>
                          {index > 0 && array[index - 1] !== page - 1 && (
                            <span className="px-2 text-slate-400">...</span>
                          )}
                          <Button
                            variant={
                              page === currentPage ? "default" : "outline"
                            }
                            size="sm"
                            onClick={() => setCurrentPage(page)}
                            className={
                              page === currentPage
                                ? "bg-orange-500 hover:bg-orange-600 text-white px-3 py-1.5"
                                : "px-3 py-1.5"
                            }
                          >
                            {page}
                          </Button>
                        </React.Fragment>
                      ))}
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() =>
                      setCurrentPage(Math.min(totalPages, currentPage + 1))
                    }
                    disabled={currentPage === totalPages}
                    className="px-3 py-1.5"
                  >
                    Next
                  </Button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </>
  );
};

export default BookedTicketManagement;
