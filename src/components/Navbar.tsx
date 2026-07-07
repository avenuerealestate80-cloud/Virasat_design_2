import { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Menu, X, Phone, Heart, Scale, Calculator, FileText, MapPin, ChevronDown } from 'lucide-react';
import { useAuth } from '../lib/auth';
import { useCompare } from '../lib/compare';

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [toolsOpen, setToolsOpen] = useState(false);
  const location = useLocation();
  const { user, signOut } = useAuth();
  const { compareIds } = useCompare();

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    setIsOpen(false);
    setToolsOpen(false);
  }, [location]);

  const isActive = (path: string) => location.pathname === path;
  const isActivePrefix = (prefix: string) => location.pathname.startsWith(prefix);

  const navLinks = [
    { to: '/', label: 'Home' },
    { to: '/projects', label: 'Projects' },
    { to: '/localities', label: 'Localities' },
    { to: '/blog', label: 'Blog' },
    { to: '/about', label: 'About' },
    { to: '/contact', label: 'Contact' },
  ];

  return (
    <nav
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        scrolled
          ? 'bg-white/95 backdrop-blur-md shadow-sm'
          : 'bg-transparent'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-18 md:h-20">
          <Link to="/" className="flex items-center gap-2 shrink-0">
            <div className={`w-10 h-10 rounded-lg flex items-center justify-center transition-colors ${scrolled ? 'bg-brand-800' : 'bg-white/20 backdrop-blur-sm'}`}>
              <span className={`font-serif font-bold text-lg ${scrolled ? 'text-gold-400' : 'text-white'}`}>V</span>
            </div>
            <span className={`font-serif text-xl md:text-2xl font-bold tracking-tight transition-colors ${scrolled ? 'text-brand-900' : 'text-white'}`}>
              Virasat<span className="font-light">Realty</span>
            </span>
          </Link>

          <div className="hidden lg:flex items-center gap-6">
            {navLinks.map((link) => (
              <Link
                key={link.to}
                to={link.to}
                className={`text-sm font-medium tracking-wide transition-colors relative group ${
                  isActive(link.to)
                    ? scrolled ? 'text-brand-800' : 'text-gold-300'
                    : scrolled ? 'text-brand-600 hover:text-brand-900' : 'text-white/80 hover:text-white'
                }`}
              >
                {link.label}
                <span
                  className={`absolute -bottom-1 left-0 h-0.5 transition-all duration-300 ${
                    isActive(link.to) ? 'w-full' : 'w-0 group-hover:w-full'
                  } ${scrolled ? 'bg-brand-800' : 'bg-gold-400'}`}
                />
              </Link>
            ))}

            {/* Tools dropdown */}
            <div className="relative">
              <button
                onClick={() => setToolsOpen(!toolsOpen)}
                onBlur={() => setTimeout(() => setToolsOpen(false), 150)}
                className={`flex items-center gap-1 text-sm font-medium tracking-wide transition-colors ${
                  scrolled ? 'text-brand-600 hover:text-brand-900' : 'text-white/80 hover:text-white'
                } ${isActivePrefix('/tools') || isActive('/compare') ? (scrolled ? 'text-brand-800' : 'text-gold-300') : ''}`}
              >
                Tools
                <ChevronDown className={`w-3.5 h-3.5 transition-transform ${toolsOpen ? 'rotate-180' : ''}`} />
              </button>
              {toolsOpen && (
                <div className="absolute top-full right-0 mt-2 w-56 bg-white rounded-xl shadow-xl border border-brand-100 py-2">
                  <Link to="/tools" className="flex items-center gap-3 px-4 py-2.5 text-sm text-brand-700 hover:bg-brand-50 transition-colors">
                    <Calculator className="w-4 h-4 text-gold-500" /> EMI & ROI Calculators
                  </Link>
                  <Link to="/compare" className="flex items-center gap-3 px-4 py-2.5 text-sm text-brand-700 hover:bg-brand-50 transition-colors">
                    <Scale className="w-4 h-4 text-gold-500" /> Compare Properties
                    {compareIds.length > 0 && (
                      <span className="ml-auto bg-brand-800 text-white text-xs px-1.5 py-0.5 rounded-full">{compareIds.length}</span>
                    )}
                  </Link>
                  <Link to="/blog" className="flex items-center gap-3 px-4 py-2.5 text-sm text-brand-700 hover:bg-brand-50 transition-colors">
                    <FileText className="w-4 h-4 text-gold-500" /> Buying Guides
                  </Link>
                  <Link to="/localities" className="flex items-center gap-3 px-4 py-2.5 text-sm text-brand-700 hover:bg-brand-50 transition-colors">
                    <MapPin className="w-4 h-4 text-gold-500" /> Locality Guides
                  </Link>
                </div>
              )}
            </div>

            {/* Favorites */}
            <Link
              to="/favorites"
              className={`flex items-center gap-1.5 text-sm font-medium transition-colors relative ${
                isActive('/favorites')
                  ? scrolled ? 'text-brand-800' : 'text-gold-300'
                  : scrolled ? 'text-brand-600 hover:text-brand-900' : 'text-white/80 hover:text-white'
              }`}
            >
              <Heart className="w-4 h-4" />
            </Link>

            {/* Auth */}
            {user ? (
              <button
                onClick={signOut}
                className="text-sm font-medium text-brand-600 hover:text-brand-900 transition-colors"
              >
                Sign Out
              </button>
            ) : (
              <Link
                to="/favorites"
                className={`text-sm font-medium transition-colors ${
                  scrolled ? 'text-brand-600 hover:text-brand-900' : 'text-white/80 hover:text-white'
                }`}
              >
                Sign In
              </Link>
            )}

            <a
              href="tel:+917015714787"
              className={`flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium transition-all ${
                scrolled
                  ? 'bg-brand-800 text-white hover:bg-brand-900'
                  : 'bg-white/20 backdrop-blur-sm text-white hover:bg-white/30'
              }`}
            >
              <Phone size={16} />
              <span className="hidden xl:inline">+91 70157 14787</span>
            </a>
          </div>

          <button
            onClick={() => setIsOpen(!isOpen)}
            className={`lg:hidden p-2 rounded-lg transition-colors ${
              scrolled ? 'text-brand-800 hover:bg-brand-50' : 'text-white hover:bg-white/10'
            }`}
          >
            {isOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </div>

      {isOpen && (
        <div className="lg:hidden bg-white border-t border-brand-100 shadow-lg max-h-[80vh] overflow-y-auto">
          <div className="px-4 py-4 space-y-1">
            {navLinks.map((link) => (
              <Link
                key={link.to}
                to={link.to}
                className={`block px-4 py-3 rounded-lg text-sm font-medium transition-colors ${
                  isActive(link.to)
                    ? 'bg-brand-50 text-brand-800'
                    : 'text-brand-600 hover:bg-brand-50 hover:text-brand-800'
                }`}
              >
                {link.label}
              </Link>
            ))}
            <div className="border-t border-brand-100 my-2" />
            <Link to="/tools" className="flex items-center gap-3 px-4 py-3 text-sm font-medium text-brand-600 hover:bg-brand-50 rounded-lg">
              <Calculator className="w-4 h-4" /> EMI & ROI Calculators
            </Link>
            <Link to="/compare" className="flex items-center gap-3 px-4 py-3 text-sm font-medium text-brand-600 hover:bg-brand-50 rounded-lg">
              <Scale className="w-4 h-4" /> Compare Properties
              {compareIds.length > 0 && (
                <span className="ml-auto bg-brand-800 text-white text-xs px-1.5 py-0.5 rounded-full">{compareIds.length}</span>
              )}
            </Link>
            <Link to="/favorites" className="flex items-center gap-3 px-4 py-3 text-sm font-medium text-brand-600 hover:bg-brand-50 rounded-lg">
              <Heart className="w-4 h-4" /> Favorites
            </Link>
            {user && (
              <button onClick={signOut} className="block w-full text-left px-4 py-3 text-sm font-medium text-brand-600 hover:bg-brand-50 rounded-lg">
                Sign Out
              </button>
            )}
            <a
              href="tel:+917015714787"
              className="flex items-center gap-2 px-4 py-3 text-sm font-medium text-brand-600 hover:bg-brand-50 rounded-lg"
            >
              <Phone size={16} />
              +91 70157 14787
            </a>
          </div>
        </div>
      )}
    </nav>
  );
}
