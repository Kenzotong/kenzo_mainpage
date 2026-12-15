// pages/index.js — photos managed in /admin, stored in Supabase
import React from 'react';
import PhotoGallery from '../components/PhotoGallery';
import { usePhotos } from '../lib/photos';

export default function HomePage() {
  const { photos, status } = usePhotos('home');
  return <PhotoGallery photos={photos} status={status} />;
}
