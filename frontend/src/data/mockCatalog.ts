export interface MockCategory {
  id: string;
  name: string;
  slug: string;
  description: string;
  image: string;
}

export interface MockProduct {
  id: string;
  name: string;
  slug: string;
  sku: string;
  price: number;
  comparePrice?: number;
  images: string[];
  metalType: string;
  categoryId: string;
  categoryName: string;
  averageRating: number;
  reviewsCount: number;
  featured?: boolean;
  description: string;
  gemstone: string;
  purity: string;
  weight: number;
  inventory: {
    quantity: number;
    reserved: number;
  };
  highlights: string[];
  tags: string[];
  care: string;
  certification: string;
}

export interface MockReview {
  id: string;
  productId: string;
  author: string;
  rating: number;
  title: string;
  comment: string;
  createdAt: string;
}

export interface MockOrder {
  id: string;
  orderNumber: string;
  status: 'PENDING' | 'CONFIRMED' | 'PROCESSING' | 'SHIPPED' | 'DELIVERED';
  total: number;
  createdAt: string;
  items: { productId: string; name: string; quantity: number; price: number; image: string }[];
  shippingAddress: {
    street: string;
    city: string;
    state: string;
    zipCode: string;
    country: string;
  };
}

export interface MockUser {
  id: string;
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  role: 'CUSTOMER' | 'ADMIN' | 'SUPER_ADMIN';
  isEmailVerified: boolean;
}

const ringImage = 'https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?auto=format&fit=crop&w=1600&q=80';
const necklaceImage = 'https://images.unsplash.com/photo-1611652022419-a9419f74343d?auto=format&fit=crop&w=1600&q=80';
const earringsImage = 'https://images.unsplash.com/photo-1617038220319-276d3cfab638?auto=format&fit=crop&w=1600&q=80';
const braceletImage = 'https://images.unsplash.com/photo-1617030757568-3b2f2d09f2b8?auto=format&fit=crop&w=1600&q=80';
const watchImage = 'https://images.unsplash.com/photo-1523170335258-f5ed11844a49?auto=format&fit=crop&w=1600&q=80';
const pendantImage = 'https://images.unsplash.com/photo-1617033473120-8f7d2a5f56af?auto=format&fit=crop&w=1600&q=80';
const bangleImage = 'https://images.unsplash.com/photo-1617032124600-8b4d8d5f0d11?auto=format&fit=crop&w=1600&q=80';

export const mockCategories: MockCategory[] = [
  {
    id: 'cat-rings',
    name: 'Rings',
    slug: 'rings',
    description: 'Bridal, cocktail, and signature diamond silhouettes.',
    image: ringImage,
  },
  {
    id: 'cat-necklaces',
    name: 'Necklaces',
    slug: 'necklaces',
    description: 'Layered statements and heirloom pendants.',
    image: necklaceImage,
  },
  {
    id: 'cat-earrings',
    name: 'Earrings',
    slug: 'earrings',
    description: 'Drops, hoops, and luminous day-to-night pairs.',
    image: earringsImage,
  },
  {
    id: 'cat-bracelets',
    name: 'Bracelets',
    slug: 'bracelets',
    description: 'Refined bangles and stackable wristwear.',
    image: braceletImage,
  },
];

export const mockProducts: MockProduct[] = [
  {
    id: 'sample-1',
    name: 'Celestial Diamond Ring',
    slug: 'celestial-diamond-ring',
    sku: 'AG-RNG-1001',
    price: 4999,
    comparePrice: 5499,
    images: [ringImage, pendantImage],
    metalType: 'White Gold',
    categoryId: 'cat-rings',
    categoryName: 'Rings',
    averageRating: 4.9,
    reviewsCount: 128,
    featured: true,
    description: 'A modern bridal icon with a brilliant-cut center stone, pavé shoulders, and a luminous white-gold finish.',
    gemstone: 'Ethically sourced diamond',
    purity: '18K',
    weight: 4.2,
    inventory: { quantity: 18, reserved: 2 },
    highlights: ['Bridal-ready setting', 'Certified stones', 'Free resizing'],
    tags: ['luxury', 'diamond', 'bridal', 'signature'],
    care: 'Store separately and polish with a microfiber cloth after wear.',
    certification: 'GIA certified',
  },
  {
    id: 'sample-2',
    name: 'Empress Sapphire Necklace',
    slug: 'empress-sapphire-necklace',
    sku: 'AG-NCK-1002',
    price: 8750,
    images: [necklaceImage, ringImage],
    metalType: 'Platinum',
    categoryId: 'cat-necklaces',
    categoryName: 'Necklaces',
    averageRating: 4.8,
    reviewsCount: 84,
    featured: true,
    description: 'An elegant platinum necklace centered with a deep sapphire that catches light from every angle.',
    gemstone: 'Royal blue sapphire',
    purity: '950 Platinum',
    weight: 7.6,
    inventory: { quantity: 12, reserved: 1 },
    highlights: ['Hand-set stones', 'Heirloom quality', 'Presentation box included'],
    tags: ['sapphire', 'platinum', 'statement', 'fine jewelry'],
    care: 'Avoid perfume contact and clean with lukewarm water only.',
    certification: 'Hallmarked',
  },
  {
    id: 'sample-3',
    name: 'Aurora Pearl Earrings',
    slug: 'aurora-pearl-earrings',
    sku: 'AG-EAR-1003',
    price: 2890,
    images: [earringsImage, braceletImage],
    metalType: 'Rose Gold',
    categoryId: 'cat-earrings',
    categoryName: 'Earrings',
    averageRating: 4.7,
    reviewsCount: 64,
    featured: true,
    description: 'Pearl drops with a rose-gold glow designed to elevate evenings and celebrations.',
    gemstone: 'Akoya pearl',
    purity: '18K',
    weight: 3.1,
    inventory: { quantity: 25, reserved: 4 },
    highlights: ['Lightweight wear', 'Nickel-free', 'Gift-ready packaging'],
    tags: ['pearl', 'earrings', 'rose gold', 'minimal'],
    care: 'Keep pearls away from moisture and store in the provided pouch.',
    certification: 'Authenticity certificate',
  },
  {
    id: 'sample-4',
    name: 'Luxe Tennis Bracelet',
    slug: 'luxe-tennis-bracelet',
    sku: 'AG-BRC-1004',
    price: 1290,
    comparePrice: 1490,
    images: [braceletImage, ringImage],
    metalType: 'Gold',
    categoryId: 'cat-bracelets',
    categoryName: 'Bracelets',
    averageRating: 4.6,
    reviewsCount: 52,
    description: 'A versatile gold tennis bracelet with finely matched stones and a secure clasp.',
    gemstone: 'Cubic zirconia',
    purity: '14K',
    weight: 5.4,
    inventory: { quantity: 30, reserved: 7 },
    highlights: ['Secure clasp', 'Stackable fit', 'Everyday luxury'],
    tags: ['bracelet', 'gold', 'tennis', 'stackable'],
    care: 'Remove before exercise and wipe after each wear.',
    certification: 'Luxury finish',
  },
  {
    id: 'sample-5',
    name: 'Timeless Chronograph',
    slug: 'timeless-chronograph',
    sku: 'AG-WAT-1005',
    price: 499,
    comparePrice: 649,
    images: [watchImage, ringImage],
    metalType: 'Steel',
    categoryId: 'cat-bracelets',
    categoryName: 'Luxury Accessories',
    averageRating: 4.4,
    reviewsCount: 33,
    description: 'A minimalist chronograph with clean lines and a polished steel finish.',
    gemstone: 'N/A',
    purity: '316L Steel',
    weight: 82,
    inventory: { quantity: 40, reserved: 3 },
    highlights: ['Scratch resistant', 'Water resistant', 'Precision movement'],
    tags: ['watch', 'chronograph', 'steel', 'accessory'],
    care: 'Avoid magnetic fields and service annually.',
    certification: 'Quartz movement',
  },
  {
    id: 'sample-6',
    name: 'Sunlit Pendant Necklace',
    slug: 'sunlit-pendant-necklace',
    sku: 'AG-NCK-1006',
    price: 3480,
    images: [pendantImage, necklaceImage],
    metalType: 'Yellow Gold',
    categoryId: 'cat-necklaces',
    categoryName: 'Necklaces',
    averageRating: 4.9,
    reviewsCount: 71,
    featured: true,
    description: 'A warm gold pendant designed to layer beautifully or stand elegantly on its own.',
    gemstone: 'Champagne diamond',
    purity: '18K',
    weight: 4.8,
    inventory: { quantity: 16, reserved: 1 },
    highlights: ['Layering friendly', 'Chain adjuster', 'Everyday statement'],
    tags: ['pendant', 'gold', 'layering', 'signature'],
    care: 'Gently polish the chain and store flat to avoid tangling.',
    certification: 'Certified stone',
  },
  {
    id: 'sample-7',
    name: 'Auric Bangle Set',
    slug: 'auric-bangle-set',
    sku: 'AG-BRC-1007',
    price: 2190,
    images: [bangleImage, braceletImage],
    metalType: 'Rose Gold',
    categoryId: 'cat-bracelets',
    categoryName: 'Bracelets',
    averageRating: 4.5,
    reviewsCount: 41,
    description: 'A refined bangle duo with a smooth profile and soft rose-gold warmth.',
    gemstone: 'Accent crystals',
    purity: '18K',
    weight: 6.3,
    inventory: { quantity: 22, reserved: 2 },
    highlights: ['Stackable', 'Premium polish', 'Gift set'],
    tags: ['bangle', 'rose gold', 'stacking', 'gift'],
    care: 'Use a soft cloth and keep away from abrasive surfaces.',
    certification: 'Inspected quality',
  },
  {
    id: 'sample-8',
    name: 'Moonlight Halo Earrings',
    slug: 'moonlight-halo-earrings',
    sku: 'AG-EAR-1008',
    price: 1840,
    images: [earringsImage, pendantImage],
    metalType: 'White Gold',
    categoryId: 'cat-earrings',
    categoryName: 'Earrings',
    averageRating: 4.8,
    reviewsCount: 58,
    description: 'A radiant halo earring that frames the face with a cool, polished glow.',
    gemstone: 'Moissanite',
    purity: '14K',
    weight: 2.7,
    inventory: { quantity: 19, reserved: 1 },
    highlights: ['Formal wear', 'Lightweight comfort', 'Brilliant sparkle'],
    tags: ['earrings', 'halo', 'white gold', 'sparkle'],
    care: 'Clean with a soft jewelry cloth after wear.',
    certification: 'Premium finish',
  },
];

export const mockReviews: MockReview[] = [
  {
    id: 'rev-1',
    productId: 'sample-1',
    author: 'Nadia S.',
    rating: 5,
    title: 'Perfect bridal ring',
    comment: 'The finish is even more refined in person and the packaging feels genuinely luxury.',
    createdAt: '2026-05-12T10:00:00.000Z',
  },
  {
    id: 'rev-2',
    productId: 'sample-1',
    author: 'Aman K.',
    rating: 5,
    title: 'Excellent sparkle',
    comment: 'The stone catches light beautifully and the resizing process was smooth.',
    createdAt: '2026-05-20T10:00:00.000Z',
  },
  {
    id: 'rev-3',
    productId: 'sample-2',
    author: 'Sophia L.',
    rating: 5,
    title: 'Statement piece',
    comment: 'I wore this to a gala and received compliments all night.',
    createdAt: '2026-05-22T10:00:00.000Z',
  },
  {
    id: 'rev-4',
    productId: 'sample-3',
    author: 'Mira D.',
    rating: 4,
    title: 'Elegant and light',
    comment: 'These earrings are comfortable for long events and the pearl tone is gorgeous.',
    createdAt: '2026-05-25T10:00:00.000Z',
  },
  {
    id: 'rev-5',
    productId: 'sample-6',
    author: 'Jules P.',
    rating: 5,
    title: 'Daily signature',
    comment: 'The pendant is subtle enough for daily wear but still feels special.',
    createdAt: '2026-05-28T10:00:00.000Z',
  },
];

export const mockUsers: MockUser[] = [
  {
    id: 'user-admin-1',
    email: 'admin@auragems.com',
    password: 'Admin@123',
    firstName: 'Aura',
    lastName: 'Admin',
    role: 'SUPER_ADMIN',
    isEmailVerified: true,
  },
  {
    id: 'user-admin-2',
    email: 'manager@auragems.com',
    password: 'Admin@123',
    firstName: 'Maya',
    lastName: 'Manager',
    role: 'ADMIN',
    isEmailVerified: true,
  },
  {
    id: 'user-customer-1',
    email: 'customer@auragems.com',
    password: 'Customer@123',
    firstName: 'Aria',
    lastName: 'Stone',
    role: 'CUSTOMER',
    isEmailVerified: true,
  },
];

export const mockOrders: MockOrder[] = [
  {
    id: 'order-1001',
    orderNumber: 'AG-1001',
    status: 'SHIPPED',
    total: 8290,
    createdAt: '2026-05-29T09:15:00.000Z',
    items: [
      { productId: 'sample-2', name: 'Empress Sapphire Necklace', quantity: 1, price: 8750, image: necklaceImage },
    ],
    shippingAddress: {
      street: '18 Amber Lane',
      city: 'Dubai',
      state: 'DU',
      zipCode: '00000',
      country: 'UAE',
    },
  },
  {
    id: 'order-1002',
    orderNumber: 'AG-1002',
    status: 'PROCESSING',
    total: 4989,
    createdAt: '2026-06-02T13:30:00.000Z',
    items: [
      { productId: 'sample-1', name: 'Celestial Diamond Ring', quantity: 1, price: 4999, image: ringImage },
    ],
    shippingAddress: {
      street: '52 Pearl Street',
      city: 'London',
      state: 'LDN',
      zipCode: 'E1 6AN',
      country: 'UK',
    },
  },
  {
    id: 'order-1003',
    orderNumber: 'AG-1003',
    status: 'DELIVERED',
    total: 2890,
    createdAt: '2026-06-05T16:20:00.000Z',
    items: [
      { productId: 'sample-3', name: 'Aurora Pearl Earrings', quantity: 1, price: 2890, image: earringsImage },
    ],
    shippingAddress: {
      street: '9 Orchard Avenue',
      city: 'Singapore',
      state: 'SG',
      zipCode: '238801',
      country: 'SG',
    },
  },
];

export const mockDashboard = {
  totalRevenue: 186420,
  totalOrders: 318,
  revenueChart: [
    { date: 'Mon', revenue: 9000, orders: 14 },
    { date: 'Tue', revenue: 12000, orders: 18 },
    { date: 'Wed', revenue: 15000, orders: 20 },
    { date: 'Thu', revenue: 11000, orders: 16 },
    { date: 'Fri', revenue: 18200, orders: 28 },
    { date: 'Sat', revenue: 22000, orders: 34 },
    { date: 'Sun', revenue: 19500, orders: 30 },
  ],
  eventBreakdown: [
    { type: 'order.created', _count: 142 },
    { type: 'order.completed', _count: 118 },
    { type: 'product.view', _count: 582 },
  ],
  recentActivity: [
    { id: 'evt-1', type: 'order.completed', createdAt: '2026-06-08T12:30:00.000Z' },
    { id: 'evt-2', type: 'product.view', createdAt: '2026-06-08T11:12:00.000Z' },
  ],
};

export const mockGoldPrice = 84.75;

export const mockCoupons: Record<string, number> = {
  AURA10: 0.1,
  GEM15: 0.15,
  LUXE20: 0.2,
};

export const findProductById = (id: string) => mockProducts.find((product) => product.id === id);
export const findProductBySlug = (slug: string) => mockProducts.find((product) => product.slug === slug);

export const getRecommendedProducts = (productId?: string) => {
  const selected = productId ? findProductById(productId) : undefined;
  const categoryId = selected?.categoryId;
  return mockProducts
    .filter((product) => product.id !== productId)
    .sort((left, right) => {
      const leftScore = (left.featured ? 2 : 0) + (left.categoryId === categoryId ? 3 : 0) + left.averageRating;
      const rightScore = (right.featured ? 2 : 0) + (right.categoryId === categoryId ? 3 : 0) + right.averageRating;
      return rightScore - leftScore;
    });
};

export const getReviewsForProduct = (productId: string) => {
  const reviews = mockReviews.filter((review) => review.productId === productId);
  const averageRating =
    reviews.length === 0 ? 0 : reviews.reduce((sum, review) => sum + review.rating, 0) / reviews.length;
  return { reviews, averageRating };
};

export const getWishlistIds = () => {
  try {
    const raw = localStorage.getItem('aura-wishlist');
    return raw ? (JSON.parse(raw) as string[]) : [];
  } catch {
    return [];
  }
};

export const setWishlistIds = (ids: string[]) => {
  localStorage.setItem('aura-wishlist', JSON.stringify(ids));
};

export type StoredUser = Omit<MockUser, 'password'>;

export const getStoredSessionUser = () => {
  try {
    const raw = localStorage.getItem('aura-session-user');
    return raw ? (JSON.parse(raw) as StoredUser) : null;
  } catch {
    return null;
  }
};

export const setStoredSessionUser = (user: StoredUser | null) => {
  if (!user) {
    localStorage.removeItem('aura-session-user');
    return;
  }
  localStorage.setItem('aura-session-user', JSON.stringify(user));
};

export const getStoredOrders = () => {
  try {
    const raw = localStorage.getItem('aura-orders');
    return raw ? (JSON.parse(raw) as MockOrder[]) : [...mockOrders];
  } catch {
    return [...mockOrders];
  }
};

export const setStoredOrders = (orders: MockOrder[]) => {
  localStorage.setItem('aura-orders', JSON.stringify(orders));
};

export const slugifyRole = (role?: string) => (role ? role.toLowerCase().replace(/_/g, ' ') : 'customer');
