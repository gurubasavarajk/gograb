/**
 * Fixed category names configuration for Go Grab (Code-driven, zero DB seed dependency)
 */
export const FIXED_CATEGORIES = [
  'Flowers & Gifts',
  'Handicrafts',
  'Fashion',
  'Food & Sweets',
  'Home & Decor',
  'Groceries',
  'Beauty & Care',
  'Electronics',
  'Books & Stationery',
]

export const CATEGORY_DETAILS = [
  {
    name: 'Flowers & Gifts',
    slug: 'flowers-gifts',
    tagline: 'Fresh blooms, potted plants & custom gift hampers',
    badge: 'Popular',
    color: '#6B8F71',
    bg: '#FAF8F2',
  },
  {
    name: 'Handicrafts',
    slug: 'handicrafts',
    tagline: 'Artisanal pottery, brassware & handmade decor',
    badge: 'Artisanal',
    color: '#254336',
    bg: '#FAF8F2',
  },
  {
    name: 'Fashion',
    slug: 'fashion',
    tagline: 'Handloom sarees, local tailoring & apparel',
    badge: 'Trending',
    color: '#D9A467',
    bg: '#FAF8F2',
  },
  {
    name: 'Food & Sweets',
    slug: 'food-sweets',
    tagline: 'Authentic regional snacks, sweets & bakeries',
    badge: 'Fresh Daily',
    color: '#F78B83',
    bg: '#FAF8F2',
  },
  {
    name: 'Home & Decor',
    slug: 'home-decor',
    tagline: 'Handcrafted linens, wooden crafts & lamps',
    badge: 'Curated',
    color: '#254336',
    bg: '#FAF8F2',
  },
  {
    name: 'Groceries',
    slug: 'groceries',
    tagline: 'Organic staples, spices & cold-pressed oils',
    badge: 'Essential',
    color: '#6B8F71',
    bg: '#FAF8F2',
  },
  {
    name: 'Beauty & Care',
    slug: 'beauty-care',
    tagline: 'Ayurvedic soaps, herbal remedies & essentials',
    badge: 'Organic',
    color: '#6B8F71',
    bg: '#FAF8F2',
  },
  {
    name: 'Electronics',
    slug: 'electronics',
    tagline: 'Local electronics, accessories & home gadgets',
    badge: 'Verified',
    color: '#254336',
    bg: '#FAF8F2',
  },
  {
    name: 'Books & Stationery',
    slug: 'books-stationery',
    tagline: 'Notebooks, artisan paper goods & regional reads',
    badge: 'Handmade',
    color: '#D9A467',
    bg: '#FAF8F2',
  },
]

export const FALLBACK_SUBCATEGORIES = {
  'Flowers & Gifts': ['Bouquets', 'Potted Plants', 'Gift Hampers', 'Preserved Flowers', 'Greeting Cards'],
  'Handicrafts': ['Brassware', 'Pottery & Ceramics', 'Woodcrafts', 'Stone Carvings', 'Handmade Toys'],
  'Fashion': ['Sarees', 'Kurtas & Tunics', 'Handmade Jewelry', 'Scarves & Stoles', 'Footwear'],
  'Food & Sweets': ['Traditional Sweets', 'Savory Snacks', 'Spices & Masalas', 'Tea & Coffee', 'Pickles & Preserves'],
  'Home & Decor': ['Linens & Bedding', 'Lamps & Lighting', 'Wall Decor', 'Cushions & Throws', 'Kitchenware'],
  'Groceries': ['Cold-Pressed Oils', 'Grains & Millets', 'Organic Pulses', 'Raw Honey', 'Dry Fruits & Nuts'],
  'Beauty & Care': ['Herbal Soaps', 'Essential Oils', 'Hair Care', 'Face Cleansers', 'Ayurvedic Balms'],
  'Electronics': ['Audio & Headphones', 'Cables & Chargers', 'Smart Gadgets', 'Lighting Accessories', 'Phone Accessories'],
  'Books & Stationery': ['Handmade Journals', 'Regional Literature', 'Artisan Pens', 'Bookmarks', 'Desk Organizers'],
}
