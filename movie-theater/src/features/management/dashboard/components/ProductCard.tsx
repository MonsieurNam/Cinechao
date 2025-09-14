import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  ChartConfig,
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart";
import type { ProductByType, ProductSummary } from "@/services/analytics";
import { Package } from "lucide-react";
import React from "react";
import { Label, Pie, PieChart } from "recharts";

interface ProductCardProps {
  data: ProductSummary | null;
  productByType: ProductByType[] | { data: ProductByType[] };
}

const ProductCard: React.FC<ProductCardProps> = ({ data, productByType }) => {
  const COLORS = ["#0088FE", "#00C49F", "#FFBB28", "#FF8042", "#8884D8"];

  // Handle the case where productByType is an object with data property
  let safeProductByType: ProductByType[] = [];

  if (Array.isArray(productByType)) {
    safeProductByType = productByType;
  } else if (
    productByType &&
    typeof productByType === "object" &&
    "data" in productByType
  ) {
    const productByTypeObj = productByType as { data: ProductByType[] };
    safeProductByType = Array.isArray(productByTypeObj.data)
      ? productByTypeObj.data
      : [];
  }

  console.log("safeProductByType:", safeProductByType);

  // Fallback data if API returns empty
  const fallbackData = [
    { type: "Popcorn", total_sold: 0, total_revenue: 0, currency: "USD" },
    { type: "Drink", total_sold: 0, total_revenue: 0, currency: "USD" },
    { type: "Combo", total_sold: 0, total_revenue: 0, currency: "USD" },
  ];

  const finalProductByType =
    safeProductByType.length > 0 ? safeProductByType : fallbackData;

  const productDataForChart = finalProductByType.map((item, index) => ({
    name: item.type,
    value: item.total_sold,
    revenue: item.total_revenue,
    currency: item.currency,
    fill: COLORS[index % COLORS.length],
  }));

  const totalRevenue = data?.total_revenue || 0;

  // Chart configuration for shadcn/ui
  const chartConfig = {
    value: {
      label: "Products",
    },
    ...finalProductByType.reduce((acc, item, index) => {
      acc[item.type.toLowerCase()] = {
        label: item.type,
        color: COLORS[index % COLORS.length],
      };
      return acc;
    }, {} as Record<string, { label: string; color: string }>),
  } satisfies ChartConfig;

  return (
    <Card className="bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-lg overflow-hidden border dark:border-slate-700">
      <CardHeader className="pb-3">
        <CardTitle className="text-slate-900 dark:text-white flex items-center justify-between text-xl font-bold">
          <span className="font-bold text-2xl">Product</span>
          <Package className="h-8 w-8 text-slate-600 dark:text-slate-400" />
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="flex items-center space-x-4">
          {/* Left Section - Product List */}
          <div className="flex-1 space-y-4">
            {productDataForChart.map((item, index) => (
              <div key={index} className="flex items-center gap-3">
                <div
                  className="w-4 h-4 rounded-full"
                  style={{ backgroundColor: item.fill }}
                />
                <span className="text-base font-medium text-slate-700 dark:text-slate-300">
                  {item.name}
                </span>
              </div>
            ))}
          </div>

          {/* Right Section - Donut Chart */}
          <div className="flex-1 h-40">
            <ChartContainer
              config={chartConfig}
              className="aspect-square max-h-[160px]"
            >
              <PieChart>
                <ChartTooltip
                  cursor={false}
                  content={<ChartTooltipContent hideLabel />}
                />
                <Pie
                  data={productDataForChart}
                  dataKey="value"
                  nameKey="name"
                  innerRadius={40}
                  outerRadius={70}
                  strokeWidth={2}
                >
                  <Label
                    content={({ viewBox }) => {
                      if (viewBox && "cx" in viewBox && "cy" in viewBox) {
                        return (
                          <text
                            x={viewBox.cx}
                            y={viewBox.cy}
                            textAnchor="middle"
                            dominantBaseline="middle"
                          >
                            <tspan
                              x={viewBox.cx}
                              y={viewBox.cy}
                              className="fill-foreground text-xl font-bold"
                            >
                              ${totalRevenue.toLocaleString()}
                            </tspan>
                          </text>
                        );
                      }
                    }}
                  />
                </Pie>
              </PieChart>
            </ChartContainer>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default ProductCard;
