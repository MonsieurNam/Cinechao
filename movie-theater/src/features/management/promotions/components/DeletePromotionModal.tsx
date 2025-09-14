import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Separator } from "@/components/ui/separator";
import React from "react";
import * as FaIcons from "react-icons/fa";
import type { Promotion } from "../types";

interface DeletePromotionModalProps {
  promotion: Promotion | null;
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (promotionId: string) => void;
  loading?: boolean;
}

const DeletePromotionModal: React.FC<DeletePromotionModalProps> = ({
  promotion,
  isOpen,
  onClose,
  onConfirm,
  loading = false,
}) => {
  const handleConfirm = () => {
    if (promotion) {
      onConfirm(promotion.promotion_id);
    }
  };

  if (!promotion) return null;

  // Format date
  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[500px] max-h-[90vh] overflow-y-auto rounded-2xl shadow-2xl p-0">
        <div className="p-6 pb-0">
          <DialogHeader className="space-y-3">
            <DialogTitle className="flex items-center gap-3 text-xl">
              <div className="w-10 h-10 bg-red-100 dark:bg-red-900/20 rounded-full flex items-center justify-center">
                <FaIcons.FaExclamationTriangle className="w-5 h-5 text-red-600 dark:text-red-400" />
              </div>
              <span>Delete Promotion</span>
            </DialogTitle>
            <DialogDescription className="text-base leading-relaxed">
              Are you sure you want to delete this promotion? This action will
              deactivate the promotion and it will no longer be available to
              customers.
            </DialogDescription>
          </DialogHeader>
        </div>
        {/* Promotion Details Card */}
        <div className="bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-800 dark:to-slate-900 rounded-xl mx-4 p-4 border border-slate-200 dark:border-slate-700 space-y-4">
          {/* Header with ID */}
          <div className="flex items-center gap-2 mb-2">
            <span className="text-lg font-bold text-orange-600 dark:text-orange-400">
              #{promotion.promotion_code}
            </span>
          </div>
          <Separator className="bg-slate-200 dark:bg-slate-700" />
          {/* Title and Detail */}
          <div className="space-y-2">
            <h4 className="text-lg font-semibold text-slate-900 dark:text-white leading-tight">
              {promotion.title}
            </h4>
            <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
              {promotion.detail}
            </p>
          </div>
          {/* Details Grid */}
          <div className="grid grid-cols-2 gap-4 pt-2">
            <div className="space-y-1">
              <span className="text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wide">
                Discount
              </span>
              <p className="text-sm font-semibold text-slate-900 dark:text-white">
                {promotion.discount_level}%
              </p>
            </div>
            <div className="space-y-1">
              <span className="text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wide">
                Valid Until
              </span>
              <p className="text-sm font-semibold text-slate-900 dark:text-white">
                {formatDate(promotion.end_time)}
              </p>
            </div>
            <div className="space-y-1">
              <span className="text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wide">
                Quantity
              </span>
              <p className="text-sm font-semibold text-slate-900 dark:text-white">
                {promotion.quantity}
              </p>
            </div>
            {promotion.image && (
              <div className="space-y-1 col-span-2 flex flex-col items-center">
                <span className="text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wide">
                  Image
                </span>
                <img
                  src={promotion.image}
                  alt="Promotion"
                  className="w-32 h-20 object-cover rounded border mt-2 shadow"
                />
              </div>
            )}
          </div>
        </div>
        {/* Warning Box */}
        <div className="bg-red-50 dark:bg-red-900/10 border border-red-200 dark:border-red-800 rounded-lg p-4 mx-4 mt-4">
          <div className="flex items-start gap-3">
            <FaIcons.FaInfoCircle className="w-5 h-5 text-red-600 dark:text-red-400 mt-0.5 flex-shrink-0" />
            <div className="space-y-1">
              <p className="text-sm font-medium text-red-800 dark:text-red-300">
                This action cannot be undone
              </p>
              <p className="text-xs text-red-600 dark:text-red-400">
                The promotion will be permanently deactivated and removed from
                customer view.
              </p>
            </div>
          </div>
        </div>
        <DialogFooter className="gap-3 pt-2 px-4 pb-4 sticky bottom-0 bg-white/80 dark:bg-slate-900/80 rounded-b-2xl z-10">
          <Button
            type="button"
            variant="outline"
            onClick={onClose}
            disabled={loading}
            className="min-w-[100px] border-slate-300 hover:bg-slate-50 dark:border-slate-600 dark:hover:bg-slate-800"
          >
            <FaIcons.FaTimes className="w-4 h-4 mr-2" />
            Cancel
          </Button>
          <Button
            type="button"
            variant="destructive"
            onClick={handleConfirm}
            disabled={loading}
            className="min-w-[120px] bg-red-600 hover:bg-red-700 focus:ring-red-500"
          >
            {loading ? (
              <div className="flex items-center gap-2">
                <FaIcons.FaSpinner className="w-4 h-4 animate-spin" />
                Deleting...
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <FaIcons.FaTrash className="w-4 h-4" />
                Delete Promotion
              </div>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default DeletePromotionModal;
