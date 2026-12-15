// pages/athletics.js — photos managed in /admin, stored in Supabase
import React from 'react';
import PhotoGallery from '../components/PhotoGallery';
import { usePhotos } from '../lib/photos';

export default function AthleticsPage() {
  const { photos, status } = usePhotos('athletics');
  return <PhotoGallery photos={photos} status={status} />;
}
