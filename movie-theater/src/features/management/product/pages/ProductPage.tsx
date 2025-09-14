import React, { useEffect, useState, useCallback, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { apiClient } from "@/services";
import ProductTable from "../components/ProductTable";
import Pagination from "../components/Pagination";
import DeleteProductModal from "../components/DeleteProductModal";
import { Button } from "@/components/ui/button";
import { FaSpinner, FaExclamationTriangle, FaBoxOpen } from "react-icons/fa";
import { toast } from "react-toastify";
import ProductFilters from "../components/ProductFilter";
import { Product } from "../types/product";
import { useLocation } from "react-router-dom";

const ProductPage: React.FC = () => {
  const [currentPage, setCurrentPage] = useState(1);
  const [filterStatus, setFilterStatus] = useState("all");
  const [searchTerm, setSearchTerm] = useState("");
  const [allProducts, setAllProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);

  const navigate = useNavigate();
  const itemsPerPage = 5;

  const location = useLocation();
  const newProduct = location.state?.newProduct;

  useEffect(() => {
    if (newProduct) {
      handleProductAdded(newProduct);
    }
  }, [newProduct]);

  const loadAllProducts = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await apiClient.get("/food-drinks", {
        params: { limit: 9999, offset: 0 },
      });
      setAllProducts(res.data.data || []);
    } catch {
      setError("Failed to fetch products.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAllProducts();
  }, [loadAllProducts]);

  const filteredProducts = useMemo(() => {
    let filtered = [...allProducts];
    const trimmedSearch = searchTerm.trim().toLowerCase();
    if (trimmedSearch) {
      filtered = filtered.filter((p) =>
        p.foodDrinkName.toLowerCase().includes(trimmedSearch)
      );
    }
    if (filterStatus !== "all") {
      filtered = filtered.filter(
        (p) => (p.status === 1 ? "active" : "inactive") === filterStatus
      );
    }
    return filtered;
  }, [allProducts, searchTerm, filterStatus]);

  const totalPages = Math.ceil(filteredProducts.length / itemsPerPage);
  const currentProducts = useMemo(() => {
    const start = (currentPage - 1) * itemsPerPage;
    return filteredProducts.slice(start, start + itemsPerPage);
  }, [filteredProducts, currentPage]);

  const handleOpenDelete = (product: Product) => {
    setSelectedProduct(product);
    setShowDeleteModal(true);
  };

  const handleConfirmDelete = async () => {
    if (!selectedProduct) return;
    setIsDeleting(true);
    try {
      await apiClient.delete(`/food-drinks/${selectedProduct.foodDrinkId}`);
      toast.success("Product deleted successfully");
      setShowDeleteModal(false);
      loadAllProducts();
    } catch {
      toast.error("Failed to delete product");
    } finally {
      setIsDeleting(false);
    }
  };

  const handleProductAdded = (newProduct: Product) => {
    setAllProducts((prev) => [newProduct, ...prev]);
  };

  const handleProductUpdated = (updatedProduct: Product) => {
    setAllProducts((prev) => [
      updatedProduct,
      ...prev.filter((p) => p.foodDrinkId !== updatedProduct.foodDrinkId),
    ]);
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
        <h3 className="text-lg font-medium">Error Loading Products</h3>
        <p>{error}</p>
        <Button onClick={loadAllProducts}>Try Again</Button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold mb-1">Product Management</h1>
        <p className="text-slate-600">Manage all cinema products</p>
      </div>

      {/* Filters + Add Button */}
      <div className="flex items-start justify-between flex-wrap gap-4">
        <ProductFilters
          searchTerm={searchTerm}
          setSearchTerm={setSearchTerm}
          filterStatus={filterStatus}
          setFilterStatus={setFilterStatus}
          onAddProduct={handleProductAdded}
        />
        <Button
          className="bg-orange-600 text-white"
          onClick={() => navigate("/app/admin/product-management/add")}
        >
          + Add Product
        </Button>
      </div>

      <div className="bg-white dark:bg-slate-800 rounded-lg border overflow-hidden">
        <ProductTable
          products={currentProducts}
          onView={(id) => navigate(`/product-management/view/${id}`)}
          onDelete={handleOpenDelete}
          onUpdated={handleProductUpdated}
        />

        {currentProducts.length === 0 && (
          <div className="text-center py-12">
            <FaBoxOpen className="w-12 h-12 text-slate-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium">No products found</h3>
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

      <DeleteProductModal
        isOpen={showDeleteModal}
        onClose={() => setShowDeleteModal(false)}
        onConfirm={handleConfirmDelete}
        product={selectedProduct}
        isLoading={isDeleting}
      />
    </div>
  );
};

export default ProductPage;
