// src/features/management/product/pages/EditProductPage.tsx

import React, { useEffect, useState } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "@/components/ui/select";
import { apiClient } from "@/services";
import { useNavigate, useParams } from "react-router-dom";
import * as FaIcons from "react-icons/fa";
import { toast } from "react-toastify";
import { Product } from "../types/product";

const EditProductPage: React.FC = () => {
  const [formData, setFormData] = useState({
    foodDrinkName: "",
    price: "",
    quantity: "",
    type: "",
    status: "1",
  });
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const navigate = useNavigate();
  const { id } = useParams();

  const validateField = (field: string, value: string) => {
    let error = "";
    if (field === "foodDrinkName" && !value.trim())
      error = "Product name cannot be left blank.";
    if (field === "price" && (!value || parseFloat(value) <= 0))
      error = "Price must be > 0.";
    if (field === "quantity" && (!value || parseInt(value) <= 0))
      error = "Quantity must be > 0.";
    if (field === "type" && !value) error = "Please select a type.";
    setErrors((prev) => ({ ...prev, [field]: error }));
  };

  const handleInputChange = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    validateField(field, value);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setImageFile(file);
      setImagePreview(URL.createObjectURL(file));
    }
  };

  useEffect(() => {
    const fetchData = async () => {
      if (!id) return;
      try {
        setLoading(true);
        const res = await apiClient.get(`/food-drinks/${id}`);
        const data: Product = res.data?.data;

        setFormData({
          foodDrinkName: data.foodDrinkName || "",
          price: data.price?.toString() || "",
          quantity: data.quantity?.toString() || "",
          type: data.type || "",
          status: data.status?.toString() || "1",
        });

        setImagePreview(data.food_drink_url || null);
      } catch {
        toast.error("Failed to load product details.");
        navigate("/product-management");
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [id, navigate]);

  const handleSubmit = async () => {
    if (!id) return;

    const hasError = Object.values(errors).some((e) => e);
    if (hasError) {
      toast.warning("Please fix validation errors.");
      return;
    }

    setSubmitting(true);
    try {
      let imageUrl = imagePreview;

      if (imageFile) {
        const uploadForm = new FormData();
        uploadForm.append("file", imageFile);
        uploadForm.append("type", "other");

        const uploadRes = await apiClient.post(
          "/files/upload-single",
          uploadForm,
          {
            headers: { "Content-Type": "multipart/form-data" },
          }
        );

        imageUrl = uploadRes.data?.data?.url;
      }

      await apiClient.put(`/food-drinks/${id}`, {
        ...formData,
        price: parseFloat(formData.price),
        quantity: parseInt(formData.quantity),
        status: parseInt(formData.status),
        food_drink_url: imageUrl,
      });

      toast.success("Product updated successfully.");
      navigate("/app/admin/product-management");
    } catch {
      toast.error("Failed to update product.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto p-6 space-y-6 bg-white dark:bg-slate-800 rounded-xl shadow-md">
      <div className="flex items-center justify-between mb-4">
        <h1 className="text-2xl font-bold">Edit Product</h1>
        <Button
          variant="outline"
          onClick={() => navigate("/app/admin/product-management")}
        >
          <FaIcons.FaArrowLeft className="mr-2 w-4 h-4" />
          Back
        </Button>
      </div>

      {loading ? (
        <p className="text-sm text-gray-500">Loading...</p>
      ) : (
        <div className="space-y-4">
          <div>
            <Label>Product Name</Label>
            <Input
              value={formData.foodDrinkName}
              onChange={(e) =>
                handleInputChange("foodDrinkName", e.target.value)
              }
              onBlur={(e) => validateField("foodDrinkName", e.target.value)}
            />
            {errors.foodDrinkName && (
              <p className="text-red-500 text-sm">{errors.foodDrinkName}</p>
            )}
          </div>

          <div>
            <Label>Price</Label>
            <Input
              type="number"
              value={formData.price}
              onChange={(e) => handleInputChange("price", e.target.value)}
              onBlur={(e) => validateField("price", e.target.value)}
            />
            {errors.price && (
              <p className="text-red-500 text-sm">{errors.price}</p>
            )}
          </div>

          <div>
            <Label>Quantity</Label>
            <Input
              type="number"
              value={formData.quantity}
              onChange={(e) => handleInputChange("quantity", e.target.value)}
              onBlur={(e) => validateField("quantity", e.target.value)}
            />
            {errors.quantity && (
              <p className="text-red-500 text-sm">{errors.quantity}</p>
            )}
          </div>

          <div>
            <Label>Type</Label>
            <Select
              value={formData.type}
              onValueChange={(val) => handleInputChange("type", val)}
            >
              <SelectTrigger className={errors.type ? "border-red-500" : ""}>
                <SelectValue placeholder="Select product type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Popcorn">Popcorn</SelectItem>
                <SelectItem value="Drink">Drink</SelectItem>
                <SelectItem value="Combo">Combo</SelectItem>
              </SelectContent>
            </Select>
            {errors.type && (
              <p className="text-red-500 text-sm">{errors.type}</p>
            )}
          </div>

          <div>
            <Label>Upload Image</Label>
            <Input type="file" accept="image/*" onChange={handleFileChange} />
          </div>

          {imagePreview && (
            <div className="mt-2">
              <img
                src={imagePreview}
                alt="Preview"
                className="w-32 h-32 object-cover rounded border"
              />
            </div>
          )}

          <Button
            className="w-full bg-orange-600 text-white"
            onClick={handleSubmit}
            disabled={submitting}
          >
            {submitting ? "Saving..." : "Save Changes"}
          </Button>
        </div>
      )}
    </div>
  );
};

export default EditProductPage;
