import { mockProducts } from "../mock/products";
import type { Product } from "../types/product";

// Delay giả lập gọi API thật
const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

export const getProducts = async (): Promise<Product[]> => {
  await delay(500); // giả lập loading
  return mockProducts;
};
