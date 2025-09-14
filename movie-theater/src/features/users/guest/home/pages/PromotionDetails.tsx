import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  CalendarIcon,
  TagIcon,
  TicketIcon,
  ClockIcon,
  UserGroupIcon,
  ArrowLeftIcon,
  ShareIcon,
  BookmarkIcon,
  ExclamationTriangleIcon,
} from "@heroicons/react/24/outline";
import {
  BookmarkIcon as BookmarkSolidIcon,
} from "@heroicons/react/24/solid";
import { toast } from "react-toastify";
import { promotionApi, promotionUtils, type Promotion } from '../../../../../services/promotion/promotionApi';

interface PromotionDetailsProps {}

const PromotionDetails: React.FC<PromotionDetailsProps> = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [promotion, setPromotion] = useState<Promotion | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isSaved, setIsSaved] = useState(false);
  const [showShareMenu, setShowShareMenu] = useState(false);

  useEffect(() => {
    const fetchPromotion = async () => {
      try {
        setLoading(true);
        
        if (!id) {
          setError('Invalid promotion ID');
          return;
        }

        const foundPromotion = await promotionApi.getPromotionById(id);
        if (foundPromotion) {
          setPromotion(foundPromotion);
          // Check if promotion is saved (from localStorage)
          const savedPromotions = JSON.parse(localStorage.getItem('savedPromotions') || '[]');
          setIsSaved(savedPromotions.includes(id));
        } else {
          setError('Promotion not found');
        }
      } catch (err: any) {
        setError(err.message || 'Failed to load promotion details');
      } finally {
        setLoading(false);
      }
    };

    fetchPromotion();
  }, [id]);

  // Scroll to top when component mounts or ID changes
  useEffect(() => {
    window.scrollTo({
      top: 0,
      left: 0,
      behavior: 'smooth'
    });
  }, [id]);

  const handleBack = () => {
    navigate(-1);
  };

  const handleSave = () => {
    const savedPromotions = JSON.parse(localStorage.getItem('savedPromotions') || '[]');
    if (isSaved) {
      // Remove from saved
      const updatedSaved = savedPromotions.filter((savedId: string) => savedId !== id);
      localStorage.setItem('savedPromotions', JSON.stringify(updatedSaved));
    } else {
      // Add to saved
      savedPromotions.push(id);
      localStorage.setItem('savedPromotions', JSON.stringify(savedPromotions));
    }
    setIsSaved(!isSaved);
  };

  const handleShare = () => {
    setShowShareMenu(!showShareMenu);
  };

  const copyToClipboard = () => {
    if (promotion) {
      navigator.clipboard.writeText(`Check out this promotion: ${promotion.title} - ${window.location.href}`);
      setShowShareMenu(false);
    }
  };

  const handleUseDiscount = async () => {
    if (!promotion || isExpired()) return;
    
    console.log("🎯 handleUseDiscount called, promotion code:", promotion.promotion_code);
    
    try {
      // Copy promotion code to clipboard
      await navigator.clipboard.writeText(promotion.promotion_code);
      
      console.log("✅ Clipboard copy successful");
      
      // Show success toast
      toast.success("Discount code copied successfully!", { 
        autoClose: 1200,
        position: "top-right"
      });
      
      console.log("✅ Toast success called");
      
      // Navigate after toast
      setTimeout(() => {
        navigate('/show-times');
      }, 1500);
    } catch (error) {
      console.error("❌ Failed to copy to clipboard:", error);
      
      // Fallback: Show toast with the code for manual copy
      toast.info(`Promotion code: ${promotion.promotion_code}`, { 
        autoClose: 3000,
        position: "top-right"
      });
      
      console.log("⚠️ Toast info fallback called");
      
      // Navigate after toast
      setTimeout(() => {
        navigate('/show-times');
      }, 1500);
    }
  };

  // Helper functions adapted for API data
  const formatDate = (dateString: string) => {
    return promotionUtils.formatDate(dateString);
  };

  const getDiscountDisplay = () => {
    if (!promotion) return '';
    return `${promotion.discount_level}% OFF`;
  };

  const isExpired = () => {
    if (!promotion) return false;
    return !promotionUtils.isPromotionActive(promotion);
  };

  const isActive = () => {
    if (!promotion) return false;
    return promotionUtils.isPromotionActive(promotion);
  };

  const getPromotionStatus = () => {
    if (!promotion) return { status: 'expired' as const, message: 'Unknown' };
    return promotionUtils.getPromotionStatus(promotion);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50 dark:from-gray-900 dark:to-blue-900/20 flex items-center justify-center">
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          className="text-center"
        >
          <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-orange-500 mx-auto mb-4"></div>
          <p className="text-gray-600 dark:text-gray-300 text-lg">Loading promotion details...</p>
        </motion.div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50 dark:from-gray-900 dark:to-blue-900/20 flex items-center justify-center">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center p-8"
        >
          <div className="text-red-500 text-6xl mb-4">⚠️</div>
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">Error</h2>
          <p className="text-gray-600 dark:text-gray-300 mb-6">{error}</p>
          <button
            onClick={handleBack}
            className="bg-orange-500 hover:bg-orange-600 text-white px-6 py-3 rounded-lg font-semibold transition-colors"
          >
            Go Back
          </button>
        </motion.div>
      </div>
    );
  }

  if (!promotion) {
    return null;
  }

  const status = getPromotionStatus();

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50 dark:from-gray-900 dark:to-blue-900/20">
      <div className="max-w-6xl mx-auto px-4 py-8">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center justify-between mb-8"
        >
          <button
            onClick={handleBack}
            className="flex items-center text-gray-600 dark:text-gray-300 hover:text-orange-500 transition-colors"
          >
            <ArrowLeftIcon className="w-5 h-5 mr-2" />
            Back to Home
          </button>
          
          <div className="flex items-center space-x-4">
            <div className="relative">
              <button
                onClick={handleShare}
                className="p-2 text-gray-600 dark:text-gray-300 hover:text-orange-500 transition-colors"
              >
                <ShareIcon className="w-6 h-6" />
              </button>
              
              <AnimatePresence>
                {showShareMenu && (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.8 }}
                    className="absolute right-0 mt-2 bg-white dark:bg-gray-800 rounded-lg shadow-lg p-3 z-10"
                  >
                    <button
                      onClick={copyToClipboard}
                      className="block w-full text-left px-3 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded"
                    >
                      Copy Link
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
            
            <button
              onClick={handleSave}
              className="p-2 text-gray-600 dark:text-gray-300 hover:text-orange-500 transition-colors"
            >
              {isSaved ? (
                <BookmarkSolidIcon className="w-6 h-6 text-orange-500" />
              ) : (
                <BookmarkIcon className="w-6 h-6" />
              )}
            </button>
          </div>
        </motion.div>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-8">
            {/* Hero Section */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl overflow-hidden"
            >
              {/* Status Badge */}
              <div className={`px-4 py-2 text-center text-white font-bold text-sm ${
                status.status === 'active' 
                  ? 'bg-green-500' 
                  : status.status === 'upcoming'
                    ? 'bg-blue-500'
                    : 'bg-yellow-500'
              }`}>
                {isExpired() ? 'EXPIRED' : isActive() ? 'ACTIVE NOW' : 'COMING SOON'}
              </div>

              <div className="relative">
                {/* Default gradient background since API doesn't have image */}
                <div className="w-full h-64 bg-gradient-to-r from-orange-400 via-red-500 to-pink-500 flex items-center justify-center">
                  <div className="text-white text-8xl font-bold opacity-30">
                    {promotion.discount_level}%
                  </div>
                </div>
                <div className="absolute top-4 right-4 bg-gradient-to-r from-green-500 to-emerald-500 text-white px-4 py-2 rounded-full font-bold text-lg shadow-lg">
                  {getDiscountDisplay()}
                </div>
              </div>

              <div className="p-8">
                <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-4">
                  {promotion.title}
                </h1>
                <p className="text-gray-600 dark:text-gray-300 text-lg leading-relaxed mb-6">
                  {promotion.detail}
                </p>

                {/* Quick Info */}
                <div className="grid md:grid-cols-2 gap-4">
                  <div className="flex items-center text-gray-600 dark:text-gray-300">
                    <TagIcon className="w-5 h-5 mr-3 text-orange-500" />
                    <span>Code: <strong>{promotion.promotion_code}</strong></span>
                  </div>
                  <div className="flex items-center text-gray-600 dark:text-gray-300">
                    <TicketIcon className="w-5 h-5 mr-3 text-orange-500" />
                    <span>All Movies</span>
                  </div>
                  <div className="flex items-center text-gray-600 dark:text-gray-300">
                    <CalendarIcon className="w-5 h-5 mr-3 text-orange-500" />
                    <span>{formatDate(promotion.start_time)} - {formatDate(promotion.end_time)}</span>
                  </div>
                  <div className="flex items-center text-gray-600 dark:text-gray-300">
                    <ClockIcon className="w-5 h-5 mr-3 text-orange-500" />
                    <span>All Showtimes</span>
                  </div>
                </div>
              </div>
            </motion.div>

            {/* Requirements Section */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl p-8"
            >
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-6 flex items-center">
                <UserGroupIcon className="w-6 h-6 mr-3 text-orange-500" />
                Requirements
              </h2>
              <ul className="space-y-3">
                <li className="flex items-start">
                  <div className="w-2 h-2 bg-orange-500 rounded-full mt-2 mr-3 flex-shrink-0"></div>
                  <span className="text-gray-600 dark:text-gray-300">Valid promotion code required</span>
                </li>
                <li className="flex items-start">
                  <div className="w-2 h-2 bg-orange-500 rounded-full mt-2 mr-3 flex-shrink-0"></div>
                  <span className="text-gray-600 dark:text-gray-300">One-time use per transaction</span>
                </li>
                <li className="flex items-start">
                  <div className="w-2 h-2 bg-orange-500 rounded-full mt-2 mr-3 flex-shrink-0"></div>
                  <span className="text-gray-600 dark:text-gray-300">Subject to availability</span>
                </li>
              </ul>
            </motion.div>

            {/* Terms & Conditions */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl p-8"
            >
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-6 flex items-center">
                <ExclamationTriangleIcon className="w-6 h-6 mr-3 text-orange-500" />
                Terms & Conditions
              </h2>
              <ul className="space-y-3">
                <li className="flex items-start">
                  <div className="w-2 h-2 bg-gray-400 rounded-full mt-2 mr-3 flex-shrink-0"></div>
                  <span className="text-gray-600 dark:text-gray-300 text-sm">Cannot be combined with other offers</span>
                </li>
                <li className="flex items-start">
                  <div className="w-2 h-2 bg-gray-400 rounded-full mt-2 mr-3 flex-shrink-0"></div>
                  <span className="text-gray-600 dark:text-gray-300 text-sm">Valid for the specified period only</span>
                </li>
                <li className="flex items-start">
                  <div className="w-2 h-2 bg-gray-400 rounded-full mt-2 mr-3 flex-shrink-0"></div>
                  <span className="text-gray-600 dark:text-gray-300 text-sm">Management reserves the right to modify terms</span>
                </li>
                <li className="flex items-start">
                  <div className="w-2 h-2 bg-gray-400 rounded-full mt-2 mr-3 flex-shrink-0"></div>
                  <span className="text-gray-600 dark:text-gray-300 text-sm">Applicable to online and in-store purchases</span>
                </li>
              </ul>
            </motion.div>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Promotion Status */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl p-6"
            >
              <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-4 flex items-center">
                <CalendarIcon className="w-5 h-5 mr-2 text-orange-500" />
                Discount Status
              </h3>
              
              <div className="space-y-4">
                {/* Ẩn phần Usage/Progress bar */}
                
                <div className="border-t border-gray-200 dark:border-gray-700 pt-4">
                  <div className="text-sm text-gray-600 dark:text-gray-300 mb-2">Valid Period</div>
                  <div className="text-gray-900 dark:text-white font-semibold text-sm">
                    {formatDate(promotion.start_time)} - {formatDate(promotion.end_time)}
                  </div>
                </div>

                <div className="border-t border-gray-200 dark:border-gray-700 pt-4">
                  <div className="text-sm text-gray-600 dark:text-gray-300 mb-2">Usage Limit</div>
                  <div className="text-gray-900 dark:text-white font-semibold">
                    Unlimited uses per user
                  </div>
                </div>
              </div>
            </motion.div>

            {/* Action Button */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.1 }}
              className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl p-6"
            >
              <button
                disabled={isExpired()}
                onClick={handleUseDiscount}
                className={`w-full py-4 px-6 rounded-xl font-bold text-lg transition-all ${
                  isExpired()
                    ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                    : 'bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-600 hover:to-red-600 text-white shadow-lg hover:shadow-xl transform hover:scale-105'
                }`}
              >
                {isExpired() ? 'Discount Expired' : 'Use This Discount'}
              </button>
              
              {isActive() && (
                <p className="text-center text-sm text-gray-600 dark:text-gray-300 mt-3">
                  Copy the code: <strong>{promotion.promotion_code}</strong>
                </p>
              )}
            </motion.div>

            {/* Additional Info */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.2 }}
              className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl p-6"
            >
              <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-4">
                Additional Information
              </h3>
              
              <div className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-gray-600 dark:text-gray-300">Category</span>
                  <span className="font-semibold text-gray-900 dark:text-white capitalize">
                    General Discount
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600 dark:text-gray-300">Min Purchase</span>
                  <span className="font-semibold text-gray-900 dark:text-white">
                    1 ticket
                  </span>
                </div>
                {/* Ẩn phần Remaining vouchers */}
              </div>
            </motion.div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PromotionDetails;
