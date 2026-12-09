'use client';

import React from 'react';
import { Mail, Calendar, Building2, Users, Package, BarChart3 } from 'lucide-react';
import { FeatureCard } from '@/components/ui/FeatureCard';
import { ResponsivePageContainer, ResponsiveGrid } from '@/components/responsive';
import { useLanguage } from '@/hooks/useLanguage';

export function FeaturesSection() {
  const { t } = useLanguage();

  const features = [
    {
      key: 'postal',
      icon: <Mail className="h-5 w-5" />,
      title: t('welcome.featurePostalTitle'),
      description: t('welcome.featurePostalDesc'),
      accent: 'bg-primary-50 text-primary-600',
    },
    {
      key: 'leave',
      icon: <Calendar className="h-5 w-5" />,
      title: t('welcome.featureLeaveTitle'),
      description: t('welcome.featureLeaveDesc'),
      accent: 'bg-emerald-50 text-emerald-600',
    },
    {
      key: 'branch',
      icon: <Building2 className="h-5 w-5" />,
      title: t('welcome.featureBranchTitle'),
      description: t('welcome.featureBranchDesc'),
      accent: 'bg-violet-50 text-violet-600',
    },
    {
      key: 'staff',
      icon: <Users className="h-5 w-5" />,
      title: t('welcome.featureStaffTitle'),
      description: t('welcome.featureStaffDesc'),
      accent: 'bg-amber-50 text-amber-600',
    },
    {
      key: 'store',
      icon: <Package className="h-5 w-5" />,
      title: t('welcome.featureStoreTitle'),
      description: t('welcome.featureStoreDesc'),
      accent: 'bg-rose-50 text-rose-500',
      badge: t('welcome.badgeComingSoon'),
    },
    {
      key: 'project',
      icon: <BarChart3 className="h-5 w-5" />,
      title: t('welcome.featureProjectTitle'),
      description: t('welcome.featureProjectDesc'),
      accent: 'bg-cyan-50 text-cyan-600',
      badge: t('welcome.badgeComingSoon'),
    },
  ];

  return (
    <section id="features" className="w-full bg-slate-50 py-16 sm:py-20 lg:py-28">
      <ResponsivePageContainer maxWidth="fluid" padding="horizontal">

        {/* Section header */}
        <div className="mx-auto mb-10 sm:mb-14 max-w-2xl text-center">
          <p className="mb-2.5 sm:mb-3 text-[11px] font-bold uppercase tracking-widest text-primary-600">
            {t('welcome.featuresEyebrow')}
          </p>
          <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight text-slate-900">
            {t('welcome.featuresTitle')}
          </h2>
          <p className="mt-3 sm:mt-4 text-sm sm:text-base text-slate-500 leading-relaxed">
            {t('welcome.featuresSubtitle')}
          </p>
        </div>

        {/* Feature grid */}
        <ResponsiveGrid
          preset="threeCol"
          gap="normal"
          className="max-w-7xl mx-auto"
        >
          {features.map((f) => (
            <FeatureCard
              key={f.key}
              icon={f.icon}
              title={f.title}
              description={f.description}
              accent={f.accent}
              badge={f.badge}
            />
          ))}
        </ResponsiveGrid>

      </ResponsivePageContainer>
    </section>
  );
}
