import { Button } from "@/components/ui/button";
import type { Employee } from "@/features/shared/data/employee";
import React from "react";
import * as FaIcons from "react-icons/fa";

interface DeleteEmployeeModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  employee: Employee | null;
  isLoading?: boolean;
}

const DeleteEmployeeModal: React.FC<DeleteEmployeeModalProps> = ({
  isOpen,
  onClose,
  onConfirm,
  employee,
  isLoading = false,
}) => {
  if (!isOpen || !employee) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/50 backdrop-blur-sm"
        onClick={onClose}
      />

      {/* Modal */}
      <div className="relative bg-white dark:bg-slate-800 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-700 max-w-md w-full mx-4 overflow-hidden">
        {/* Header */}
        <div className="bg-gradient-to-r from-orange-500 to-orange-600 px-6 py-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-orange-100 dark:bg-orange-900/30 rounded-xl flex items-center justify-center">
              <FaIcons.FaPauseCircle className="w-5 h-5 text-orange-600 dark:text-orange-400" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-white">
                Deactivate Employee
              </h2>
              <p className="text-orange-100 text-sm">
                Employee will be deactivated (soft delete).
              </p>
            </div>
          </div>
        </div>

        {/* Content */}
        <div className="p-6">
          {/* Employee Info */}
          <div className="flex items-center gap-4 mb-6 p-4 bg-slate-50 dark:bg-slate-700 rounded-xl border border-slate-200 dark:border-slate-600">
            <img
              src={`https://ui-avatars.com/api/?name=${employee.full_name}&background=64748b&color=fff`}
              alt={employee.full_name}
              className="w-12 h-12 rounded-full"
            />
            <div className="flex-1">
              <h3 className="font-bold text-slate-900 dark:text-white text-lg mb-1">
                {employee.full_name}
              </h3>
              <p className="text-slate-600 dark:text-slate-400 text-sm">
                {employee.email}
              </p>
              <p className="text-xs mt-1 text-slate-500 dark:text-slate-300">
                ID: {employee.account_id}
              </p>
            </div>
          </div>

          {/* Warning Message */}
          <div className="bg-orange-50 dark:bg-orange-900/20 border border-orange-200 dark:border-orange-800 rounded-xl p-4 mb-6">
            <div className="flex items-start gap-3">
              <FaIcons.FaExclamationTriangle className="w-5 h-5 text-orange-600 dark:text-orange-400 mt-0.5 flex-shrink-0" />
              <div>
                <h4 className="font-semibold text-orange-800 dark:text-orange-200 mb-2">
                  Are you sure you want to deactivate this employee?
                </h4>
                <ul className="text-sm text-orange-700 dark:text-orange-300 space-y-1">
                  <li>• Employee will be deactivated (soft delete)</li>
                  <li>• Employee data will be preserved</li>
                  <li>• Can be reactivated later if needed</li>
                </ul>
              </div>
            </div>
          </div>

          {/* Actions */}
          <div className="flex flex-col sm:flex-row gap-3">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              disabled={isLoading}
              className="flex-1 order-2 sm:order-1"
            >
              <FaIcons.FaTimes className="w-4 h-4 mr-2" />
              Cancel
            </Button>
            <Button
              type="button"
              onClick={onConfirm}
              disabled={isLoading}
              className="flex-1 bg-orange-600 hover:bg-orange-700 text-white order-1 sm:order-2"
            >
              {isLoading ? (
                <>
                  <FaIcons.FaSpinner className="w-4 h-4 mr-2 animate-spin" />
                  Deactivating...
                </>
              ) : (
                <>
                  <FaIcons.FaPauseCircle className="w-4 h-4 mr-2" />
                  Deactivate Employee
                </>
              )}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DeleteEmployeeModal;
