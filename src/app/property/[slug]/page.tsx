import React from 'react';
import PropertyDetailClient from '@/components/property/PropertyDetailClient';

interface PropertyDetailPageProps {
  params: Promise<{ slug: string }>;
}

export default async function PropertyDetailPage({ params }: PropertyDetailPageProps) {
  const { slug } = await params;
  return <PropertyDetailClient slug={slug} />;
}
