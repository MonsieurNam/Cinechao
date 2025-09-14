/* eslint-disable @typescript-eslint/no-unused-vars */
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import LoadingOverlay from "@/components/ui/LoadingOverlay";
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";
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
import dayjs from "dayjs";
import { Edit, Eye, Plus, Trash2 } from "lucide-react";
import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import DeletePromotionModal from "../components/DeletePromotionModal";
import { deletePromotion, getPromotions } from "../services/promotionService";
import type { Promotion } from "../types";

const PromotionManagement: React.FC = () => {
  const navigate = useNavigate();
  const [promotions, setPromotions] = useState<Promotion[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [deleteModal, setDeleteModal] = useState<{
    isOpen: boolean;
    promotion: Promotion | null;
    loading: boolean;
  }>({ isOpen: false, promotion: null, loading: false });

  // Pagination state
  const [page, setPage] = useState(1);
  const itemsPerPage = 10;

  // Search & Filter state
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  // Status calculation
  const getStatus = (start: string, end: string) => {
    const now = dayjs();
    const startTime = dayjs(start);
    const endTime = dayjs(end);
    if (now.isBefore(startTime))
      return {
        label: "Coming Soon",
        color: "bg-blue-100 text-blue-700",
        value: "coming",
      };
    if (now.isAfter(endTime))
      return {
        label: "Ended",
        color: "bg-gray-200 text-gray-600",
        value: "ended",
      };
    return {
      label: "Scheduled",
      color: "bg-green-100 text-green-700",
      value: "scheduled",
    };
  };

  // Filtered promotions
  const filteredPromotions = promotions.filter((promo) => {
    const status = getStatus(promo.start_time, promo.end_time).value;
    const matchStatus = statusFilter === "all" || status === statusFilter;
    const searchValue = search.trim().toLowerCase();
    const matchSearch =
      promo.promotion_code.toLowerCase().includes(searchValue) ||
      promo.title.toLowerCase().includes(searchValue);
    return matchStatus && matchSearch;
  });
  const totalPages = Math.ceil(filteredPromotions.length / itemsPerPage);
  const paginatedPromotions = filteredPromotions.slice(
    (page - 1) * itemsPerPage,
    page * itemsPerPage
  );

  // Reset page when filter/search changes
  useEffect(() => {
    setPage(1);
  }, [search, statusFilter]);

  const fetchPromotions = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await getPromotions();
      setPromotions(data);
    } catch {
      setError("Failed to load promotions");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPromotions();
  }, []);

  const handleAdd = () => navigate("/app/admin/promotion-management/add");
  const handleEdit = (id: string) =>
    navigate(`/app/admin/promotion-management/edit/${id}`);
  const handleView = (id: string) =>
    navigate(`/app/admin/promotion-management/view/${id}`);

  const handleDelete = (promotion: Promotion) =>
    setDeleteModal({ isOpen: true, promotion, loading: false });

  const handleConfirmDelete = async () => {
    if (!deleteModal.promotion) return;
    setDeleteModal((prev) => ({ ...prev, loading: true }));
    try {
      await deletePromotion(deleteModal.promotion.promotion_id);
      toast.success("Promotion deleted successfully");
      await fetchPromotions();
      setDeleteModal({ isOpen: false, promotion: null, loading: false });
    } catch (err: unknown) {
      // Nếu có message từ API thì show message đó, không thì show default
      let apiMsg = "";
      type ErrResponse = {
        response?: {
          data?: { error?: { message?: string }; message?: string };
        };
      };
      const e = err as ErrResponse;
      apiMsg =
        e.response?.data?.error?.message || e.response?.data?.message || "";
      toast.error(apiMsg || "Failed to delete promotion");
      setDeleteModal((prev) => ({ ...prev, loading: false }));
    }
  };

  const handleCloseDeleteModal = () => {
    if (!deleteModal.loading)
      setDeleteModal({ isOpen: false, promotion: null, loading: false });
  };

  function handlePageChange(_arg0: number): void {
    throw new Error("Function not implemented.");
  }

  return (
    <div className="p-4">
      <LoadingOverlay show={loading} text="Loading promotions..." />
      <div className="flex flex-col md:flex-row md:justify-between md:items-center gap-2 mb-4">
        <h2 className="text-xl font-bold">Promotion Management</h2>
        <div className="flex flex-col sm:flex-row gap-2 w-full sm:w-auto">
          <Input
            placeholder="Search by code or title..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full sm:w-56"
          />
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-full sm:w-40">
              <SelectValue placeholder="Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Status</SelectItem>
              <SelectItem value="scheduled">Scheduled</SelectItem>
              <SelectItem value="coming">Coming Soon</SelectItem>
              <SelectItem value="ended">Ended</SelectItem>
            </SelectContent>
          </Select>
          <Button
            onClick={handleAdd}
            className="flex items-center gap-2 whitespace-nowrap"
          >
            <Plus className="w-4 h-4" /> Add Promotion
          </Button>
        </div>
      </div>
      {loading ? (
        <div>Loading...</div>
      ) : error ? (
        <div className="text-red-500">{error}</div>
      ) : (
        <>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="text-center">Image</TableHead>
                <TableHead>Code</TableHead>
                <TableHead>Title</TableHead>
                <TableHead>Discount (%)</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-center">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {paginatedPromotions.length === 0 ? (
                <TableRow>
                  <TableCell
                    colSpan={6}
                    className="text-center py-8 text-gray-500"
                  >
                    No promotions found.
                  </TableCell>
                </TableRow>
              ) : (
                paginatedPromotions.map((promo) => {
                  const status = getStatus(promo.start_time, promo.end_time);
                  return (
                    <TableRow key={promo.promotion_id}>
                      <TableCell className="text-center">
                        {promo.image ? (
                          <img
                            src={promo.image}
                            alt="promo"
                            className="w-12 h-12 object-cover rounded border mx-auto"
                          />
                        ) : (
                          <div className="w-12 h-12 bg-gray-100 rounded border mx-auto flex items-center justify-center text-gray-400">
                            No image
                          </div>
                        )}
                      </TableCell>
                      <TableCell>{promo.promotion_code}</TableCell>
                      <TableCell>{promo.title}</TableCell>
                      <TableCell>{promo.discount_level}</TableCell>
                      <TableCell>
                        <span
                          className={`px-2 py-1 rounded text-xs font-semibold ${status.color}`}
                        >
                          {status.label}
                        </span>
                      </TableCell>
                      <TableCell className="text-center">
                        <div className="flex gap-1 justify-center">
                          <Button
                            size="icon"
                            variant="outline"
                            onClick={() => handleView(promo.promotion_id)}
                            title="View"
                          >
                            <Eye className="w-4 h-4" />
                          </Button>
                          <Button
                            size="icon"
                            variant="outline"
                            onClick={() => handleEdit(promo.promotion_id)}
                            title="Edit"
                          >
                            <Edit className="w-4 h-4" />
                          </Button>
                          <Button
                            size="icon"
                            variant="destructive"
                            onClick={() => handleDelete(promo)}
                            title="Delete"
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  );
                })
              )}
            </TableBody>
          </Table>
          <div className="flex justify-end mt-4">
            <Pagination>
              <PaginationContent>
                <PaginationItem>
                  <PaginationPrevious
                    onClick={() => handlePageChange(page - 1)}
                  />
                </PaginationItem>
                {Array.from({ length: totalPages }, (_, i) => (
                  <PaginationItem key={i}>
                    <PaginationLink
                      isActive={page === i + 1}
                      onClick={() => handlePageChange(i + 1)}
                    >
                      {i + 1}
                    </PaginationLink>
                  </PaginationItem>
                ))}
                <PaginationItem>
                  <PaginationNext onClick={() => handlePageChange(page + 1)} />
                </PaginationItem>
              </PaginationContent>
            </Pagination>
          </div>
        </>
      )}
      <DeletePromotionModal
        isOpen={deleteModal.isOpen}
        loading={deleteModal.loading}
        onClose={handleCloseDeleteModal}
        onConfirm={handleConfirmDelete}
        promotion={deleteModal.promotion}
      />
    </div>
  );
};

export default PromotionManagement;
