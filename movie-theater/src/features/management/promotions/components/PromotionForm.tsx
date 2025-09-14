import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/components/utils/cn";
import axios from "axios";
import { format as formatDateFns } from "date-fns";
import { ChevronDownIcon } from "lucide-react";
import React, { useCallback, useEffect, useState } from "react";
import { useDropzone } from "react-dropzone";
import { toast } from "react-toastify";
import type { CreatePromotionRequest, Promotion } from "../types";

interface PromotionFormProps {
  mode: "add" | "edit";
  initialData?: Promotion;
  onSubmit: (values: CreatePromotionRequest) => void;
  loading?: boolean;
  onCancel?: () => void;
}

const MAX_IMAGE_SIZE = 2 * 1024 * 1024; // 2MB
const ACCEPTED_IMAGE_TYPES = ["image/jpeg", "image/png"];

function getDateTimeLocal(dateStr: string) {
  if (!dateStr) return { date: undefined, time: "" };
  const d = new Date(dateStr);
  return {
    date: d,
    time: formatDateFns(d, "HH:mm"),
  };
}

const PromotionForm: React.FC<PromotionFormProps> = ({
  mode,
  initialData,
  onSubmit,
  loading = false,
  onCancel,
}) => {
  // Sửa lại khai báo state formData để không lỗi type (tạo type local cho form)
  type PromotionFormState = Omit<
    CreatePromotionRequest,
    "discount_level" | "quantity"
  > & {
    discount_level: number | undefined;
    quantity: number | undefined;
  };
  // State cho form
  const [formData, setFormData] = useState<PromotionFormState>({
    promotion_code: "",
    title: "",
    discount_level: undefined,
    detail: "",
    start_time: "",
    end_time: "",
    image: "",
    quantity: undefined,
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string>("");

  // Date/time state
  const [startDate, setStartDate] = useState<Date | undefined>(undefined);
  const [endDate, setEndDate] = useState<Date | undefined>(undefined);

  // Thêm state touched cho từng trường
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const [formSubmitted, setFormSubmitted] = useState(false);

  // Validate realtime mỗi khi thay đổi input
  useEffect(() => {
    validate();
    // eslint-disable-next-line
  }, [formData, startDate, endDate, imageFile]);

  useEffect(() => {
    if (mode === "edit" && initialData) {
      setFormData({
        promotion_code: initialData.promotion_code,
        title: initialData.title,
        discount_level: initialData.discount_level,
        detail: initialData.detail || "",
        start_time: initialData.start_time,
        end_time: initialData.end_time,
        image: initialData.image || "",
        quantity: initialData.quantity,
      });
      setImagePreview(initialData.image || "");
      // Parse date/time
      const s = getDateTimeLocal(initialData.start_time);
      setStartDate(s.date);
      const e = getDateTimeLocal(initialData.end_time);
      setEndDate(e.date);
    }
  }, [mode, initialData]);

  const validate = (): boolean => {
    const newErrors: Record<string, string> = {};
    if (!formData.promotion_code.trim()) newErrors.promotion_code = "Required";
    if (!formData.title.trim()) newErrors.title = "Required";
    if (formData.discount_level === undefined || formData.discount_level <= 0)
      newErrors.discount_level = "Must be > 0";
    if (!startDate) newErrors.start_time = "Required";
    if (!endDate) newErrors.end_time = "Required";
    if (startDate && endDate && startDate > endDate)
      newErrors.end_time = "End must be after start";
    if (formData.quantity === undefined || formData.quantity <= 0)
      newErrors.quantity = "Must be > 0";
    if (imageFile) {
      if (!ACCEPTED_IMAGE_TYPES.includes(imageFile.type))
        newErrors.image = "Only JPG/PNG allowed";
      if (imageFile.size > MAX_IMAGE_SIZE)
        newErrors.image = "Image must be < 2MB";
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const isFormValid =
    Object.keys(errors).length === 0 &&
    formData.promotion_code.trim() &&
    formData.title.trim() &&
    formData.discount_level !== undefined &&
    formData.discount_level > 0 &&
    startDate &&
    endDate &&
    formData.quantity !== undefined &&
    formData.quantity > 0;

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]:
        name === "discount_level" || name === "quantity"
          ? value === ""
            ? undefined
            : Number(value)
          : value,
    }));
  };

  const onDrop = useCallback((acceptedFiles: File[]) => {
    if (acceptedFiles && acceptedFiles.length > 0) {
      const file = acceptedFiles[0];
      setImageFile(file);
      setImagePreview(URL.createObjectURL(file));
    }
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { "image/jpeg": [], "image/png": [] },
    maxFiles: 1,
    maxSize: MAX_IMAGE_SIZE,
  });

  const handleBlur = (
    e: React.FocusEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name } = e.target;
    setTouched((prev) => ({ ...prev, [name]: true }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormSubmitted(true);
    // set touched tất cả trường
    setTouched({
      promotion_code: true,
      title: true,
      discount_level: true,
      detail: true,
      start_time: true,
      end_time: true,
      quantity: true,
      image: true,
    });
    if (!validate()) return;
    let image: string | undefined = formData.image || undefined;
    if (imageFile) {
      try {
        const data = new FormData();
        data.append("file", imageFile);
        data.append("type", "other");
        const res = await axios.post("/api/files/upload-single", data, {
          headers: { "Content-Type": "multipart/form-data" },
        });
        image = res.data.data?.url || undefined;
      } catch {
        toast.error("Image upload failed");
        return;
      }
    }
    // Build start_time/end_time
    const formatDate = (date: Date | undefined, isStart: boolean) => {
      if (!date) return "";
      const y = date.getFullYear();
      const m = (date.getMonth() + 1).toString().padStart(2, "0");
      const d = date.getDate().toString().padStart(2, "0");
      return `${y}-${m}-${d} ${isStart ? "00:00:00" : "23:59:59"}`;
    };
    onSubmit({
      ...formData,
      image,
      start_time: formatDate(startDate, true),
      end_time: formatDate(endDate, false),
      discount_level: formData.discount_level || 0,
      quantity: formData.quantity || 0,
    });
  };

  return (
    <form onSubmit={handleSubmit} className="max-w-3xl mx-auto px-2 sm:px-0">
      {/* Tiêu đề và mô tả */}
      <div className="mb-8 text-center">
        <h2 className="text-2xl font-bold mb-1">Promotion Configuration</h2>
        <p className="text-gray-500 text-sm">
          Fill in the details below to create your promotional campaign. All
          required fields are marked with an asterisk (
          <span className="text-red-500">*</span>).
        </p>
      </div>
      <Card className="p-6 sm:p-8 border border-gray-200 shadow-lg rounded-2xl">
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 md:gap-10">
            {/* Cột trái: Thông tin chính */}
            <div className="space-y-5">
              <div>
                <Label htmlFor="promotion_code" className="font-semibold">
                  Promotion Code <span className="text-red-500">*</span>
                </Label>
                <Input
                  name="promotion_code"
                  value={formData.promotion_code}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  disabled={mode === "edit"}
                  className="mt-1"
                />
                {(touched.promotion_code || formSubmitted) &&
                  errors.promotion_code && (
                    <div className="text-red-500 text-xs mt-1">
                      {errors.promotion_code}
                    </div>
                  )}
              </div>
              <div>
                <Label htmlFor="title" className="font-semibold">
                  Title <span className="text-red-500">*</span>
                </Label>
                <Input
                  name="title"
                  value={formData.title}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  className="mt-1"
                />
                {(touched.title || formSubmitted) && errors.title && (
                  <div className="text-red-500 text-xs mt-1">
                    {errors.title}
                  </div>
                )}
              </div>
              <div>
                <Label htmlFor="discount_level" className="font-semibold">
                  Discount Level (%) <span className="text-red-500">*</span>
                </Label>
                <Input
                  name="discount_level"
                  type="number"
                  value={
                    formData.discount_level === undefined
                      ? ""
                      : formData.discount_level
                  }
                  onChange={handleChange}
                  onBlur={handleBlur}
                  min={1}
                  step="1"
                  className="mt-1"
                />
                {(touched.discount_level || formSubmitted) &&
                  errors.discount_level && (
                    <div className="text-red-500 text-xs mt-1">
                      {errors.discount_level}
                    </div>
                  )}
              </div>
              <div>
                <Label htmlFor="detail" className="font-semibold">
                  Detail
                </Label>
                <Textarea
                  name="detail"
                  value={formData.detail}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  className="mt-1"
                />
              </div>
              <div>
                <Label htmlFor="quantity" className="font-semibold">
                  Quantity <span className="text-red-500">*</span>
                </Label>
                <Input
                  name="quantity"
                  type="number"
                  value={
                    formData.quantity === undefined ? "" : formData.quantity
                  }
                  onChange={handleChange}
                  onBlur={handleBlur}
                  min={1}
                  step="1"
                  className="mt-1"
                />
                {(touched.quantity || formSubmitted) && errors.quantity && (
                  <div className="text-red-500 text-xs mt-1">
                    {errors.quantity}
                  </div>
                )}
              </div>
            </div>
            {/* Cột phải: Ảnh & thời gian */}
            <div className="space-y-5">
              <div>
                <Label className="font-semibold">Promotion Image</Label>
                <div
                  {...getRootProps()}
                  className={cn(
                    "border-2 border-dashed rounded-md p-4 text-center cursor-pointer transition-all min-h-[180px] flex flex-col items-center justify-center relative",
                    isDragActive
                      ? "border-orange-500 bg-orange-50"
                      : "border-gray-300"
                  )}
                >
                  <input {...getInputProps()} />
                  {imagePreview ? (
                    <div className="relative w-full flex flex-col items-center">
                      <img
                        src={imagePreview}
                        alt="Preview"
                        className="mx-auto mb-2 w-64 h-40 object-cover rounded-lg shadow border"
                      />
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setImageFile(null);
                          setImagePreview("");
                        }}
                        className="absolute top-2 right-2 bg-white border border-gray-300 rounded-full p-1 hover:bg-red-100 transition"
                        title="Remove image"
                      >
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          fill="none"
                          viewBox="0 0 24 24"
                          strokeWidth={2}
                          stroke="currentColor"
                          className="w-4 h-4 text-red-500"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            d="M6 18L18 6M6 6l12 12"
                          />
                        </svg>
                      </button>
                    </div>
                  ) : (
                    <span className="text-gray-500 select-none">
                      Drag & drop or click to select image (JPG, PNG, &lt;2MB)
                    </span>
                  )}
                </div>
                {(touched.image || formSubmitted) && errors.image && (
                  <div className="text-red-500 text-xs mt-1">
                    {errors.image}
                  </div>
                )}
              </div>
              <div className="flex flex-col sm:flex-row gap-4">
                <div className="flex-1">
                  <Label className="font-semibold">
                    Start Time <span className="text-red-500">*</span>
                  </Label>
                  <Popover>
                    <PopoverTrigger asChild>
                      <Button
                        variant="outline"
                        className="w-full justify-between font-normal mt-1"
                        type="button"
                      >
                        <span className="flex items-center">
                          <svg
                            className="w-4 h-4 mr-2 text-gray-400"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                            viewBox="0 0 24 24"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
                            />
                          </svg>
                          {startDate
                            ? formatDateFns(startDate, "dd/MM/yyyy")
                            : "Pick date"}
                        </span>
                        <ChevronDownIcon className="ml-2 h-4 w-4" />
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent
                      className="w-auto overflow-hidden p-0"
                      align="start"
                    >
                      <Calendar
                        mode="single"
                        selected={startDate}
                        captionLayout="dropdown"
                        onSelect={(d) => setStartDate(d || undefined)}
                        initialFocus
                      />
                    </PopoverContent>
                  </Popover>
                  {(touched.start_time || formSubmitted) &&
                    errors.start_time && (
                      <div className="text-red-500 text-xs mt-1">
                        {errors.start_time}
                      </div>
                    )}
                </div>
                <div className="flex-1">
                  <Label className="font-semibold">
                    End Time <span className="text-red-500">*</span>
                  </Label>
                  <Popover>
                    <PopoverTrigger asChild>
                      <Button
                        variant="outline"
                        className="w-full justify-between font-normal mt-1"
                        type="button"
                      >
                        <span className="flex items-center">
                          <svg
                            className="w-4 h-4 mr-2 text-gray-400"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                            viewBox="0 0 24 24"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
                            />
                          </svg>
                          {endDate
                            ? formatDateFns(endDate, "dd/MM/yyyy")
                            : "Pick date"}
                        </span>
                        <ChevronDownIcon className="ml-2 h-4 w-4" />
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent
                      className="w-auto overflow-hidden p-0"
                      align="start"
                    >
                      <Calendar
                        mode="single"
                        selected={endDate}
                        captionLayout="dropdown"
                        onSelect={(d) => setEndDate(d || undefined)}
                        initialFocus
                      />
                    </PopoverContent>
                  </Popover>
                  {(touched.end_time || formSubmitted) && errors.end_time && (
                    <div className="text-red-500 text-xs mt-1">
                      {errors.end_time}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
          <div className="flex flex-col sm:flex-row gap-2 mt-10 justify-end">
            <Button
              type="submit"
              disabled={loading || !isFormValid}
              className="px-8 py-2 text-base font-semibold flex items-center justify-center gap-2 bg-orange-500 hover:bg-orange-600 text-white shadow"
            >
              {loading && (
                <svg
                  className="animate-spin h-5 w-5 text-white"
                  xmlns="http://www.w3.org/2000/svg"
                  fill="none"
                  viewBox="0 0 24 24"
                >
                  <circle
                    className="opacity-25"
                    cx="12"
                    cy="12"
                    r="10"
                    stroke="currentColor"
                    strokeWidth="4"
                  ></circle>
                  <path
                    className="opacity-75"
                    fill="currentColor"
                    d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z"
                  ></path>
                </svg>
              )}
              {mode === "add" ? "Create" : "Update"}
            </Button>
            {onCancel && (
              <Button
                type="button"
                variant="outline"
                onClick={onCancel}
                className="px-8 py-2 text-base"
              >
                Cancel
              </Button>
            )}
          </div>
        </CardContent>
      </Card>
    </form>
  );
};

export default PromotionForm;
