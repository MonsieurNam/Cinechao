import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import MiniLoadingOverlay from "@/components/ui/MiniLoadingOverlay";
import React, { useState } from "react";
import * as FaIcons from "react-icons/fa";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import PromotionForm from "../components/PromotionForm";
import { createPromotion } from "../services/promotionService";
import type { CreatePromotionRequest } from "../types";

const AddPromotionPage: React.FC = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (values: CreatePromotionRequest) => {
    setLoading(true);
    try {
      await createPromotion(values);
      toast.success("Promotion created successfully!");
      navigate("/app/admin/promotion-management");
    } catch {
      toast.error("Failed to create promotion");
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => {
    navigate("/app/admin/promotion-management");
  };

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
                  <FaIcons.FaPlus className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h1 className="text-4xl font-bold bg-gradient-to-r from-slate-900 to-slate-600 dark:from-white dark:to-slate-300 bg-clip-text text-transparent">
                    Create New Promotion
                  </h1>
                  <p className="text-lg text-slate-600 dark:text-slate-400 mt-1">
                    Design and configure a new promotional campaign for your
                    movie theater
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
        <Card className="bg-white/80 dark:bg-slate-800/80 backdrop-blur-sm border-slate-200/50 dark:border-slate-700/50 shadow-2xl relative">
          {loading && <MiniLoadingOverlay show={true} />}
          <CardHeader className="bg-gradient-to-r from-orange-50 to-orange-100 dark:from-orange-900/20 dark:to-orange-800/20 rounded-t-lg border-b border-orange-200/50 dark:border-orange-700/50">
            <CardTitle className="flex items-center gap-3 text-xl">
              <FaIcons.FaCog className="w-5 h-5 text-orange-600 dark:text-orange-400" />
              Promotion Configuration
            </CardTitle>
            <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
              Fill in the details below to create your promotional campaign. All
              required fields are marked with an asterisk (*).
            </p>
          </CardHeader>
          <CardContent className="p-8">
            <PromotionForm
              mode="add"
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

export default AddPromotionPage;
