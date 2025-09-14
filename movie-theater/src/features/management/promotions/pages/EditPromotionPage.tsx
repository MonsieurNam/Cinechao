import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import React, { useEffect, useState } from "react";
import * as FaIcons from "react-icons/fa";
import { useNavigate, useParams } from "react-router-dom";
import { toast } from "react-toastify";
import PromotionForm from "../components/PromotionForm";
import {
  getPromotionById,
  updatePromotion,
} from "../services/promotionService";
import type { CreatePromotionRequest, Promotion } from "../types";

const EditPromotionPage: React.FC = () => {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const [loading, setLoading] = useState(false);
  const [fetchLoading, setFetchLoading] = useState(true);
  const [promotion, setPromotion] = useState<Promotion | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchPromotion = async () => {
      if (!id) {
        setError("Invalid promotion ID");
        setFetchLoading(false);
        return;
      }
      try {
        const data = await getPromotionById(id);
        setPromotion(data);
      } catch {
        setError("Failed to load promotion data");
      } finally {
        setFetchLoading(false);
      }
    };
    fetchPromotion();
  }, [id]);

  const handleSubmit = async (values: CreatePromotionRequest) => {
    if (!id) return;
    setLoading(true);
    try {
      await updatePromotion(id, values);
      toast.success("Promotion updated successfully!");
      navigate("/app/admin/promotion-management");
    } catch {
      toast.error("Failed to update promotion");
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => {
    navigate("/app/admin/promotion-management");
  };

  if (fetchLoading) {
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
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-800">
      <div className="container mx-auto px-4 py-8 max-w-7xl">
        <div className="mb-8">
          <div className="flex items-center gap-2 mb-6">
            <Button
              variant="ghost"
              size="sm"
              onClick={handleCancel}
              className="text-slate-600 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200 hover:bg-white/50 dark:hover:bg-slate-800/50 transition-all duration-200"
            >
              <FaIcons.FaArrowLeft className="w-4 h-4 mr-2" />
              Back to Promotions
            </Button>
          </div>
          <div className="flex items-center justify-between">
            <div className="space-y-2">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-gradient-to-br from-orange-500 to-orange-600 rounded-xl flex items-center justify-center shadow-lg">
                  <FaIcons.FaEdit className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h1 className="text-4xl font-bold bg-gradient-to-r from-slate-900 to-slate-600 dark:from-white dark:to-slate-300 bg-clip-text text-transparent">
                    Edit Promotion
                  </h1>
                  <p className="text-lg text-slate-600 dark:text-slate-400 mt-1">
                    Update the details for this promotion.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
        <Card className="bg-white/80 dark:bg-slate-800/80 backdrop-blur-sm border-slate-200/50 dark:border-slate-700/50 shadow-2xl">
          <CardHeader className="bg-gradient-to-r from-orange-50 to-orange-100 dark:from-orange-900/20 dark:to-orange-800/20 rounded-t-lg border-b border-orange-200/50 dark:border-orange-700/50">
            <CardTitle className="flex items-center gap-3 text-xl">
              <FaIcons.FaCog className="w-5 h-5 text-orange-600 dark:text-orange-400" />
              Promotion Configuration
            </CardTitle>
            <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
              Update the promotion details below. All changes will be applied
              immediately after saving.
            </p>
          </CardHeader>
          <CardContent className="p-8">
            <PromotionForm
              mode="edit"
              initialData={promotion}
              onSubmit={handleSubmit}
              loading={loading}
              onCancel={handleCancel}
            />
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default EditPromotionPage;
