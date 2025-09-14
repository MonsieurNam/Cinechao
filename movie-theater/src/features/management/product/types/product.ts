export interface Product {
  foodDrinkId: number;
  foodDrinkName: string;
  food_drink_url?: string;
  quantity: number;
  price: number;
  type: string; // e.g. 'drink', 'popcorn', 'snack'
  status: number; // 1 = active, 0 = inactive
}
