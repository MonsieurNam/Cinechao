import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import React, { useEffect, useState } from "react";
import * as FaIcons from "react-icons/fa";
import { useNavigate, useParams } from "react-router-dom";
import { getPromotionById } from "../services/promotionService";
import type { Promotion } from "../types";

const ViewPromotionPage: React.FC = () => {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const [loading, setLoading] = useState(true);
  const [promotion, setPromotion] = useState<Promotion | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchPromotion = async () => {
      if (!id) {
        setError("Invalid promotion ID");
        setLoading(false);
        return;
      }
      try {
        const data = await getPromotionById(id);
        setPromotion(data);
      } catch {
        setError("Error loading promotion data");
      } finally {
        setLoading(false);
      }
    };
    fetchPromotion();
  }, [id]);

  const handleBack = () => {
    navigate("/app/admin/promotion-management");
  };
  const handleEdit = () => {
    if (promotion) {
      navigate(
        `/app/admin/promotion-management/edit/${promotion.promotion_id}`
      );
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <FaIcons.FaSpinner className="w-8 h-8 text-orange-600 animate-spin mx-auto mb-4" />
      </div>
    );
  }
  if (error || !promotion) {
    return (
      <div className="flex items-center justify-center h-64 text-red-500">
        {error || "Promotion not found"}
      </div>
    );
  }

  return (
    <div className="w-full flex flex-col items-center px-2 sm:px-0 animate-fade-in">
      {/* Tiêu đề promotion */}
      <div className="w-full max-w-4xl mx-auto mt-4 mb-6">
        <h1 className="text-3xl sm:text-4xl font-extrabold text-center text-orange-600 tracking-tight mb-2 animate-slide-down">
          {promotion.title}
        </h1>
        <div className="flex justify-center gap-2 mb-2">
          <Button
            variant="ghost"
            size="sm"
            onClick={handleBack}
            className="transition hover:bg-orange-50 group"
          >
            <span className="flex items-center gap-1">
              <FaIcons.FaArrowLeft className="w-4 h-4 mr-1 group-hover:-translate-x-1 transition-transform" />
              Back to List
            </span>
          </Button>
          <Button
            onClick={handleEdit}
            className="bg-orange-600 hover:bg-orange-700 text-white font-semibold shadow transition flex items-center gap-2 animate-bounce-in"
          >
            <FaIcons.FaEdit className="w-4 h-4 mr-1 animate-spin-slow" />
            Edit Promotion
          </Button>
        </div>
      </div>
      {/* Card chi tiết promotion */}
      <div className="w-full flex justify-center">
        <Card className="w-full max-w-4xl rounded-3xl shadow-2xl border-0 bg-white/90 animate-fade-in-up">
          <CardHeader className="pb-2">
            <CardTitle className="text-lg font-bold text-gray-800">
              Promotion Details
            </CardTitle>
          </CardHeader>
          <CardContent className="py-6 px-4 sm:px-8">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-start">
              {/* Thông tin bên trái */}
              <div className="space-y-4 text-base">
                <div className="flex items-center gap-2">
                  <FaIcons.FaBarcode className="text-orange-400 w-5 h-5" />
                  <span>
                    <strong>Promotion Code:</strong> {promotion.promotion_code}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <FaIcons.FaTag className="text-orange-400 w-5 h-5" />
                  <span>
                    <strong>Title:</strong> {promotion.title}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <FaIcons.FaPercent className="text-orange-400 w-5 h-5" />
                  <span>
                    <strong>Discount Level:</strong> {promotion.discount_level}%
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <FaIcons.FaInfoCircle className="text-orange-400 w-5 h-5" />
                  <span>
                    <strong>Detail:</strong> {promotion.detail}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <FaIcons.FaRegClock className="text-orange-400 w-5 h-5" />
                  <span>
                    <strong>Start Time:</strong> {promotion.start_time}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <FaIcons.FaRegClock className="text-orange-400 w-5 h-5" />
                  <span>
                    <strong>End Time:</strong> {promotion.end_time}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <FaIcons.FaBoxOpen className="text-orange-400 w-5 h-5" />
                  <span>
                    <strong>Quantity:</strong> {promotion.quantity}
                  </span>
                </div>
              </div>
              {/* Ảnh bên phải */}
              <div className="flex flex-col items-center justify-center">
                {promotion.image && (
                  <div className="w-full flex flex-col items-center">
                    <span className="font-semibold mb-2 text-gray-700 flex items-center gap-2">
                      <FaIcons.FaImage className="text-orange-400 w-5 h-5" />{" "}
                      Image
                    </span>
                    <img
                      src={promotion.image}
                      alt="Promotion"
                      className="w-72 h-48 object-cover rounded-2xl border shadow-lg transition-transform duration-300 hover:scale-105 hover:shadow-2xl animate-zoom-in"
                    />
                  </div>
                )}
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default ViewPromotionPage;
