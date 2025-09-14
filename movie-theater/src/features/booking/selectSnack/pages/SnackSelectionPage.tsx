/* eslint-disable react-hooks/exhaustive-deps */
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import apiClient from "@/services/api";
import { AnimatePresence, motion } from "framer-motion";
import {
  AlertCircle,
  ArrowLeft,
  Coffee,
  IceCream,
  Loader2,
  Minus,
  Pizza,
  Plus,
  Popcorn,
} from "lucide-react";
import React, { useEffect, useMemo, useState } from "react";

interface FoodDrink {
  food_drink_id: number;
  food_drink_name: string;
  quantity: number;
  price: number;
  type: string;
  status: number;
  food_drink_url: string;
}

interface SnackSelectionPageProps {
  onPrev: () => void;
  selectedSnacks: Record<number, number>;
  setSelectedSnacks: React.Dispatch<
    React.SetStateAction<Record<number, number>>
  >;
  setSnackList: (list: FoodDrink[]) => void;
}

const groupByType = (items: FoodDrink[]) => {
  return items.reduce((acc: Record<string, FoodDrink[]>, item) => {
    if (!acc[item.type]) acc[item.type] = [];
    acc[item.type].push(item);
    return acc;
  }, {});
};

// Function to get icon for each food type
const getTypeIcon = (type: string) => {
  switch (type.toLowerCase()) {
    case "drink":
    case "beverage":
      return <Coffee className="w-4 h-4" />;
    case "food":
    case "meal":
      return <Pizza className="w-4 h-4" />;
    case "dessert":
    case "sweet":
      return <IceCream className="w-4 h-4" />;
    default:
      return <Popcorn className="w-4 h-4" />;
  }
};

// Function to get color for each food type
const getTypeColor = (type: string) => {
  switch (type.toLowerCase()) {
    case "drink":
    case "beverage":
      return "from-blue-500 to-cyan-500";
    case "food":
    case "meal":
      return "from-orange-500 to-red-500";
    case "dessert":
    case "sweet":
      return "from-pink-500 to-purple-500";
    default:
      return "from-yellow-500 to-orange-500";
  }
};

const SnackSelectionPage: React.FC<SnackSelectionPageProps> = ({
  onPrev,
  selectedSnacks,
  setSelectedSnacks,
  setSnackList,
}) => {
  const [foodDrinks, setFoodDrinks] = useState<FoodDrink[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<string>("");

  useEffect(() => {
    const fetchFoodDrinks = async () => {
      setLoading(true);
      setError(null);
      try {
        const res = await apiClient.get("/booking/food-drinks");
        const data = res.data;
        if (data.success) {
          setFoodDrinks(data.data);
          setSnackList(data.data);
          // Set active tab to first type if available
          const types = [
            ...new Set(data.data.map((item: FoodDrink) => item.type)),
          ] as string[];
          if (types.length > 0) {
            setActiveTab(types[0]);
          }
        } else {
          setError("Không thể tải danh sách bắp nước");
        }
      } catch (error) {
        console.error("Error fetching food drinks:", error);
        setError("Lỗi khi tải dữ liệu bắp nước");
      } finally {
        setLoading(false);
      }
    };
    fetchFoodDrinks();
  }, []);

  // Memoize grouped snacks by type
  const grouped = useMemo(() => groupByType(foodDrinks), [foodDrinks]);
  const foodTypes = useMemo(() => Object.keys(grouped), [grouped]);

  if (loading) {
    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl p-8 border border-gray-100 dark:border-gray-700"
      >
        <div className="flex flex-col items-center justify-center py-20">
          <Loader2 className="w-12 h-12 text-blue-500 animate-spin mb-4" />
          <p className="text-lg text-gray-600 dark:text-gray-400">
            Đang tải danh sách snack...
          </p>
        </div>
      </motion.div>
    );
  }

  if (error) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl p-8 border border-gray-100 dark:border-gray-700"
      >
        <div className="flex flex-col items-center justify-center py-20">
          <AlertCircle className="w-16 h-16 text-red-500 mb-4" />
          <h3 className="text-xl font-semibold text-red-600 dark:text-red-400 mb-2">
            Lỗi
          </h3>
          <p className="text-gray-600 dark:text-gray-400 text-center">
            {error}
          </p>
        </div>
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl p-6 md:p-8 border border-gray-100 dark:border-gray-700"
    >
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ delay: 0.2 }}
        className="flex items-center justify-between mb-8"
      >
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 bg-orange-100 dark:bg-orange-900/30 rounded-xl flex items-center justify-center">
            <Popcorn className="w-6 h-6 text-orange-500" />
          </div>
          <div>
            <h2 className="text-2xl md:text-3xl font-bold text-gray-900 dark:text-white">
              Snack Selection
            </h2>
            <p className="text-gray-600 dark:text-gray-400">
              Choose your favorite snacks and drinks
            </p>
          </div>
        </div>
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={onPrev}
          className="flex items-center gap-2 px-4 py-2 text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white transition-colors"
          type="button"
        >
          <ArrowLeft className="w-5 h-5" />
          <span className="hidden sm:inline">Back</span>
        </motion.button>
      </motion.div>

      {/* Enhanced Tabs */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        className="mb-8"
      >
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          {/* Custom TabsList with better styling */}
          <div className="relative mb-8">
            <TabsList className="grid w-full grid-cols-3 bg-gradient-to-r from-gray-50 to-gray-100 dark:from-gray-800 dark:to-gray-700 p-2 rounded-2xl shadow-lg border border-gray-200 dark:border-gray-600">
              {foodTypes.map((type, index) => (
                <TabsTrigger
                  key={type}
                  value={type}
                  className="relative group data-[state=active]:bg-white dark:data-[state=active]:bg-gray-800 data-[state=active]:shadow-lg rounded-xl transition-all duration-300 data-[state=active]:scale-105"
                >
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.4 + index * 0.1 }}
                    className="flex flex-col items-center gap-2 py-3 px-4"
                  >
                    {/* Icon with gradient background */}
                    <div
                      className={`w-10 h-10 rounded-full bg-gradient-to-r ${getTypeColor(
                        type
                      )} flex items-center justify-center shadow-md group-hover:scale-110 transition-transform duration-200`}
                    >
                      <div className="text-white">{getTypeIcon(type)}</div>
                    </div>

                    {/* Tab label */}
                    <span className="font-semibold text-sm text-gray-700 dark:text-gray-300 group-data-[state=active]:text-gray-900 dark:group-data-[state=active]:text-white transition-colors">
                      {type}
                    </span>
                  </motion.div>
                </TabsTrigger>
              ))}
            </TabsList>

            {/* Decorative elements */}
            <div className="absolute -top-2 -left-2 w-4 h-4 bg-gradient-to-r from-orange-400 to-pink-400 rounded-full opacity-60"></div>
            <div className="absolute -bottom-2 -right-2 w-6 h-6 bg-gradient-to-r from-blue-400 to-purple-400 rounded-full opacity-40"></div>
          </div>

          {/* Tab Content with enhanced animations */}
          {foodTypes.map((type) => (
            <TabsContent key={type} value={type} className="mt-24">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.5 }}
              >
                {/* Items Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                  {grouped[type].map((item, itemIndex) => {
                    const currentQuantity =
                      selectedSnacks[item.food_drink_id] || 0;
                    const isMaxQuantity = currentQuantity >= 8;

                    return (
                      <motion.div
                        key={item.food_drink_id}
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ delay: 0.7 + itemIndex * 0.05 }}
                        whileHover={{ y: -5, scale: 1.02 }}
                        className="group relative bg-white dark:bg-gray-700 rounded-2xl border-2 border-gray-100 dark:border-gray-600 p-4 shadow-lg hover:shadow-xl transition-all duration-300 overflow-hidden"
                      >
                        {/* Stock indicator */}
                        {item.quantity <= 5 && (
                          <div className="absolute top-2 right-2 z-10">
                            <span className="px-2 py-1 bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400 text-xs font-semibold rounded-full">
                              Low Stock
                            </span>
                          </div>
                        )}

                        {/* Max quantity indicator */}
                        {isMaxQuantity && (
                          <div className="absolute top-2 left-2 z-10">
                            <span className="px-2 py-1 bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 text-xs font-semibold rounded-full">
                              Max: 8
                            </span>
                          </div>
                        )}

                        {/* Image */}
                        <div className="relative mb-4">
                          <img
                            src={item.food_drink_url}
                            alt={item.food_drink_name}
                            className="w-full h-32 md:h-40 object-cover rounded-xl group-hover:scale-105 transition-transform duration-300"
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent rounded-xl"></div>
                        </div>

                        {/* Content */}
                        <div className="space-y-3">
                          <h4 className="font-bold text-gray-900 dark:text-white text-center line-clamp-2">
                            {item.food_drink_name}
                          </h4>

                          <div className="text-center">
                            <span className="text-2xl font-bold bg-gradient-to-r from-orange-500 to-red-500 bg-clip-text text-transparent">
                              ${item.price.toFixed(2)}
                            </span>
                          </div>

                          <div className="text-center text-sm text-gray-500 dark:text-gray-400">
                            Còn lại:{" "}
                            <span className="font-semibold">
                              {item.quantity}
                            </span>
                          </div>

                          {/* Quantity Controls */}
                          <div className="flex items-center justify-center gap-3">
                            <motion.button
                              whileHover={{ scale: 1.1 }}
                              whileTap={{ scale: 0.9 }}
                              onClick={() => {
                                setSelectedSnacks((prev) => {
                                  const currentQty =
                                    prev[item.food_drink_id] || 0;
                                  const newQty = Math.max(currentQty - 1, 0);

                                  const newState = { ...prev };
                                  if (newQty === 0) {
                                    delete newState[item.food_drink_id];
                                  } else {
                                    newState[item.food_drink_id] = newQty;
                                  }
                                  return newState;
                                });
                              }}
                              disabled={currentQuantity === 0}
                              className="w-10 h-10 bg-gray-100 dark:bg-gray-600 hover:bg-gray-200 dark:hover:bg-gray-500 disabled:opacity-50 disabled:cursor-not-allowed rounded-full flex items-center justify-center transition-colors"
                              type="button"
                            >
                              <Minus className="w-4 h-4 text-gray-600 dark:text-gray-300" />
                            </motion.button>

                            <motion.span
                              key={currentQuantity}
                              initial={{ scale: 1.2 }}
                              animate={{ scale: 1 }}
                              className="min-w-[40px] text-center text-lg font-bold text-gray-900 dark:text-white"
                            >
                              {currentQuantity}
                            </motion.span>

                            <motion.button
                              whileHover={{ scale: 1.1 }}
                              whileTap={{ scale: 0.9 }}
                              onClick={() => {
                                setSelectedSnacks((prev) => {
                                  const currentQty =
                                    prev[item.food_drink_id] || 0;
                                  // Giới hạn tối đa 8
                                  const newQty = Math.min(
                                    currentQty + 1,
                                    Math.min(8, item.quantity)
                                  );

                                  const newState = { ...prev };
                                  if (newQty === 0) {
                                    delete newState[item.food_drink_id];
                                  } else {
                                    newState[item.food_drink_id] = newQty;
                                  }
                                  return newState;
                                });
                              }}
                              disabled={
                                isMaxQuantity ||
                                currentQuantity >= item.quantity
                              }
                              className="w-10 h-10 bg-orange-100 dark:bg-orange-900/30 hover:bg-orange-200 dark:hover:bg-orange-900/50 disabled:opacity-50 disabled:cursor-not-allowed rounded-full flex items-center justify-center transition-colors"
                              type="button"
                            >
                              <Plus
                                data-testid="plus-icon"
                                className="w-4 h-4 text-orange-600 dark:text-orange-400"
                              />
                            </motion.button>
                          </div>

                          {/* Selected indicator */}
                          <AnimatePresence>
                            {currentQuantity > 0 && (
                              <motion.div
                                initial={{ opacity: 0, scale: 0.8 }}
                                animate={{ opacity: 1, scale: 1 }}
                                exit={{ opacity: 0, scale: 0.8 }}
                                className="absolute top-2 left-2 w-6 h-6 bg-green-500 rounded-full flex items-center justify-center"
                              >
                                <span className="text-white text-xs font-bold">
                                  {currentQuantity}
                                </span>
                              </motion.div>
                            )}
                          </AnimatePresence>
                        </div>
                      </motion.div>
                    );
                  })}
                </div>
              </motion.div>
            </TabsContent>
          ))}
        </Tabs>
      </motion.div>

      {/* Back button for mobile */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.6 }}
        className="mt-8 flex justify-center sm:hidden"
      >
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={onPrev}
          className="flex items-center gap-2 px-6 py-3 bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 text-gray-700 dark:text-gray-300 rounded-xl font-semibold transition-colors"
          type="button"
        >
          <ArrowLeft className="w-5 h-5" />
          Back to Seats
        </motion.button>
      </motion.div>
    </motion.div>
  );
};

export default React.memo(SnackSelectionPage);
