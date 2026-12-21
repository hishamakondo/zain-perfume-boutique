import heroZainAtelier from "../assets/images/hero_zain_atelier_1797854653859.jpg";
import productRoyalOud from "../assets/images/product_royal_oud_1797854655866.jpg";
import productImperialRose from "../assets/images/product_imperial_rose_1797854655160.jpg";
import productAmiriOud from "../assets/images/product_amiri_oud_1797854654966.jpg";
import productOceanFresh from "../assets/images/product_ocean_fresh_1797854660588.jpg";
import storyDistillation from "../assets/images/story_distillation_1797854657643.jpg";

export const HERO_IMAGE = heroZainAtelier;
export const STORY_IMAGE = storyDistillation;

const PRODUCT_IMAGE_MAP: Record<string, string> = {
  "royal-oud": productRoyalOud,
  "imperial-rose": productImperialRose,
  "amiri-oud": productAmiriOud,
  "ocean-fresh": productOceanFresh,
};

export function getProductImage(perfumeId: string): string | null {
  return PRODUCT_IMAGE_MAP[perfumeId] ?? null;
}

/** Subtle alabaster backdrop tones for vector-illustrated secondary bottles */
export const BOTTLE_CARD_TONE: Record<string, string> = {
  "golden-saffron": "from-[#F6EFE2] to-[#ECE0CC]",
  "midnight-musk": "from-[#EEEAF0] to-[#E2DBE7]",
  "majestic-sandal": "from-[#F3ECE4] to-[#E5D9CA]",
  "jasmine-velvet": "from-[#F5F1E7] to-[#E8E0D0]",
  default: "from-[#F4EFE7] to-[#E9E0D3]",
};
