// Single source of truth for media paths. Files live in frontend/public/images/<folder>/ & frontend/public/videos/.
export const IMG = {
  product: (id: string) => `/images/products/${id}.jpg`,
  occasion: (id: string) => `/images/occasions/${id}.jpg`,
  avatar: (n: number) => `/images/avatars/${n}.svg`,
  catering: (id: string) => `/images/catering/${id}.jpg`,
  process: (n: number) => `/images/process/${n}.jpg`,
  hero: '/images/hero/hero.jpg',
  about: '/images/about/kitchen.jpg',
  atelierCaramel: '/images/bg/atelier-caramel.jpg',
  atelierMarble: '/images/bg/atelier-marble.jpg',
  atelierVideo: '/videos/atelier.mp4',
} as const;
