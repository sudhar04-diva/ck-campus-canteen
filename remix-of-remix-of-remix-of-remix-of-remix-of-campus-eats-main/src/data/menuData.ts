import breakfastImg from '@/assets/food-breakfast.jpg';
import dosaImg from '@/assets/food-dosa.jpg';
import lunchImg from '@/assets/food-lunch.jpg';
import dinnerImg from '@/assets/food-dinner.jpg';
import biryaniImg from '@/assets/food-biryani.jpg';
import snacksImg from '@/assets/food-snacks.jpg';
import samosaImg from '@/assets/food-samosa.jpg';
import drinksImg from '@/assets/food-drinks.jpg';
import chaiImg from '@/assets/food-chai.jpg';

// Dinner tiffin images
import tiffinIdliImg from '@/assets/food-tiffin-idli.jpg';
import tiffinChapatiImg from '@/assets/food-tiffin-chapati.jpg';
import tiffinDosaImg from '@/assets/food-tiffin-dosa.jpg';
import tiffinPuriImg from '@/assets/food-tiffin-puri.jpg';
import tiffinUpmaImg from '@/assets/food-tiffin-upma.jpg';
import tiffinKesariImg from '@/assets/food-tiffin-kesari.jpg';

// New specific food images
import idliImg from '@/assets/food-idli.jpg';
import pongalImg from '@/assets/food-pongal.jpg';
import pooriImg from '@/assets/food-poori.jpg';
import upmaImg from '@/assets/food-upma.jpg';
import chapatiImg from '@/assets/food-chapati.jpg';
import vegBiryaniImg from '@/assets/food-veg-biryani.jpg';
import chickenRiceImg from '@/assets/food-chicken-rice.jpg';
import paneerImg from '@/assets/food-paneer.jpg';
import vadaImg from '@/assets/food-vada.jpg';
import bajjiImg from '@/assets/food-bajji.jpg';
import omeletteImg from '@/assets/food-omelette.jpg';
import pavbhajiImg from '@/assets/food-pavbhaji.jpg';
import eggpuffImg from '@/assets/food-eggpuff.jpg';
import maggiImg from '@/assets/food-maggi.jpg';
import gobi65Img from '@/assets/food-gobi65.jpg';
import chicken65Img from '@/assets/food-chicken65.jpg';
import cutletImg from '@/assets/food-cutlet.jpg';
import coffeeImg from '@/assets/food-coffee.jpg';
import coldCoffeeImg from '@/assets/food-cold-coffee.jpg';
import lassiImg from '@/assets/food-lassi.jpg';
import watermelonImg from '@/assets/food-watermelon.jpg';
import buttermilkImg from '@/assets/food-buttermilk.jpg';
import limeSodaImg from '@/assets/food-lime-soda.jpg';
import badamMilkImg from '@/assets/food-badam-milk.jpg';
import boostImg from '@/assets/food-boost.jpg';
import chickenMealsImg from '@/assets/food-chicken-meals.jpg';
import eggMealsImg from '@/assets/food-egg-meals.jpg';

import { MenuItem } from '@/types';

export const defaultMenuItems: MenuItem[] = [
  // BREAKFAST
  { id: 'b1', name: 'Idli Sambar', description: 'Soft steamed idlis with hot sambar and coconut chutney', price: 30, category: 'breakfast', image: idliImg, isVeg: true, isEnabled: true },
  { id: 'b2', name: 'Masala Dosa', description: 'Crispy dosa with spiced potato filling and chutneys', price: 45, category: 'breakfast', image: dosaImg, isVeg: true, isEnabled: true },
  { id: 'b3', name: 'Pongal', description: 'Creamy rice and lentil dish with pepper and ghee', price: 35, category: 'breakfast', image: pongalImg, isVeg: true, isEnabled: true },
  { id: 'b4', name: 'Poori Masala', description: 'Fluffy fried bread with spiced potato curry', price: 40, category: 'breakfast', image: pooriImg, isVeg: true, isEnabled: true },
  { id: 'b5', name: 'Upma', description: 'Savory semolina porridge with vegetables and spices', price: 25, category: 'breakfast', image: upmaImg, isVeg: true, isEnabled: true },
  // LUNCH
  { id: 'l1', name: 'Veg Meals', description: 'Rice, dal, rasam, sambar, 2 curries, papad & pickle', price: 60, category: 'lunch', image: lunchImg, isVeg: true, isEnabled: true },
  { id: 'l2', name: 'Chicken Meals', description: 'Rice, chicken curry, rasam, sambar & papad', price: 90, category: 'lunch', image: chickenMealsImg, isVeg: false, isEnabled: true },
  { id: 'l3', name: 'Egg Meals', description: 'Rice, egg curry, rasam, sambar & papad', price: 70, category: 'lunch', image: eggMealsImg, isVeg: false, isEnabled: true },
  { id: 'l4', name: 'Chapati Meals', description: '3 chapatis with dal and vegetable curry', price: 55, category: 'lunch', image: chapatiImg, isVeg: true, isEnabled: true },
  // DINNER
  { id: 'd1', name: 'Chicken Biryani', description: 'Aromatic basmati rice with tender chicken and spices', price: 100, category: 'dinner', image: biryaniImg, isVeg: false, isEnabled: true },
  { id: 'd2', name: 'Veg Biryani', description: 'Fragrant basmati rice with mixed vegetables and spices', price: 70, category: 'dinner', image: vegBiryaniImg, isVeg: true, isEnabled: true },
  { id: 'd3', name: 'Chicken Curry + Rice', description: 'Spicy chicken gravy with steamed rice', price: 85, category: 'dinner', image: chickenRiceImg, isVeg: false, isEnabled: true },
  { id: 'd4', name: 'Paneer Butter Masala + Chapati', description: 'Rich creamy paneer curry with 3 chapatis', price: 80, category: 'dinner', image: paneerImg, isVeg: true, isEnabled: true },
  // DINNER TIFFIN
  { id: 'dt1', name: 'Idli Tiffin (Eve)', description: 'Evening tiffin – 4 soft idlis with sambar & coconut chutney', price: 35, category: 'dinner', image: tiffinIdliImg, isVeg: true, isEnabled: true },
  { id: 'dt2', name: 'Chapati Tiffin (Eve)', description: 'Evening tiffin – 3 chapatis with dal and vegetable curry', price: 40, category: 'dinner', image: tiffinChapatiImg, isVeg: true, isEnabled: true },
  { id: 'dt3', name: 'Dosa Tiffin (Eve)', description: 'Evening tiffin – crispy masala dosa with sambar & chutney', price: 45, category: 'dinner', image: tiffinDosaImg, isVeg: true, isEnabled: true },
  { id: 'dt4', name: 'Puri Tiffin (Eve)', description: 'Evening tiffin – fluffy puris with spiced potato masala', price: 40, category: 'dinner', image: tiffinPuriImg, isVeg: true, isEnabled: true },
  { id: 'dt5', name: 'Upma Tiffin (Eve)', description: 'Evening tiffin – savory semolina with veggies and spices', price: 30, category: 'dinner', image: tiffinUpmaImg, isVeg: true, isEnabled: true },
  { id: 'dt6', name: 'Rava Kesari', description: 'Sweet semolina dessert with cashews, raisins and saffron', price: 25, category: 'dinner', image: tiffinKesariImg, isVeg: true, isEnabled: true },
  // SNACKS
  { id: 's1', name: 'Samosa (2 pcs)', description: 'Crispy fried pastry with spiced potato filling', price: 20, category: 'snacks', image: samosaImg, isVeg: true, isEnabled: true },
  { id: 's2', name: 'Vada (2 pcs)', description: 'Crispy deep-fried lentil donuts with chutney', price: 25, category: 'snacks', image: vadaImg, isVeg: true, isEnabled: true },
  { id: 's3', name: 'Bajji Plate', description: 'Assorted vegetable fritters with mint chutney', price: 30, category: 'snacks', image: bajjiImg, isVeg: true, isEnabled: true },
  { id: 's4', name: 'Bread Omelette', description: 'Fluffy egg omelette with toasted bread slices', price: 35, category: 'snacks', image: omeletteImg, isVeg: false, isEnabled: true },
  { id: 's5', name: 'Pav Bhaji', description: 'Spicy mixed vegetable curry with soft buttered pav', price: 40, category: 'snacks', image: pavbhajiImg, isVeg: true, isEnabled: true },
  { id: 's6', name: 'Egg Puff', description: 'Flaky puff pastry stuffed with spiced egg filling', price: 20, category: 'snacks', image: eggpuffImg, isVeg: false, isEnabled: true },
  { id: 's7', name: 'Maggi Noodles', description: 'Classic masala noodles with vegetables', price: 30, category: 'snacks', image: maggiImg, isVeg: true, isEnabled: true },
  { id: 's8', name: 'Gobi 65', description: 'Crispy deep-fried spiced cauliflower florets', price: 45, category: 'snacks', image: gobi65Img, isVeg: true, isEnabled: true },
  { id: 's9', name: 'Chicken 65', description: 'Spicy crispy fried chicken bites with curry leaves', price: 60, category: 'snacks', image: chicken65Img, isVeg: false, isEnabled: true },
  { id: 's10', name: 'Cutlet', description: 'Crispy breaded patty with vegetables and spices', price: 25, category: 'snacks', image: cutletImg, isVeg: true, isEnabled: true },
  // DRINKS
  { id: 'dr1', name: 'Masala Chai', description: 'Aromatic Indian spiced tea with ginger and cardamom', price: 15, category: 'drinks', image: chaiImg, isVeg: true, isEnabled: true },
  { id: 'dr2', name: 'Filter Coffee', description: 'Traditional South Indian filter coffee with milk', price: 20, category: 'drinks', image: coffeeImg, isVeg: true, isEnabled: true },
  { id: 'dr3', name: 'Cold Coffee', description: 'Chilled blended coffee with milk and ice cream', price: 45, category: 'drinks', image: coldCoffeeImg, isVeg: true, isEnabled: true },
  { id: 'dr4', name: 'Fresh Lime Soda', description: 'Refreshing lime with soda, salt or sweet', price: 30, category: 'drinks', image: limeSodaImg, isVeg: true, isEnabled: true },
  { id: 'dr5', name: 'Buttermilk (Moru)', description: 'Chilled salted buttermilk with curry leaves and ginger', price: 15, category: 'drinks', image: buttermilkImg, isVeg: true, isEnabled: true },
  { id: 'dr6', name: 'Mango Lassi', description: 'Thick creamy yogurt drink blended with fresh mango', price: 40, category: 'drinks', image: lassiImg, isVeg: true, isEnabled: true },
  { id: 'dr7', name: 'Watermelon Juice', description: 'Fresh chilled watermelon juice, naturally sweet', price: 25, category: 'drinks', image: watermelonImg, isVeg: true, isEnabled: true },
  { id: 'dr8', name: 'Badam Milk', description: 'Chilled almond-flavored milk with saffron and cardamom', price: 35, category: 'drinks', image: badamMilkImg, isVeg: true, isEnabled: true },
  { id: 'dr9', name: 'Boost / Horlicks', description: 'Hot malt health drink with milk', price: 20, category: 'drinks', image: boostImg, isVeg: true, isEnabled: true },
];

export const categoryTimings: Record<string, { start: number; end: number; label: string }> = {
  breakfast: { start: 8.5, end: 10.5, label: '8:30 AM – 10:30 AM' },
  lunch: { start: 12.5, end: 14.5, label: '12:30 PM – 2:30 PM' },
  dinner: { start: 18, end: 21, label: '6:00 PM – 9:00 PM' },
  snacks: { start: 8.5, end: 18.5, label: '8:30 AM – 6:30 PM' },
  drinks: { start: 8.5, end: 18.5, label: '8:30 AM – 6:30 PM' },
};

export function isCategoryAvailable(category: string): boolean {
  const timing = categoryTimings[category];
  if (!timing) return true;
  const now = new Date();
  const currentTime = now.getHours() + now.getMinutes() / 60;
  return currentTime >= timing.start && currentTime <= timing.end;
}

/** Get pickup time slots filtered for a specific category */
export function getPickupSlotsForCategory(category: string): string[] {
  const timing = categoryTimings[category];
  if (!timing) return pickupTimeSlots;
  const now = new Date();
  const currentTime = now.getHours() + now.getMinutes() / 60;
  return pickupTimeSlots.filter(slot => {
    const [h, m] = slot.split(':').map(Number);
    const slotTime = h + m / 60;
    return slotTime >= Math.max(timing.start, currentTime + 0.25) && slotTime <= timing.end;
  });
}

/** Get available pickup slots based on cart items */
export function getAvailablePickupSlots(cartCategories: string[]): string[] {
  if (cartCategories.length === 0) return [];
  const now = new Date();
  const currentTime = now.getHours() + now.getMinutes() / 60;
  // Find the latest start time and earliest end time across cart categories
  let latestStart = 0;
  let earliestEnd = 24;
  cartCategories.forEach(cat => {
    const timing = categoryTimings[cat];
    if (timing) {
      latestStart = Math.max(latestStart, timing.start);
      earliestEnd = Math.min(earliestEnd, timing.end);
    }
  });
  return pickupTimeSlots.filter(slot => {
    const [h, m] = slot.split(':').map(Number);
    const slotTime = h + m / 60;
    return slotTime >= Math.max(latestStart, currentTime + 0.25) && slotTime <= earliestEnd;
  });
}

/** Orders completely stop after 10:00 PM */
export function isOrderingOpen(): boolean {
  const now = new Date();
  const currentTime = now.getHours() + now.getMinutes() / 60;
  return currentTime < 22;
}

/** Pickup time slots: 8:30 AM to 9:30 PM, every 30 minutes */
export const pickupTimeSlots: string[] = [
  '08:30', '09:00', '09:30', '10:00', '10:30', '11:00',
  '11:30', '12:00', '12:30', '13:00', '13:30', '14:00',
  '14:30', '15:00', '15:30', '16:00', '16:30', '17:00',
  '17:30', '18:00', '18:30', '19:00', '19:30', '20:00',
  '20:30', '21:00', '21:30',
];

export function formatPickupSlot(slot: string): string {
  const [h, m] = slot.split(':').map(Number);
  const date = new Date();
  date.setHours(h, m, 0, 0);
  return date.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: true });
}
