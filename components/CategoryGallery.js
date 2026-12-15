// components/CategoryGallery.js — all photos of one category.
import React from 'react';
import PhotoGallery from './PhotoGallery';
import { usePhotos } from '../lib/photos';

export default function CategoryGallery({ slug }) {
  const { photos, status } = usePhotos(slug);
  return <PhotoGallery photos={photos} status={status} />;
}
