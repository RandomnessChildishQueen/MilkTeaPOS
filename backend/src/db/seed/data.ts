export type SeedFlavor = {
  flavor_id: string;
  flavor_name: string;
  in_stock?: boolean;
  image?: string; //from seed/images
  sizes: { size: string; base_price: string }[];
};

export type SeedAddon = {
  addon_id: string; // max 8 chars
  addon_name: string;
  price: string;
  in_stock?: boolean;
  image?: string;
};

const standard = [
  { size: "Medium", base_price: "29.00" },
  { size: "Large", base_price: "39.00" },
];

const premium = [
  { size: "Medium", base_price: "39.00" },
  { size: "Large", base_price: "49.00" },
];

export const seedFlavors: SeedFlavor[] = [
  { flavor_id: "WIN", flavor_name: "Wintermelon Milk Tea", image: "wintermelon.png", sizes: standard },
  { flavor_id: "OKI", flavor_name: "Okinawa Milk Tea", image: "okinawa.png", sizes: standard },
  { flavor_id: "MAT", flavor_name: "Matcha Milk Tea", image: "matcha.png", sizes: standard },
  { flavor_id: "TAR", flavor_name: "Taro Milk Tea", image: "taro.png", sizes: standard },
  { flavor_id: "DAC", flavor_name: "Dark Choco Milk Tea", image: "dark_choco.png", sizes: standard },
  { flavor_id: "SAC", flavor_name: "Salted Caramel Milk Tea", image: "salted_caramel.png", sizes: standard },
  { flavor_id: "C&C", flavor_name: "Cookies & Cream Milk Tea", image: "cookies_n_cream.png", sizes: standard },
  { flavor_id: "HOK", flavor_name: "Hokkaido Milk Tea", image: "hokkaido.png", sizes: standard },
  { flavor_id: "STR", flavor_name: "Strawberry Milk Tea", image: "strawberry.png", sizes: standard },
  { flavor_id: "MAC", flavor_name: "Mango Cheesecake Milk Tea", image: "mango_cheesecake.png", sizes: premium },
  { flavor_id: "REV", flavor_name: "Red Velvet Milk Tea", image: "red_velvet.png", sizes: premium },
  { flavor_id: "BLF", flavor_name: "Black Forest Milk Tea", image: "black_forest.png", sizes: premium },
  { flavor_id: "MID", flavor_name: "Milo Dinosaur Milk Tea", image: "milo_dinosaur.jpg", sizes: premium },
];

export const seedAddons: SeedAddon[] = [
  { addon_id: "PEARL", addon_name: "Pearl", price: "5.00", image: "pearl.jpg" },
  { addon_id: "CRYST", addon_name: "Crystal", price: "5.00", image: "crystal.jpg" },
  { addon_id: "CRMCH", addon_name: "Cream Cheese", price: "5.00", image: "cream_cheese.jpg" },
  { addon_id: "CRMPU", addon_name: "Cream Puff", price: "5.00", image: "cream_puff.jpg" },
  { addon_id: "COFJE", addon_name: "Coffee Jelly", price: "5.00", image: "coffee_jelly.jpg" },
  { addon_id: "NATDC", addon_name: "Nata de Coco", price: "5.00", image: "nata_de_coco.jpg" },
  { addon_id: "OREOC", addon_name: "Crushed Oreo", price: "5.00", image: "crushed_oreo.jpg" },
  { addon_id: "WHICR", addon_name: "Whipped Cream", price: "5.00", image: "whipped_cream.jpg" },
];
