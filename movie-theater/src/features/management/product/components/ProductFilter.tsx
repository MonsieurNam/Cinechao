// src/components/ProductFilters.tsx

import React from "react";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  FaSearch,
  FaFilter,
  FaList,
  FaCheckCircle,
  FaPauseCircle,
} from "react-icons/fa";
import { Product } from "../types/product";

interface Props {
  searchTerm: string;
  setSearchTerm: (val: string) => void;
  filterStatus: string;
  setFilterStatus: (val: string) => void;
  onAddProduct?: (newProduct: Product) => void; // ✅ sửa lại kiểu
}

const ProductFilters: React.FC<Props> = ({
  searchTerm,
  setSearchTerm,
  filterStatus,
  setFilterStatus,
}) => {
  return (
    <div className="flex items-center gap-4 mb-6">
      <div className="relative flex-1 max-w-md">
        <FaSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 w-4 h-4" />
        <Input
          placeholder="Search products..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="pl-10 bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700"
        />
      </div>

      <Select value={filterStatus} onValueChange={setFilterStatus}>
        <SelectTrigger className="w-[160px] bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700">
          <div className="flex items-center gap-2">
            <FaFilter className="w-4 h-4 text-slate-500" />
            <SelectValue placeholder="All Status" />
          </div>
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">
            <div className="flex items-center gap-2">
              <FaList className="w-3 h-3 text-slate-500" />
              All Status
            </div>
          </SelectItem>
          <SelectItem value="active">
            <div className="flex items-center gap-2">
              <FaCheckCircle className="w-3 h-3 text-emerald-500" />
              Active
            </div>
          </SelectItem>
          <SelectItem value="inactive">
            <div className="flex items-center gap-2">
              <FaPauseCircle className="w-3 h-3 text-slate-500" />
              Inactive
            </div>
          </SelectItem>
        </SelectContent>
      </Select>
    </div>
  );
};

export default ProductFilters;
