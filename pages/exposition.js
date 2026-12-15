// pages/exposition.js — photos managed in /admin, stored in Supabase
import React from 'react';
import PhotoGallery from '../components/PhotoGallery';
import { usePhotos } from '../lib/photos';

export default function ExpositionPage() {
  const { photos, status } = usePhotos('exposition');
  return <PhotoGallery photos={photos} status={status} />;
}
