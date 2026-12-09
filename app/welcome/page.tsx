import React from 'react';
import { WelcomeHeader } from '@/components/welcome/WelcomeHeader';
import { HeroSection } from '@/components/welcome/HeroSection';
import { StatsSection } from '@/components/welcome/StatsSection';
import { FeaturesSection } from '@/components/welcome/FeaturesSection';
import { WelcomeFooter } from '@/components/welcome/WelcomeFooter';

export default function WelcomePage() {
  return (
    <div className="flex min-h-screen flex-col bg-white font-sans">
      <WelcomeHeader />
      <main className="flex-1">
        <HeroSection />
        <StatsSection />
        <FeaturesSection />
      </main>
      <WelcomeFooter />
    </div>
  );
}
