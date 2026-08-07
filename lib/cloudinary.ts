/**
 * Cloudinary Helper & Media Storage Module
 * 
 * Provides Cloudinary image hosting, CDN transformations, and image upload capabilities.
 */

export interface CloudinaryMediaItem {
  id: string;
  title: string;
  category: 'campus' | 'labs' | 'universities' | 'events' | 'certificates';
  url: string;
  publicId?: string;
  caption?: string;
  uploadedAt: string;
}

// Default Cloudinary-hosted / high-definition CDN media items for Angel Institute
export const DEFAULT_CAMPUS_MEDIA: CloudinaryMediaItem[] = [
  {
    id: 'media-1',
    title: 'Main Academic Campus & Admin Block',
    category: 'campus',
    url: 'https://images.unsplash.com/photo-1562774053-701939374585?auto=format&fit=crop&q=80&w=1200',
    caption: 'Modern Wi-Fi enabled academic campus with smart lecture halls and student support lounge.',
    uploadedAt: '2026-01-15',
  },
  {
    id: 'media-2',
    title: 'Advanced Medical & Nursing Skill Lab',
    category: 'labs',
    url: 'https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?auto=format&fit=crop&q=80&w=1200',
    caption: 'State-of-the-art anatomy models, clinical simulation units, and practical training facilities.',
    uploadedAt: '2026-01-20',
  },
  {
    id: 'media-3',
    title: 'Central Digital Library & Research Center',
    category: 'campus',
    url: 'https://images.unsplash.com/photo-1521587760476-6c12a4b040da?auto=format&fit=crop&q=80&w=1200',
    caption: 'Access to over 50,000+ national and international e-journals, reference books, and quiet study bays.',
    uploadedAt: '2026-02-01',
  },
  {
    id: 'media-4',
    title: 'Partner University Convocation & Excellence Award',
    category: 'universities',
    url: 'https://images.unsplash.com/photo-1523240795612-9a054b0db644?auto=format&fit=crop&q=80&w=1200',
    caption: 'Annual student graduation ceremony celebrating 500+ successful scholarship and placement achievements.',
    uploadedAt: '2026-02-10',
  },
  {
    id: 'media-5',
    title: 'Computer Science & Artificial Intelligence Lab',
    category: 'labs',
    url: 'https://images.unsplash.com/photo-1531482615713-2afd69097998?auto=format&fit=crop&q=80&w=1200',
    caption: 'High-performance computing workstations with cloud development suites and high-speed fiber internet.',
    uploadedAt: '2026-02-15',
  },
  {
    id: 'media-6',
    title: 'Student Education Loan & Welfare Counseling Seminar',
    category: 'events',
    url: 'https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?auto=format&fit=crop&q=80&w=1200',
    caption: 'Free career counseling session explaining West Bengal Student Credit Card and bank loan workflows.',
    uploadedAt: '2026-02-28',
  },
  {
    id: 'media-7',
    title: 'Government Registration & Recognition Certificate',
    category: 'certificates',
    url: 'https://images.unsplash.com/photo-1450133064473-71024230f91b?auto=format&fit=crop&q=80&w=1200',
    caption: 'Official welfare foundation registration under WB Society Act since 2012.',
    uploadedAt: '2026-03-01',
  },
  {
    id: 'media-8',
    title: 'Pharmacy & Analytical Research Laboratory',
    category: 'labs',
    url: 'https://images.unsplash.com/photo-1532187863486-abf9dbad1b69?auto=format&fit=crop&q=80&w=1200',
    caption: 'Fully equipped formulation chemistry lab and pharmaceutical analysis tools for B.Pharm and D.Pharm.',
    uploadedAt: '2026-03-05',
  },
];

const STORAGE_KEY_MEDIA = 'aierf_cloudinary_media_v1';

export const getStoredCloudinaryMedia = (): CloudinaryMediaItem[] => {
  if (typeof window === 'undefined') return DEFAULT_CAMPUS_MEDIA;
  try {
    const item = localStorage.getItem(STORAGE_KEY_MEDIA);
    if (!item) {
      localStorage.setItem(STORAGE_KEY_MEDIA, JSON.stringify(DEFAULT_CAMPUS_MEDIA));
      return DEFAULT_CAMPUS_MEDIA;
    }
    return JSON.parse(item);
  } catch (e) {
    console.error('Failed to load stored media:', e);
    return DEFAULT_CAMPUS_MEDIA;
  }
};

export const saveCloudinaryMediaItem = (newItem: Omit<CloudinaryMediaItem, 'id' | 'uploadedAt'>): CloudinaryMediaItem => {
  const current = getStoredCloudinaryMedia();
  const created: CloudinaryMediaItem = {
    ...newItem,
    id: `media_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
    uploadedAt: new Date().toISOString().split('T')[0],
  };
  const updated = [created, ...current];
  if (typeof window !== 'undefined') {
    localStorage.setItem(STORAGE_KEY_MEDIA, JSON.stringify(updated));
  }
  return created;
};

export const deleteCloudinaryMediaItem = (id: string): void => {
  const current = getStoredCloudinaryMedia();
  const updated = current.filter(item => item.id !== id);
  if (typeof window !== 'undefined') {
    localStorage.setItem(STORAGE_KEY_MEDIA, JSON.stringify(updated));
  }
};

/**
 * Constructs an optimized Cloudinary image CDN URL with optional parameters
 */
export const buildCloudinaryUrl = (
  urlOrPublicId: string,
  options?: { width?: number; height?: number; crop?: string; quality?: string }
): string => {
  if (!urlOrPublicId) return '';
  
  // If already a full URL
  if (urlOrPublicId.startsWith('http://') || urlOrPublicId.startsWith('https://')) {
    // If it's a Cloudinary URL, we can inject transformations if needed
    if (urlOrPublicId.includes('res.cloudinary.com')) {
      const { width = 800, quality = 'auto' } = options || {};
      return urlOrPublicId.replace('/upload/', `/upload/w_${width},q_${quality},f_auto/`);
    }
    return urlOrPublicId;
  }

  // If public ID, construct full Cloudinary URL using cloud name
  const cloudName = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME || 'angel-institute';
  const { width = 800, quality = 'auto' } = options || {};
  return `https://res.cloudinary.com/${cloudName}/image/upload/w_${width},q_${quality},f_auto/${urlOrPublicId}`;
};
