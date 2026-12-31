import { useState } from 'react';
import { listingPhotos } from '@/lib/images';

export function useListingGallery(sources: unknown) {
  const [failed, setFailed] = useState<string[]>([]);
  const [index, setCurrentImageIndex] = useState(0);
  const images = listingPhotos(sources).filter(url => !failed.includes(url));
  const currentImageIndex = index < images.length ? index : 0;
  const skip = (url: string) => setFailed(prev => prev.includes(url) ? prev : [...prev, url]);
  return { images, currentImageIndex, setCurrentImageIndex, skip };
}
