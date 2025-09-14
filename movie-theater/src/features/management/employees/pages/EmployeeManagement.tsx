import { Button } from "@/components/ui/button";
import type { Employee } from "@/features/shared/data/employee";
import { apiClient } from "@/services";
import React, { useCallback, useEffect, useMemo, useState } from "react";
import { FaExclamationTriangle, FaSpinner, FaUsers } from "react-icons/fa";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import AddEmployeeModal from "../components/AddEmployeeModal";
import DeleteEmployeeModal from "../components/DeleteEmployeeModal";
import EmployeeFilters from "../components/EmployeeFilters";
import EmployeeTable from "../components/EmployeeTable";
import Pagination from "../components/Pagination";

const EmployeeManagement: React.FC = () => {
  const [currentPage, setCurrentPage] = useState(1);
  const [filterStatus, setFilterStatus] = useState("all");
  const [searchTerm, setSearchTerm] = useState("");
  const [allEmployees, setAllEmployees] = useState<Employee[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedEmployee, setSelectedEmployee] = useState<Employee | null>(
    null
  );
  const [isDeleting, setIsDeleting] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);

  const navigate = useNavigate();
  const itemsPerPage = 5;

  const loadAllEmployees = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await apiClient.get("/employees");
      setAllEmployees(response.data.data || []);
    } catch {
      setError("Failed to fetch employees.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAllEmployees();
  }, [loadAllEmployees]);

  const filteredEmployees = useMemo(() => {
    let filtered = [...allEmployees];
    const trimmedSearch = searchTerm.trim().toLowerCase();
    if (trimmedSearch) {
      filtered = filtered.filter((e) =>
        e.full_name.toLowerCase().includes(trimmedSearch)
      );
    }
    if (filterStatus !== "all") {
      filtered = filtered.filter((e) => e.status_text === filterStatus);
    }
    return filtered;
  }, [allEmployees, searchTerm, filterStatus]);

  const totalPages = Math.ceil(filteredEmployees.length / itemsPerPage);
  const currentEmployees = useMemo(() => {
    const start = (currentPage - 1) * itemsPerPage;
    return filteredEmployees.slice(start, start + itemsPerPage);
  }, [filteredEmployees, currentPage]);

  const handleOpenDelete = (employee: Employee) => {
    setSelectedEmployee(employee);
    setShowDeleteModal(true);
  };

  const handleConfirmDelete = async () => {
    if (!selectedEmployee) return;
    setIsDeleting(true);
    try {
      await apiClient.delete(`/employees/${selectedEmployee.account_id}`);
      toast.success("Employee deactivated successfully");
      setShowDeleteModal(false);
      loadAllEmployees();
    } catch {
      toast.error("Failed to deactivate employee");
    } finally {
      setIsDeleting(false);
    }
  };

  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, filterStatus]);

  if (loading) {
    return (
      <div className="flex justify-center py-12">
        <FaSpinner className="w-6 h-6 animate-spin text-orange-600" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center py-12">
        <FaExclamationTriangle className="w-12 h-12 text-red-500 mx-auto mb-4" />
        <h3 className="text-lg font-medium">Error Loading Employees</h3>
        <p>{error}</p>
        <Button onClick={loadAllEmployees}>Try Again</Button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold mb-1">Employee Management</h1>
        <p className="text-slate-600">Manage all cinema employees</p>
      </div>

      {/* Filters + Add button */}
      <div className="flex items-start justify-between flex-wrap gap-4">
        <EmployeeFilters
          searchTerm={searchTerm}
          setSearchTerm={setSearchTerm}
          filterStatus={filterStatus}
          setFilterStatus={setFilterStatus}
          onAddEmployee={function (): void {
            throw new Error("Function not implemented.");
          }}
        />
        <AddEmployeeModal onCreated={loadAllEmployees} />
      </div>

      <div className="bg-white dark:bg-slate-800 rounded-lg border overflow-hidden">
        <EmployeeTable
          employees={currentEmployees}
          onView={(id) => navigate(`/app/admin/employee-management/view/${id}`)}
          onDelete={handleOpenDelete}
          onUpdated={loadAllEmployees}
        />

        {currentEmployees.length === 0 && (
          <div className="text-center py-12">
            <FaUsers className="w-12 h-12 text-slate-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium">No employees found</h3>
          </div>
        )}
      </div>

      {totalPages > 1 && (
        <Pagination
          currentPage={currentPage}
          totalPages={totalPages}
          onPageChange={setCurrentPage}
        />
      )}

      <DeleteEmployeeModal
        isOpen={showDeleteModal}
        onClose={() => setShowDeleteModal(false)}
        onConfirm={handleConfirmDelete}
        employee={selectedEmployee}
        isLoading={isDeleting}
      />
    </div>
  );
};

export default EmployeeManagement;
