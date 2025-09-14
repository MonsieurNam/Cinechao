import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import MiniLoadingOverlay from "@/components/ui/MiniLoadingOverlay";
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
import type { Member } from "@/features/shared/data/member/index";
import { memberAPI } from "@/features/shared/data/member/memberAPI";
import React, { useCallback, useEffect, useState } from "react";
import * as FaIcons from "react-icons/fa";
import { useNavigate } from "react-router-dom";

const MemberManagement: React.FC = () => {
  const [currentPage, setCurrentPage] = useState(1);
  const [filterStatus, setFilterStatus] = useState("all");
  const [searchTerm, setSearchTerm] = useState("");

  // State cho dữ liệu
  const [allMembers, setAllMembers] = useState<Member[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const itemsPerPage = 10;

  const navigate = useNavigate();

  // Load tất cả members từ API thật
  const loadAllMembers = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const members = await memberAPI.getMembers();
      console.log("🔍 Debug: Members data from API:", members);

      // Debug: Kiểm tra avatar_url của từng member
      members.forEach((member, index) => {
        console.log(`🔍 Member ${index + 1}:`, {
          name: member.name,
          avatar_url: member.avatar_url,
          hasAvatar: !!member.avatar_url,
        });
      });

      // Sắp xếp theo số lượng bookings giảm dần
      const sortedMembers = members.sort((a, b) => {
        const bookingsA =
          typeof a.booking === "number"
            ? a.booking
            : parseInt(a.booking || "0") || 0;
        const bookingsB =
          typeof b.booking === "number"
            ? b.booking
            : parseInt(b.booking || "0") || 0;
        return bookingsB - bookingsA;
      });
      setAllMembers(sortedMembers);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load members");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAllMembers();
  }, [loadAllMembers]);

  // Filter và search logic
  const filteredMembers = allMembers.filter((member) => {
    // Filter status
    if (filterStatus !== "all" && member.status !== filterStatus) return false;
    // Search
    const search = searchTerm.trim().toLowerCase();
    if (search) {
      return (
        member.name.toLowerCase().includes(search) ||
        member.email.toLowerCase().includes(search) ||
        member.phone.toLowerCase().includes(search)
      );
    }
    return true;
  });

  const totalPages = Math.ceil(filteredMembers.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const currentMembers = filteredMembers.slice(startIndex, endIndex);

  // Reset page khi search/filter thay đổi
  useEffect(() => {
    setCurrentPage(1);
  }, []);

  // Pagination component
  const renderPagination = () => {
    if (totalPages <= 1) return null;

    const getPageNumbers = () => {
      const pages = [];
      const showEllipsis = totalPages > 7;

      if (!showEllipsis) {
        for (let i = 1; i <= totalPages; i++) {
          pages.push(i);
        }
      } else {
        if (currentPage <= 4) {
          for (let i = 1; i <= 5; i++) pages.push(i);
          pages.push("ellipsis");
          pages.push(totalPages);
        } else if (currentPage >= totalPages - 3) {
          pages.push(1);
          pages.push("ellipsis");
          for (let i = totalPages - 4; i <= totalPages; i++) pages.push(i);
        } else {
          pages.push(1);
          pages.push("ellipsis");
          for (let i = currentPage - 1; i <= currentPage + 1; i++)
            pages.push(i);
          pages.push("ellipsis");
          pages.push(totalPages);
        }
      }
      return pages;
    };

    return (
      <div className="flex items-center justify-between mt-6">
        <div className="text-sm text-slate-600 dark:text-slate-400">
          Showing {startIndex + 1} to{" "}
          {Math.min(endIndex, filteredMembers.length)} of{" "}
          {filteredMembers.length} results
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
            disabled={currentPage === 1}
            className="text-slate-600 dark:text-slate-400"
          >
            Previous
          </Button>

          {getPageNumbers().map((page, index) =>
            page === "ellipsis" ? (
              <span key={`ellipsis-${index}`} className="px-2 text-slate-400">
                ...
              </span>
            ) : (
              <Button
                key={page}
                variant={currentPage === page ? "default" : "outline"}
                size="sm"
                onClick={() => setCurrentPage(page as number)}
                className={
                  currentPage === page
                    ? "bg-orange-600 hover:bg-orange-700 text-white"
                    : "text-slate-600 dark:text-slate-400"
                }
              >
                {page}
              </Button>
            )
          )}

          <Button
            variant="outline"
            size="sm"
            onClick={() =>
              setCurrentPage((prev) => Math.min(prev + 1, totalPages))
            }
            disabled={currentPage === totalPages}
            className="text-slate-600 dark:text-slate-400"
          >
            Next
          </Button>
        </div>
      </div>
    );
  };

  if (loading) {
    return <MiniLoadingOverlay show={true} />;
  }

  if (error) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-lg text-red-600">Error: {error}</div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-slate-900 dark:text-white">
          Member Management
        </h1>
        <p className="text-slate-600 dark:text-slate-400 mt-2">
          Manage all registered members
        </p>
      </div>

      {/* Filters và Actions */}
      <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
        <div className="flex flex-col sm:flex-row gap-3 flex-1">
          {/* Search */}
          <div className="relative flex-1 max-w-md">
            <FaIcons.FaSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 w-4 h-4" />
            <Input
              placeholder="Search members..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700"
            />
          </div>

          {/* Status Filter */}
          <Select value={filterStatus} onValueChange={setFilterStatus}>
            <SelectTrigger className="w-[160px] bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 hover:border-slate-300 dark:hover:border-slate-600 transition-colors">
              <div className="flex items-center gap-2">
                <FaIcons.FaFilter className="w-4 h-4 text-slate-500" />
                <SelectValue placeholder="All Status" />
              </div>
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">
                <div className="flex items-center gap-2">
                  <FaIcons.FaList className="w-3 h-3 text-slate-500" />
                  All Status
                </div>
              </SelectItem>
              <SelectItem value="Active">
                <div className="flex items-center gap-2">
                  <FaIcons.FaCheckCircle className="w-3 h-3 text-emerald-500" />
                  Active
                </div>
              </SelectItem>
              <SelectItem value="Inactive">
                <div className="flex items-center gap-2">
                  <FaIcons.FaPauseCircle className="w-3 h-3 text-slate-500" />
                  Inactive
                </div>
              </SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Members Table */}
      <div className="bg-white dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700 overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow className="bg-slate-50 dark:bg-slate-900/50">
              <TableHead className="font-semibold text-slate-700 dark:text-slate-300">
                NAME
              </TableHead>
              <TableHead className="font-semibold text-slate-700 dark:text-slate-300">
                EMAIL
              </TableHead>
              <TableHead className="font-semibold text-slate-700 dark:text-slate-300">
                PHONE
              </TableHead>
              <TableHead className="font-semibold text-slate-700 dark:text-slate-300">
                JOIN DATE
              </TableHead>
              <TableHead className="font-semibold text-slate-700 dark:text-slate-300">
                BOOKINGS
              </TableHead>
              <TableHead className="font-semibold text-slate-700 dark:text-slate-300">
                STATUS
              </TableHead>
              <TableHead className="font-semibold text-slate-700 dark:text-slate-300">
                ACTIONS
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {currentMembers.map((member) => (
              <TableRow
                key={member.account_id}
                className="hover:bg-slate-50 dark:hover:bg-slate-700/50 h-16"
              >
                <TableCell className="py-4">
                  <div className="flex items-center gap-3">
                    {member.avatar_url ? (
                      <img
                        src={member.avatar_url}
                        alt={member.name}
                        className="w-10 h-10 rounded-full object-cover border-2 border-orange-200 dark:border-orange-700"
                        onError={(e) => {
                          const target = e.target as HTMLImageElement;
                          target.style.display = "none";
                          target.nextElementSibling?.classList.remove("hidden");
                        }}
                      />
                    ) : null}
                    {!member.avatar_url && (
                      <div className="w-10 h-10 rounded-full bg-orange-100 flex items-center justify-center border-2 border-orange-200 dark:border-orange-700">
                        <span className="text-orange-600 font-semibold">
                          {member.name.charAt(0).toUpperCase()}
                        </span>
                      </div>
                    )}
                    <span className="font-medium text-slate-900 dark:text-white">
                      {member.name}
                    </span>
                  </div>
                </TableCell>
                <TableCell className="py-4">
                  <span className="text-slate-600 dark:text-slate-400 truncate max-w-[200px] block">
                    {member.email}
                  </span>
                </TableCell>
                <TableCell className="py-4">
                  <span className="text-slate-600 dark:text-slate-400">
                    {member.phone}
                  </span>
                </TableCell>
                <TableCell className="py-4">
                  <span className="text-slate-600 dark:text-slate-400">
                    {member.created_at}
                  </span>
                </TableCell>
                <TableCell className="py-4">
                  <span className="font-medium text-slate-900 dark:text-white">
                    {member.booking}
                  </span>
                </TableCell>
                <TableCell className="py-4">
                  <Badge>{member.status}</Badge>
                </TableCell>
                <TableCell className="py-4">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() =>
                      navigate(
                        `/app/admin/member-management/view/${member.account_id}`
                      )
                    }
                    className="text-orange-600 hover:text-orange-700 hover:bg-orange-50 dark:hover:bg-orange-900/20"
                  >
                    <FaIcons.FaEye className="w-4 h-4 mr-1" />
                    View
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>

        {/* Empty state */}
        {currentMembers.length === 0 && (
          <div className="text-center py-12">
            <FaIcons.FaUsers className="w-12 h-12 text-slate-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-slate-900 dark:text-white mb-2">
              No members found
            </h3>
            <p className="text-slate-600 dark:text-slate-400">
              {searchTerm || filterStatus !== "all"
                ? "Try adjusting your search or filter criteria."
                : "Get started by adding your first member."}
            </p>
          </div>
        )}
      </div>

      {/* Pagination */}
      {renderPagination()}
    </div>
  );
};

export default MemberManagement;
