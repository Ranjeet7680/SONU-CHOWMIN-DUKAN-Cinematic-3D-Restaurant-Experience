export type MenuCategoryId = "chowmin" | "special" | "rolls" | "starters";

export type PortionKey = "half" | "full" | "single";

export type DietaryClassification =
  | "veg"
  | "egg"
  | "non-veg"
  | "unconfirmed";

export interface PortionOption {
  key: PortionKey;
  label: string;
  price: number;
}

export interface IngredientHotspot {
  id: string;
  name: string;
  note: string;
  /** 3D position relative to model center in Three.js units */
  position: [number, number, number];
  /** Offset when Exploded View is active */
  explodeOffset: [number, number, number];
}

export type FoodModelKind =
  | "bowl-veg-chowmin"
  | "bowl-egg-chowmin"
  | "bowl-chicken-chowmin"
  | "bowl-special-veg"
  | "bowl-special-non-veg"
  | "roll-veg"
  | "roll-egg"
  | "roll-lachha-egg"
  | "roll-chicken-egg"
  | "roll-lachha-60"
  | "starter-chicken-chilli"
  | "starter-manchurian";

export interface MenuItem {
  id: string;
  name: string;
  bgWord: string;
  category: MenuCategoryId;
  categoryLabel: string;
  description: string;
  imagePath: string;
  modelPath: string;
  modelKind: FoodModelKind;
  /** Lowest or single price for display sorting & badges */
  price: number;
  portionOptions: PortionOption[];
  available: boolean;
  dietary: DietaryClassification;
  dietaryConfirmed: boolean;
  ingredientsConfirmed: boolean;
  configurableIngredients: string[];
  variantNote?: string;
  hotspots: IngredientHotspot[];
}

export const MENU_CATEGORIES: Array<{ id: "all" | MenuCategoryId; label: string }> = [
  { id: "all", label: "All" },
  { id: "chowmin", label: "Chowmin" },
  { id: "special", label: "Special" },
  { id: "rolls", label: "Rolls" },
  { id: "starters", label: "Starters" },
];

export const MENU_ITEMS: MenuItem[] = [
  {
    id: "veg-chowmin",
    name: "Veg Chowmin",
    bgWord: "Chowmin",
    category: "chowmin",
    categoryLabel: "Signature Chowmin",
    description:
      "Thin stir-fried noodles tossed over high flame with shredded cabbage, julienned carrots, crisp capsicum, and fresh spring onions.",
    imagePath: "/images/veg-chowmin.jpg",
    modelPath: "/models/veg-chowmin.glb",
    modelKind: "bowl-veg-chowmin",
    price: 25,
    portionOptions: [
      { key: "half", label: "Half", price: 25 },
      { key: "full", label: "Full", price: 50 },
    ],
    available: true,
    dietary: "veg",
    dietaryConfirmed: true,
    ingredientsConfirmed: true,
    configurableIngredients: [
      "Thin Noodles",
      "Shredded Cabbage",
      "Carrots",
      "Capsicum",
      "Spring Onions",
    ],
    hotspots: [
      {
        id: "noodles",
        name: "Thin Wok Noodles",
        note: "High-heat tossed strands with light cooking oil sheen.",
        position: [0, 0.35, 0.15],
        explodeOffset: [0, 0.55, 0],
      },
      {
        id: "carrots",
        name: "Carrot Juliennes",
        note: "Crisp orange strips retaining natural crunch.",
        position: [0.35, 0.28, 0.2],
        explodeOffset: [0.5, 0.35, 0.35],
      },
      {
        id: "capsicum",
        name: "Green Capsicum & Cabbage",
        note: "Freshly shredded street-style crunch.",
        position: [-0.35, 0.25, -0.15],
        explodeOffset: [-0.5, 0.35, -0.3],
      },
    ],
  },
  {
    id: "egg-chowmin",
    name: "Egg Chowmin",
    bgWord: "Golden",
    category: "chowmin",
    categoryLabel: "Signature Chowmin",
    description:
      "Smoky street-style stir-fried noodles folded with tender golden scrambled egg pieces and crisp seasonal vegetables.",
    imagePath: "/images/egg-chowmin.jpg",
    modelPath: "/models/egg-chowmin.glb",
    modelKind: "bowl-egg-chowmin",
    price: 30,
    portionOptions: [
      { key: "half", label: "Half", price: 30 },
      { key: "full", label: "Full", price: 60 },
    ],
    available: true,
    dietary: "egg",
    dietaryConfirmed: true,
    ingredientsConfirmed: true,
    configurableIngredients: [
      "Thin Noodles",
      "Scrambled Egg Pieces",
      "Cabbage",
      "Carrots",
      "Capsicum",
    ],
    hotspots: [
      {
        id: "egg",
        name: "Scrambled Egg",
        note: "Soft golden egg ribbons seared inside the wok.",
        position: [0.25, 0.42, 0.2],
        explodeOffset: [0.4, 0.55, 0.3],
      },
      {
        id: "noodles",
        name: "Wok Noodles",
        note: "Savory soy-tossed noodles with rich sheen.",
        position: [-0.2, 0.3, 0.1],
        explodeOffset: [-0.3, 0.45, 0.2],
      },
    ],
  },
  {
    id: "chicken-chowmin",
    name: "Chicken Chowmin",
    bgWord: "Chicken",
    category: "chowmin",
    categoryLabel: "Signature Chowmin",
    description:
      "Juicy seared chicken strips tossed with springy noodles, crunchy vegetables, and glossy wok-charred seasoning.",
    imagePath: "/images/chicken-chowmin.jpg",
    modelPath: "/models/chicken-chowmin.glb",
    modelKind: "bowl-chicken-chowmin",
    price: 50,
    portionOptions: [
      { key: "half", label: "Half", price: 50 },
      { key: "full", label: "Full", price: 100 },
    ],
    available: true,
    dietary: "non-veg",
    dietaryConfirmed: true,
    ingredientsConfirmed: true,
    configurableIngredients: [
      "Chicken Strips",
      "Thin Noodles",
      "Capsicum",
      "Carrots",
      "Wok Sauce",
    ],
    hotspots: [
      {
        id: "chicken",
        name: "Charred Chicken Strips",
        note: "Tender spiced strips glazed in wok sauce.",
        position: [0.28, 0.44, 0.15],
        explodeOffset: [0.48, 0.55, 0.25],
      },
      {
        id: "veg",
        name: "Wok Vegetables",
        note: "Capsicum, carrot, and cabbage flash-seared.",
        position: [-0.3, 0.28, -0.15],
        explodeOffset: [-0.48, 0.38, -0.25],
      },
    ],
  },
  {
    id: "special-veg-chowmin",
    name: "Special Veg Chowmin",
    bgWord: "Special",
    category: "special",
    categoryLabel: "Special Chowmin",
    description:
      "Our elevated vegetarian chowmin featuring extra-detailed noodle strands, vibrant tossed vegetables, and house signature finish.",
    imagePath: "/images/special-veg-chowmin.jpg",
    modelPath: "/models/special-veg-chowmin.glb",
    modelKind: "bowl-special-veg",
    price: 50,
    portionOptions: [{ key: "single", label: "Regular", price: 50 }],
    available: true,
    dietary: "veg",
    dietaryConfirmed: true,
    ingredientsConfirmed: true,
    configurableIngredients: [
      "Detailed Noodle Strands",
      "Colourful Vegetables",
      "Spring Onions",
      "House Seasoning",
    ],
    hotspots: [
      {
        id: "noodles",
        name: "Signature Noodle Toss",
        note: "Finely separated strands with balanced oil glaze.",
        position: [0, 0.38, 0.15],
        explodeOffset: [0, 0.55, 0.2],
      },
      {
        id: "veg",
        name: "Vibrant Veg Medley",
        note: "Carrots, capsicum, cabbage, and spring onion.",
        position: [0.32, 0.3, -0.15],
        explodeOffset: [0.48, 0.42, -0.28],
      },
    ],
  },
  {
    id: "special-non-veg-chowmin",
    name: "Special Non-Veg Chowmin",
    bgWord: "Special",
    category: "special",
    categoryLabel: "Special Chowmin",
    description:
      "House-special non-vegetarian chowmin prepared fresh to order. Exact protein & garnish mix is customizable at preparation.",
    imagePath: "/images/special-non-veg-chowmin.jpg",
    modelPath: "/models/special-non-veg-chowmin.glb",
    modelKind: "bowl-special-non-veg",
    price: 70,
    portionOptions: [{ key: "single", label: "Regular", price: 70 }],
    available: true,
    dietary: "non-veg",
    dietaryConfirmed: true,
    ingredientsConfirmed: false,
    configurableIngredients: [
      "Thin Noodles",
      "Non-Veg House Mix (Configurable)",
      "Vegetables",
      "Signature Sauce",
    ],
    variantNote: "Exact ingredients configurable per kitchen preparation.",
    hotspots: [
      {
        id: "protein",
        name: "House Non-Veg Mix",
        note: "Configurable chef-prepared non-veg toppings.",
        position: [0.25, 0.42, 0.18],
        explodeOffset: [0.45, 0.55, 0.28],
      },
      {
        id: "noodles",
        name: "Glazed Wok Noodles",
        note: "High-heat tossed strands with dark savory glaze.",
        position: [-0.25, 0.3, -0.1],
        explodeOffset: [-0.42, 0.4, -0.2],
      },
    ],
  },
  {
    id: "veg-roll",
    name: "Veg Roll",
    bgWord: "Fresh",
    category: "rolls",
    categoryLabel: "Street Rolls",
    description:
      "Crisp toasted Indian paratha with golden blistered spots wrapped tightly around spiced street-style stir-fried vegetables.",
    imagePath: "/images/veg-roll.jpg",
    modelPath: "/models/veg-roll.glb",
    modelKind: "roll-veg",
    price: 20,
    portionOptions: [{ key: "single", label: "Regular", price: 20 }],
    available: true,
    dietary: "veg",
    dietaryConfirmed: true,
    ingredientsConfirmed: true,
    configurableIngredients: [
      "Toasted Paratha",
      "Vegetable Filling",
      "House Spices",
    ],
    hotspots: [
      {
        id: "paratha",
        name: "Toasted Paratha",
        note: "Crisp outer wrap with golden griddle char spots.",
        position: [0, 0.18, 0.32],
        explodeOffset: [0, 0.42, 0.45],
      },
      {
        id: "filling",
        name: "Spiced Veg Core",
        note: "Layered vegetables and tangy street sauces.",
        position: [0.35, 0.08, 0],
        explodeOffset: [0.55, 0.15, 0],
      },
    ],
  },
  {
    id: "egg-roll",
    name: "Egg Roll",
    bgWord: "Rolls",
    category: "rolls",
    categoryLabel: "Street Rolls",
    description:
      "Classic Digwadih street favourite: a golden thin omelette seared directly onto freshly toasted paratha and rolled warm.",
    imagePath: "/images/egg-roll.jpg",
    modelPath: "/models/egg-roll.glb",
    modelKind: "roll-egg",
    price: 25,
    portionOptions: [{ key: "single", label: "Regular", price: 25 }],
    available: true,
    dietary: "egg",
    dietaryConfirmed: true,
    ingredientsConfirmed: true,
    configurableIngredients: [
      "Freshly Toasted Paratha",
      "Thin Omelette",
      "Sliced Onions & Sauce",
    ],
    hotspots: [
      {
        id: "omelette",
        name: "Thin Omelette Layer",
        note: "Fluffy egg layer fused to the hot paratha.",
        position: [0.28, 0.14, 0.15],
        explodeOffset: [0.48, 0.35, 0.2],
      },
      {
        id: "paratha",
        name: "Golden Paratha",
        note: "Crisp pan-toasted flatbread.",
        position: [-0.25, 0.15, -0.15],
        explodeOffset: [-0.45, 0.3, -0.25],
      },
    ],
  },
  {
    id: "lachha-egg-roll",
    name: "Lachha Egg Roll",
    bgWord: "Layers",
    category: "rolls",
    categoryLabel: "Street Rolls",
    description:
      "Multi-layered flaky lachha paratha crisped to golden perfection, layered with cooked egg and crunchy edges.",
    imagePath: "/images/lachha-egg-roll.jpg",
    modelPath: "/models/lachha-egg-roll.glb",
    modelKind: "roll-lachha-egg",
    price: 30,
    portionOptions: [{ key: "single", label: "Regular", price: 30 }],
    available: true,
    dietary: "egg",
    dietaryConfirmed: true,
    ingredientsConfirmed: true,
    configurableIngredients: [
      "Flaky Lachha Paratha",
      "Egg Filling",
      "Crispy Layered Edges",
    ],
    hotspots: [
      {
        id: "lachha",
        name: "Flaky Lachha Layers",
        note: "Hand-pleated crisp spiraled paratha rings.",
        position: [0, 0.22, 0.28],
        explodeOffset: [0, 0.48, 0.4],
      },
      {
        id: "egg",
        name: "Cooked Egg Layer",
        note: "Rich egg coating tucked between flaky sheets.",
        position: [0.35, 0.05, 0],
        explodeOffset: [0.55, 0.2, 0],
      },
    ],
  },
  {
    id: "chicken-egg-roll",
    name: "Chicken Egg Roll",
    bgWord: "Loaded",
    category: "rolls",
    categoryLabel: "Street Rolls",
    description:
      "Tender spiced chicken pieces, fluffy cooked egg, and crisp sliced onions rolled inside a hot toasted paratha.",
    imagePath: "/images/chicken-egg-roll.jpg",
    modelPath: "/models/chicken-egg-roll.glb",
    modelKind: "roll-chicken-egg",
    price: 50,
    portionOptions: [{ key: "single", label: "Regular", price: 50 }],
    available: true,
    dietary: "non-veg",
    dietaryConfirmed: true,
    ingredientsConfirmed: true,
    configurableIngredients: [
      "Toasted Paratha",
      "Chicken Pieces",
      "Cooked Egg",
      "Sliced Onions",
    ],
    hotspots: [
      {
        id: "chicken",
        name: "Spiced Chicken Pieces",
        note: "Juicy seared chicken filling at the heart of the roll.",
        position: [0.35, 0.1, 0.05],
        explodeOffset: [0.58, 0.25, 0.15],
      },
      {
        id: "egg",
        name: "Cooked Egg Lining",
        note: "Savory omelette blanket inside the wrap.",
        position: [-0.2, 0.18, 0.2],
        explodeOffset: [-0.35, 0.4, 0.3],
      },
      {
        id: "onions",
        name: "Sliced Onions",
        note: "Crisp red onion rings for contrast.",
        position: [0.15, 0.05, -0.25],
        explodeOffset: [0.25, 0.2, -0.45],
      },
    ],
  },
  {
    id: "lachha-egg-roll-60",
    name: "Lachha Egg Roll ₹60",
    bgWord: "Layers",
    category: "rolls",
    categoryLabel: "Special Roll Variant",
    description:
      "Special ₹60 Lachha Egg Roll edition featuring crisp flaky lachha paratha and rich house-configurable filling.",
    imagePath: "/images/lachha-egg-roll-60.jpg",
    modelPath: "/models/lachha-egg-roll-60.glb",
    modelKind: "roll-lachha-60",
    price: 60,
    portionOptions: [{ key: "single", label: "Special ₹60", price: 60 }],
    available: true,
    dietary: "unconfirmed",
    dietaryConfirmed: false,
    ingredientsConfirmed: false,
    configurableIngredients: [
      "Flaky Lachha Paratha",
      "Egg Layer",
      "Configurable Variant Filling",
    ],
    variantNote:
      "Distinct ₹60 menu variant — confirm exact custom filling at counter or via WhatsApp.",
    hotspots: [
      {
        id: "lachha",
        name: "Golden Flaky Crust",
        note: "Multi-layered lachha paratha shell.",
        position: [0, 0.22, 0.28],
        explodeOffset: [0, 0.45, 0.38],
      },
      {
        id: "filling",
        name: "Special ₹60 Filling",
        note: "House-configurable special preparation.",
        position: [0.35, 0.08, 0],
        explodeOffset: [0.55, 0.22, 0],
      },
    ],
  },
  {
    id: "chicken-chilli",
    name: "Chicken Chilli",
    bgWord: "Fiery",
    category: "starters",
    categoryLabel: "Wok Starters",
    description:
      "Crisp irregular golden-fried chicken tossed in glossy dark-red chilli garlic glaze with charred capsicum and onions.",
    imagePath: "/images/chicken-chilli.jpg",
    modelPath: "/models/chicken-chilli.glb",
    modelKind: "starter-chicken-chilli",
    price: 50,
    portionOptions: [
      { key: "half", label: "Half", price: 50 },
      { key: "full", label: "Full", price: 90 },
    ],
    available: true,
    dietary: "non-veg",
    dietaryConfirmed: true,
    ingredientsConfirmed: true,
    configurableIngredients: [
      "Fried Chicken Pieces",
      "Glossy Red Chilli Sauce",
      "Capsicum",
      "Onions",
    ],
    hotspots: [
      {
        id: "chicken",
        name: "Crispy Glazed Chicken",
        note: "Irregular crunchy pieces coated in dark red sauce.",
        position: [0.22, 0.38, 0.18],
        explodeOffset: [0.42, 0.55, 0.28],
      },
      {
        id: "peppers",
        name: "Charred Capsicum & Onions",
        note: "Wok-blistered squares catching glossy sauce.",
        position: [-0.28, 0.32, -0.15],
        explodeOffset: [-0.46, 0.42, -0.25],
      },
    ],
  },
  {
    id: "manchurian",
    name: "Manchurian",
    bgWord: "Flavour",
    category: "starters",
    categoryLabel: "Wok Starters",
    description:
      "Round golden-brown Manchurian balls simmered in rich glossy soy-garlic sauce and finished with fresh spring onion greens.",
    imagePath: "/images/manchurian.jpg",
    modelPath: "/models/manchurian.glb",
    modelKind: "starter-manchurian",
    price: 40,
    portionOptions: [
      { key: "half", label: "Half", price: 40 },
      { key: "full", label: "Full", price: 80 },
    ],
    available: true,
    dietary: "unconfirmed",
    dietaryConfirmed: false,
    ingredientsConfirmed: true,
    configurableIngredients: [
      "Golden-Brown Manchurian Balls",
      "Glossy Manchurian Sauce",
      "Spring Onion Garnish",
    ],
    hotspots: [
      {
        id: "balls",
        name: "Manchurian Dumplings",
        note: "Crisp golden-brown spheres bathed in savory glaze.",
        position: [0.18, 0.38, 0.15],
        explodeOffset: [0.35, 0.55, 0.25],
      },
      {
        id: "garnish",
        name: "Spring Onion & Sauce",
        note: "Fresh green rings over thick caramelized gravy.",
        position: [-0.25, 0.3, -0.1],
        explodeOffset: [-0.42, 0.42, -0.2],
      },
    ],
  },
];

export function getMenuItemById(id: string): MenuItem | undefined {
  return MENU_ITEMS.find((item) => item.id === id);
}
