'use client';

import React, { useState } from 'react';
import { Navbar } from '../../components/Navbar';
import { Sidebar } from '../../components/Sidebar';

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex flex-col">
      <Navbar onToggleSidebar={() => setSidebarOpen(!sidebarOpen)} />
      <div className="flex flex-1 relative">
        <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
        {/* Responsive main wrapper:
            - lg:pl-64 accommodates the fixed 256px sidebar
            - Fluid horizontal & vertical padding scaling smoothly across resolutions
            - max-w-[1800px] allows full utilization of 1920px+ monitors without empty margins
        */}
        <main className="flex-1 lg:pl-64 w-full min-w-0 transition-all duration-150">
          <div className="w-full max-w-[1800px] mx-auto p-3 sm:p-4 md:p-5 lg:p-6">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}
