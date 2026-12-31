import React from 'react';
import { LogOut } from 'lucide-react';
import { UserProfile } from '../../types';

interface NavbarProps {
  activeTab: 'home' | 'practice' | 'dashboard';
  setActiveTab: (tab: 'home' | 'practice' | 'dashboard') => void;
  onOpenAuth: () => void;
  user: UserProfile | null;
  onLogout: () => void;
  onStartPractice: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeTab,
  setActiveTab,
  onOpenAuth,
  user,
  onLogout,
  onStartPractice,
}) => {
  return (
    <header className="sticky top-0 z-50 w-full bg-[#FAFAFA]/90 backdrop-blur-md border-b border-[#E4E4E7]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        
        {/* Brand Logo */}
        <button
          onClick={() => setActiveTab('home')}
          className="flex items-center gap-2 focus:outline-none"
        >
          <span className="text-xl font-bold tracking-tight text-[#18181B]">
            SpeakSphere
          </span>
        </button>

        {/* Navigation Tabs */}
        <nav className="hidden md:flex items-center gap-6">
          <button
            onClick={() => setActiveTab('home')}
            className={`text-sm font-medium transition-colors ${
              activeTab === 'home'
                ? 'text-[#18181B] font-semibold'
                : 'text-[#71717A] hover:text-[#18181B]'
            }`}
          >
            Overview
          </button>

          <button
            onClick={() => setActiveTab('practice')}
            className={`text-sm font-medium transition-colors ${
              activeTab === 'practice'
                ? 'text-[#18181B] font-semibold'
                : 'text-[#71717A] hover:text-[#18181B]'
            }`}
          >
            Practice Modes
          </button>

          <button
            onClick={() => setActiveTab('dashboard')}
            className={`text-sm font-medium transition-colors ${
              activeTab === 'dashboard'
                ? 'text-[#18181B] font-semibold'
                : 'text-[#71717A] hover:text-[#18181B]'
            }`}
          >
            Progress
          </button>
        </nav>

        {/* Actions */}
        <div className="flex items-center gap-3">
          {user ? (
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-[#F4F4F5] border border-[#E4E4E7] flex items-center justify-center text-[#18181B] font-bold text-xs">
                {user.name.charAt(0).toUpperCase()}
              </div>
              <span className="hidden lg:inline text-xs font-medium text-[#18181B] max-w-[100px] truncate">
                {user.name}
              </span>

              <button
                onClick={onLogout}
                title="Log Out"
                className="p-1.5 rounded-lg text-[#71717A] hover:text-[#18181B] hover:bg-[#F4F4F5] transition-colors"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <button
              onClick={onOpenAuth}
              className="text-sm font-medium text-[#18181B] hover:text-[#71717A] transition"
            >
              Sign in
            </button>
          )}

          <button
            onClick={onStartPractice}
            className="px-4 py-2 rounded-lg font-medium text-xs btn-primary"
          >
            Start Practice
          </button>
        </div>

      </div>
    </header>
  );
};
