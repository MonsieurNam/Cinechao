// src/features/home/components/bannerData.ts

export interface BannerItem {
  id: number;
  title: string;
  duration: string;
  genre: string;
  rating: string;
  image: string; // sẽ là đường dẫn import ảnh trong src sau này
}

export const banners: BannerItem[] = [
  // Hiện chưa có data, để trống
];
