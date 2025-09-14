import React, { useState } from "react";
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
import { useNavigate } from "react-router-dom";
import * as FaIcons from "react-icons/fa";

const AddProductPage: React.FC = () => {
  const [formData, setFormData] = useState({
    foodDrinkName: "",
    quantity: "",
    price: "",
    type: "",
  });

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const navigate = useNavigate();

  const handleInputChange = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    setErrors((prev) => ({ ...prev, [field]: "" }));
  };

  const validateField = (field: string, value: string) => {
    let error = "";

    switch (field) {
      case "foodDrinkName":
        if (!value.trim()) error = "Product name cannot be left blank.";
        break;
      case "quantity":
        if (!value || Number(value) <= 0) error = "Quantity must be > 0.";
        break;
      case "price":
        if (!value || Number(value) <= 0) error = "Price must be a number > 0.";
        break;
      case "type":
        if (!value) error = "Please select product type.";
        break;
    }

    setErrors((prev) => ({ ...prev, [field]: error }));
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setImageFile(file);
      setImagePreview(URL.createObjectURL(file));
      setErrors((prev) => ({ ...prev, image: "" }));
    } else {
      setErrors((prev) => ({ ...prev, image: "Please select product image." }));
    }
  };

  const validateAll = () => {
    const newErrors: Record<string, string> = {};

    if (!formData.foodDrinkName.trim())
      newErrors.foodDrinkName = "Product name cannot be left blank.";

    if (!formData.quantity || Number(formData.quantity) <= 0)
      newErrors.quantity = "Quantity must be > 0.";

    if (!formData.price || Number(formData.price) <= 0)
      newErrors.price = "Price must be a number > 0.";

    if (!formData.type) newErrors.type = "Please select product type.";

    if (!imageFile) newErrors.image = "Please select product image.";

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const resetForm = () => {
    setFormData({
      foodDrinkName: "",
      quantity: "",
      price: "",
      type: "",
    });
    setImageFile(null);
    setImagePreview(null);
    setErrors({});
  };

  const handleSubmit = async () => {
    if (!validateAll()) return;

    setIsSubmitting(true);

    try {
      // Upload image
      const uploadForm = new FormData();
      uploadForm.append("file", imageFile!);
      uploadForm.append("type", "other");

      const uploadRes = await apiClient.post(
        "/files/upload-single",
        uploadForm,
        { headers: { "Content-Type": "multipart/form-data" } }
      );

      const imageUrl = uploadRes.data?.data?.url;
      if (!imageUrl) throw new Error("Image URL not received.");

      // Prepare product data
      const payload = {
        foodDrinkName: formData.foodDrinkName.trim(),
        quantity: parseInt(formData.quantity),
        price: parseFloat(formData.price),
        type: formData.type,
        status: 1,
        food_drink_url: imageUrl,
      };

      await apiClient.post("/food-drinks", payload);

      resetForm();
      navigate("/app/admin/product-management", {
        state: { newProduct: payload },
      });
    } catch (err) {
      console.error(err);
      setErrors({ submit: "An error occurred while adding the product." });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto p-6 space-y-6 bg-white dark:bg-slate-800 rounded-xl shadow-md">
      <div className="flex items-center justify-between mb-4">
        <h1 className="text-2xl font-bold">Add New Product</h1>
        <Button
          variant="outline"
          onClick={() => navigate("/app/admin/product-management")}
        >
          <FaIcons.FaArrowLeft className="mr-2 w-4 h-4" />
          Back
        </Button>
      </div>

      <div className="space-y-4">
        {/* Product Name */}
        <div>
          <Label className="font-medium text-slate-700 dark:text-slate-300">
            Product Name <span className="text-red-500">*</span>
          </Label>
          <Input
            value={formData.foodDrinkName}
            onChange={(e) => handleInputChange("foodDrinkName", e.target.value)}
            onBlur={(e) => validateField("foodDrinkName", e.target.value)}
          />
          {errors.foodDrinkName && (
            <p className="mt-1 text-sm text-red-500 flex items-center gap-1">
              <FaIcons.FaExclamationTriangle className="w-3 h-3" />
              {errors.foodDrinkName}
            </p>
          )}
        </div>

        {/* Quantity */}
        <div>
          <Label className="font-medium text-slate-700 dark:text-slate-300">
            Quantity <span className="text-red-500">*</span>
          </Label>
          <Input
            type="number"
            value={formData.quantity}
            onChange={(e) => handleInputChange("quantity", e.target.value)}
            onBlur={(e) => validateField("quantity", e.target.value)}
          />
          {errors.quantity && (
            <p className="mt-1 text-sm text-red-500 flex items-center gap-1">
              <FaIcons.FaExclamationTriangle className="w-3 h-3" />
              {errors.quantity}
            </p>
          )}
        </div>

        {/* Price */}
        <div>
          <Label className="font-medium text-slate-700 dark:text-slate-300">
            Price <span className="text-red-500">*</span>
          </Label>
          <Input
            type="number"
            value={formData.price}
            onChange={(e) => handleInputChange("price", e.target.value)}
            onBlur={(e) => validateField("price", e.target.value)}
          />
          {errors.price && (
            <p className="mt-1 text-sm text-red-500 flex items-center gap-1">
              <FaIcons.FaExclamationTriangle className="w-3 h-3" />
              {errors.price}
            </p>
          )}
        </div>

        {/* Type */}
        <div>
          <Label className="font-medium text-slate-700 dark:text-slate-300">
            Type <span className="text-red-500">*</span>
          </Label>
          <Select
            value={formData.type}
            onValueChange={(val) => {
              handleInputChange("type", val);
              validateField("type", val);
            }}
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
            <p className="mt-1 text-sm text-red-500 flex items-center gap-1">
              <FaIcons.FaExclamationTriangle className="w-3 h-3" />
              {errors.type}
            </p>
          )}
        </div>

        {/* Image */}
        <div>
          <Label className="font-medium text-slate-700 dark:text-slate-300">
            Upload Image <span className="text-red-500">*</span>
          </Label>
          <Input type="file" accept="image/*" onChange={handleFileChange} />
          {errors.image && (
            <p className="mt-1 text-sm text-red-500 flex items-center gap-1">
              <FaIcons.FaExclamationTriangle className="w-3 h-3" />
              {errors.image}
            </p>
          )}
        </div>

        {/* Image Preview */}
        {imagePreview && (
          <div className="mt-2">
            <img
              src={imagePreview}
              alt="Preview"
              className="w-32 h-32 object-cover rounded border border-gray-300"
            />
          </div>
        )}

        {/* Submit error */}
        {errors.submit && (
          <p className="text-sm text-red-600 dark:text-red-400 mt-2">
            {errors.submit}
          </p>
        )}

        {/* Submit Button */}
        <Button
          className="w-full bg-orange-600 text-white"
          onClick={handleSubmit}
          disabled={isSubmitting}
        >
          {isSubmitting ? "Adding..." : "Add Product"}
        </Button>
      </div>
    </div>
  );
};

export default AddProductPage;
