import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { LoaderCircle, Menu, Moon, Sun, X } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { LeadFlowBrand } from './LeadFlowBrand';
import { GoogleIcon } from './GoogleIcon';
import { useGoogleSignInOverlay } from '../../hooks/useGoogleSignInOverlay';
import { GoogleSignInOverlay } from './GoogleSignInOverlay';

interface NavbarProps {
  theme?: 'dark' | 'light';
  onToggleTheme?: () => void;
}

const publicLinks = [
  { to: '/#features', label: 'Features' },
  { to: '/#how-it-works', label: 'How It Works' },
  { to: '/#pricing', label: 'Pricing' },
];

export const Navbar = ({ theme = 'dark', onToggleTheme }: NavbarProps) => {
  const { loginWithGoogle, googleSigningIn } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const navigate = useNavigate();
  const toggleLabel = `Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`;
  const { showOverlay, waitStage, message, cancel } = useGoogleSignInOverlay(googleSigningIn);

  const handleLoginWithGoogle = () => {
    void loginWithGoogle();
  };

  return <header className="sticky top-0 z-50 border-b border-[#2a2d3a] bg-[#13151f]">
    <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
      <div className="flex h-14 items-center justify-between">
        <button onClick={() => navigate('/')} className="flex cursor-pointer items-center gap-2 focus:outline-none" aria-label="LeadFlow home"><LeadFlowBrand /></button>
        <nav aria-label="Main navigation" className="hidden items-center gap-6 md:flex">
          {publicLinks.map((link) => <Link key={link.to} to={link.to} className="cursor-pointer text-sm text-slate-400 transition-colors hover:text-slate-100">{link.label}</Link>)}
        </nav>
        <div className="hidden items-center gap-3 md:flex">
          {onToggleTheme && <button onClick={onToggleTheme} className="flex cursor-pointer items-center justify-center rounded-md border border-[#2a2d3a] p-1.5 text-slate-400 transition-colors hover:bg-[#1e2130] hover:text-slate-100" aria-label={toggleLabel} title={toggleLabel}>{theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}</button>}
          <button type="button" onClick={handleLoginWithGoogle} disabled={googleSigningIn} className="flex cursor-pointer items-center gap-2 rounded-md bg-indigo-600 px-4 py-1.5 text-sm font-medium text-white transition-colors hover:bg-indigo-500 disabled:cursor-not-allowed disabled:opacity-70">{googleSigningIn ? <LoaderCircle className="h-4 w-4 animate-spin motion-reduce:animate-none" /> : <GoogleIcon />}{googleSigningIn ? 'Signing in...' : 'Connect with Google'}</button>
        </div>
        <button className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-[#1e2130] md:hidden" onClick={() => setMobileOpen((open) => !open)} aria-label={mobileOpen ? 'Close menu' : 'Open menu'} aria-expanded={mobileOpen} aria-controls="public-mobile-menu">
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>
    </div>
    {mobileOpen && <div id="public-mobile-menu" className="border-t border-[#2a2d3a] bg-[#13151f] px-4 py-3 shadow-lg md:hidden">
      <nav aria-label="Mobile navigation" className="space-y-1">
        {publicLinks.map((link) => <Link key={link.to} to={link.to} onClick={() => setMobileOpen(false)} className="flex min-h-11 items-center rounded-lg px-3 text-sm font-medium text-slate-400 transition-colors hover:bg-[#1e2130] hover:text-slate-100">{link.label}</Link>)}
      </nav>
      <div className="mt-3 flex flex-col gap-2 border-t border-[#2a2d3a] pt-3">
        {onToggleTheme && <button onClick={onToggleTheme} className="flex min-h-11 cursor-pointer items-center gap-3 rounded-lg border border-[#2a2d3a] px-3 text-sm font-medium text-slate-300 transition-colors hover:bg-[#1e2130]" aria-label={toggleLabel}>{theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}Switch to {theme === 'dark' ? 'Light' : 'Dark'} mode</button>}
        <button type="button" onClick={handleLoginWithGoogle} disabled={googleSigningIn} className="flex min-h-11 items-center justify-center gap-2 rounded-lg bg-indigo-600 px-4 text-sm font-medium text-white transition-colors hover:bg-indigo-500 disabled:cursor-not-allowed disabled:opacity-70">{googleSigningIn ? <LoaderCircle className="h-4 w-4 animate-spin motion-reduce:animate-none" /> : <GoogleIcon />}{googleSigningIn ? 'Signing in...' : 'Connect with Google'}</button>
      </div>
    </div>}
    <GoogleSignInOverlay
      isOpen={showOverlay}
      message={message}
      onCancel={cancel}
      waitStage={waitStage}
    />
  </header>;
};
