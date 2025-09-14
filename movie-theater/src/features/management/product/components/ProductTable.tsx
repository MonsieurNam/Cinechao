// src/components/ProductTable.tsx

import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { FaTrash, FaEdit } from "react-icons/fa";
import { Product } from "../types/product";
import StatusBadge from "./StatusBadge";
import { useNavigate } from "react-router-dom";
import ProductImageModal from "./ProductImageModal"; // ✅ IMPORT

interface Props {
  products: Product[];
  onView: (id: number) => void;
  onDelete: (product: Product) => void;
  onUpdated?: (product: Product) => void;
}

const ProductTable: React.FC<Props> = ({ products, onDelete }) => {
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [showImageModal, setShowImageModal] = useState(false);
  const navigate = useNavigate();

  const handleRowClick = (product: Product) => {
    setSelectedProduct(product);
    setShowImageModal(true);
  };

  const handleEdit = (id: number) => {
    navigate(`/app/admin/product-management/edit/${id}`);
  };

  return (
    <>
      <div className="bg-white dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700 overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow className="bg-slate-50 dark:bg-slate-900/50">
              <TableHead className="text-center">Image</TableHead>
              <TableHead>Name</TableHead>
              <TableHead className="text-center">Price</TableHead>
              <TableHead className="text-center">Quantity</TableHead>
              <TableHead className="text-center">Type</TableHead>
              <TableHead className="text-center">Status</TableHead>
              <TableHead className="text-center">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {products.map((product) => (
              <TableRow
                key={product.foodDrinkId}
                className="cursor-pointer hover:bg-slate-100 dark:hover:bg-slate-700"
                onClick={() => handleRowClick(product)}
              >
                <TableCell className="text-center">
                  <img
                    src={
                      product.food_drink_url || "https://via.placeholder.com/40"
                    }
                    alt={product.foodDrinkName}
                    className="w-10 h-10 object-cover rounded-md mx-auto"
                  />
                </TableCell>
                <TableCell>{product.foodDrinkName}</TableCell>
                <TableCell className="text-center">{product.price}</TableCell>
                <TableCell className="text-center">
                  {product.quantity}
                </TableCell>
                <TableCell className="text-center capitalize">
                  {product.type}
                </TableCell>
                <TableCell className="text-center">
                  <StatusBadge status={product.status} />
                </TableCell>
                <TableCell
                  className="text-center"
                  onClick={(e) => e.stopPropagation()} // ✅ Ngăn modal mở khi bấm vào icon
                >
                  <div className="flex justify-center gap-4">
                    <Button
                      variant="ghost"
                      size="icon"
                      className="text-green-500 hover:bg-green-100"
                      onClick={() => handleEdit(product.foodDrinkId)}
                    >
                      <FaEdit className="w-4 h-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="text-red-500 hover:bg-red-100"
                      onClick={() => onDelete(product)}
                    >
                      <FaTrash className="w-4 h-4" />
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      {/* ✅ Modal hiển thị ảnh sản phẩm */}
      {selectedProduct && (
        <ProductImageModal
          open={showImageModal}
          imageUrl={
            selectedProduct.food_drink_url ?? "https://via.placeholder.com/150"
          }
          name={selectedProduct.foodDrinkName}
          onClose={() => setShowImageModal(false)}
        />
      )}
    </>
  );
};

export default ProductTable;
