import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  MapPin,
  Bed,
  Bath,
  Maximize,
  ArrowRight,
  Search,
  Loader2,
  SlidersHorizontal,
  X,
  Heart,
  Scale,
  BadgeCheck,
  ChevronDown,
  Home,
  Building2,
  Trees,
  Castle,
  PackageOpen,
  RotateCcw,
  LogIn,
  Map as MapIcon,
  LayoutGrid,
} from 'lucide-react';
import MapView from '../components/MapView';
import { supabase, type Property } from '../lib/supabase';
import { useCompare } from '../lib/compare';
import { useAuth } from '../lib/auth';

const FALLBACK_IMG =
  'https://images.pexels.com/photos/323780/pexels-photo-323780.jpeg?auto=compress&cs=tinysrgb&w=800&h=500&dpr=1';

// ── Types ──────────────────────────────────────────────────────
type PropertyType = 'all' | 'residential' | 'commercial' | 'plot' | 'villa';
type StatusFilter = 'all' | 'available' | 'sold out' | 'coming soon';
type SortOption = 'newest' | 'price-asc' | 'price-desc' | 'views';
type PriceRangeKey = 'all' | 'under-25l' | '25l-50l' | '50l-1cr' | 'above-1cr';

interface PriceRange {
  key: PriceRangeKey;
  label: string;
  min: number;
  max: number;
}

const PRICE_RANGES: PriceRange[] = [
  { key: 'all', label: 'Any Price', min: 0, max: Infinity },
  { key: 'under-25l', label: 'Under ₹25L', min: 0, max: 25_00_000 },
  { key: '25l-50l', label: '₹25L – ₹50L', min: 25_00_000, max: 50_00_000 },
  { key: '50l-1cr', label: '₹50L – ₹1Cr', min: 50_00_000, max: 1_00_00_000 },
  { key: 'above-1cr', label: 'Above ₹1Cr', min: 1_00_00_000, max: Infinity },
];

const TYPE_OPTIONS: { key: PropertyType; label: string; icon: typeof Home }[] = [
  { key: 'all', label: 'All Types', icon: Home },
  { key: 'residential', label: 'Residential', icon: Building2 },
  { key: 'commercial', label: 'Commercial', icon: Building2 },
  { key: 'plot', label: 'Plot', icon: Trees },
  { key: 'villa', label: 'Villa', icon: Castle },
];

const STATUS_OPTIONS: { key: StatusFilter; label: string }[] = [
  { key: 'all', label: 'All' },
  { key: 'available', label: 'Available' },
  { key: 'sold out', label: 'Sold Out' },
  { key: 'coming soon', label: 'Coming Soon' },
];

const SORT_OPTIONS: { key: SortOption; label: string }[] = [
  { key: 'newest', label: 'Newest' },
  { key: 'price-asc', label: 'Price: Low to High' },
  { key: 'price-desc', label: 'Price: High to Low' },
  { key: 'views', label: 'Most Viewed' },
];

const BEDROOM_OPTIONS = [1, 2, 3, 4] as const;

// ── Helpers ────────────────────────────────────────────────────
function formatPrice(p: Property): string {
  if (p.price_value) {
    if (p.price_value >= 1_00_00_000) return `₹${(p.price_value / 1_00_00_000).toFixed(2)} Cr`;
    if (p.price_value >= 1_00_000) return `₹${(p.price_value / 1_00_000).toFixed(2)} L`;
    return `₹${p.price_value.toLocaleString('en-IN')}`;
  }
  return p.price;
}

function formatPricePerSqft(p: Property): string {
  if (p.price_per_sqft !== null)
    return `₹${p.price_per_sqft.toLocaleString('en-IN')}/sqft`;
  if (p.price_value && p.area_value)
    return `₹${Math.round(p.price_value / p.area_value).toLocaleString('en-IN')}/sqft`;
  return '—';
}

function statusBadgeClass(status: string): string {
  if (status === 'available') return 'bg-green-600 text-white';
  if (status === 'sold out') return 'bg-red-600 text-white';
  return 'bg-gold-500 text-brand-900';
}

// ── Filter Sidebar ─────────────────────────────────────────────
interface FilterSidebarProps {
  searchQuery: string;
  setSearchQuery: (v: string) => void;
  filterType: PropertyType;
  setFilterType: (v: PropertyType) => void;
  priceRange: PriceRangeKey;
  setPriceRange: (v: PriceRangeKey) => void;
  bedrooms: number | null;
  setBedrooms: (v: number | null) => void;
  statusFilter: StatusFilter;
  setStatusFilter: (v: StatusFilter) => void;
  onClearAll: () => void;
  hasActiveFilters: boolean;
}

function FilterSidebar({
  searchQuery,
  setSearchQuery,
  filterType,
  setFilterType,
  priceRange,
  setPriceRange,
  bedrooms,
  setBedrooms,
  statusFilter,
  setStatusFilter,
  onClearAll,
  hasActiveFilters,
}: FilterSidebarProps) {
  const showBedrooms = filterType === 'all' || filterType === 'residential' || filterType === 'villa';

  return (
    <div className="space-y-7">
      {/* Search */}
      <div>
        <label className="block text-xs font-semibold uppercase tracking-wider text-brand-500 mb-2.5">
          Search
        </label>
        <div className="relative">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-brand-400" />
          <input
            type="text"
            placeholder="Title or location…"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-3 py-2.5 rounded-lg bg-brand-50 border border-brand-200 text-sm text-brand-800 placeholder:text-brand-300 focus:outline-none focus:ring-2 focus:ring-gold-400 focus:border-transparent transition-all"
          />
        </div>
      </div>

      {/* Property Type */}
      <div>
        <label className="block text-xs font-semibold uppercase tracking-wider text-brand-500 mb-2.5">
          Property Type
        </label>
        <div className="grid grid-cols-2 gap-2">
          {TYPE_OPTIONS.map((opt) => {
            const Icon = opt.icon;
            const active = filterType === opt.key;
            return (
              <button
                key={opt.key}
                onClick={() => setFilterType(opt.key)}
                className={`flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-medium transition-all border ${
                  active
                    ? 'bg-brand-800 text-white border-brand-800 shadow-sm'
                    : 'bg-white text-brand-600 border-brand-200 hover:border-brand-300 hover:bg-brand-50'
                }`}
              >
                <Icon size={14} className={active ? 'text-gold-400' : 'text-brand-400'} />
                {opt.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Price Range */}
      <div>
        <label className="block text-xs font-semibold uppercase tracking-wider text-brand-500 mb-2.5">
          Price Range
        </label>
        <div className="space-y-1.5">
          {PRICE_RANGES.map((range) => {
            const active = priceRange === range.key;
            return (
              <button
                key={range.key}
                onClick={() => setPriceRange(range.key)}
                className={`w-full text-left px-3 py-2 rounded-lg text-sm font-medium transition-all border ${
                  active
                    ? 'bg-brand-800 text-white border-brand-800 shadow-sm'
                    : 'bg-white text-brand-600 border-brand-200 hover:border-brand-300 hover:bg-brand-50'
                }`}
              >
                {range.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Bedrooms (conditional) */}
      {showBedrooms && (
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-brand-500 mb-2.5">
            Bedrooms
          </label>
          <div className="grid grid-cols-4 gap-2">
            <button
              onClick={() => setBedrooms(null)}
              className={`px-2 py-2 rounded-lg text-xs font-semibold transition-all border ${
                bedrooms === null
                  ? 'bg-brand-800 text-white border-brand-800 shadow-sm'
                  : 'bg-white text-brand-600 border-brand-200 hover:border-brand-300 hover:bg-brand-50'
              }`}
            >
              Any
            </button>
            {BEDROOM_OPTIONS.map((n) => {
              const active = bedrooms === n;
              return (
                <button
                  key={n}
                  onClick={() => setBedrooms(n)}
                  className={`px-2 py-2 rounded-lg text-xs font-semibold transition-all border ${
                    active
                      ? 'bg-brand-800 text-white border-brand-800 shadow-sm'
                      : 'bg-white text-brand-600 border-brand-200 hover:border-brand-300 hover:bg-brand-50'
                  }`}
                >
                  {n === 4 ? '4+' : n}
                  {n !== 4 && <span className="block text-[10px] font-normal -mt-0.5">BHK</span>}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Status */}
      <div>
        <label className="block text-xs font-semibold uppercase tracking-wider text-brand-500 mb-2.5">
          Status
        </label>
        <div className="flex flex-wrap gap-2">
          {STATUS_OPTIONS.map((opt) => {
            const active = statusFilter === opt.key;
            return (
              <button
                key={opt.key}
                onClick={() => setStatusFilter(opt.key)}
                className={`px-3 py-1.5 rounded-full text-xs font-medium capitalize transition-all border ${
                  active
                    ? 'bg-brand-800 text-white border-brand-800 shadow-sm'
                    : 'bg-white text-brand-600 border-brand-200 hover:border-brand-300 hover:bg-brand-50'
                }`}
              >
                {opt.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Clear All */}
      {hasActiveFilters && (
        <button
          onClick={onClearAll}
          className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium text-red-600 bg-red-50 hover:bg-red-100 border border-red-100 transition-colors"
        >
          <RotateCcw size={15} />
          Clear All Filters
        </button>
      )}
    </div>
  );
}

// ── Property Card ─────────────────────────────────────────────
interface PropertyCardProps {
  property: Property;
  isComparing: boolean;
  onToggleCompare: (id: string) => void;
  compareDisabled: boolean;
  isFavorite: boolean;
  onToggleFavorite: (id: string) => void;
  favoriteLoading: boolean;
  isAuthed: boolean;
}

function PropertyCard({
  property,
  isComparing,
  onToggleCompare,
  compareDisabled,
  isFavorite,
  onToggleFavorite,
  favoriteLoading,
  isAuthed,
}: PropertyCardProps) {
  return (
    <div className="group relative bg-white rounded-2xl border border-brand-100 overflow-hidden hover:shadow-xl transition-all duration-300 hover:-translate-y-1 flex flex-col">
      {/* Image */}
      <div className="relative h-56 overflow-hidden">
        <img
          src={property.image_url || FALLBACK_IMG}
          alt={property.title}
          loading="lazy"
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-brand-900/30 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />

        {/* Status badge */}
        <div className="absolute top-3 left-3 flex flex-col gap-2">
          <span
            className={`px-2.5 py-1 rounded-full text-[11px] font-semibold uppercase tracking-wide ${statusBadgeClass(
              property.status
            )}`}
          >
            {property.status}
          </span>
        </div>

        {/* Type badge */}
        <div className="absolute top-3 right-3">
          <span className="px-2.5 py-1 rounded-full text-[11px] font-semibold bg-white/90 backdrop-blur-sm text-brand-800 capitalize">
            {property.type}
          </span>
        </div>

        {/* Verified badge */}
        {property.is_verified && (
          <div className="absolute bottom-3 left-3">
            <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full text-[11px] font-semibold bg-blue-500 text-white shadow-sm">
              <BadgeCheck size={12} />
              Verified
            </span>
          </div>
        )}

        {/* Favorite heart */}
        <button
          onClick={() => onToggleFavorite(property.id)}
          disabled={favoriteLoading}
          title={isAuthed ? (isFavorite ? 'Remove from favorites' : 'Add to favorites') : 'Sign in to save favorites'}
          className={`absolute bottom-3 right-3 w-9 h-9 rounded-full flex items-center justify-center transition-all shadow-sm border disabled:opacity-60 ${
            isFavorite
              ? 'bg-red-500 text-white border-red-500'
              : 'bg-white/90 backdrop-blur-sm text-brand-500 border-brand-100 hover:text-red-500 hover:bg-white'
          }`}
        >
          {favoriteLoading ? (
            <Loader2 size={16} className="animate-spin" />
          ) : (
            <Heart size={16} fill={isFavorite ? 'currentColor' : 'none'} />
          )}
        </button>
      </div>

      {/* Body */}
      <div className="p-5 flex flex-col flex-1">
        {/* Location */}
        <div className="flex items-center gap-1 text-brand-400 text-xs mb-1.5">
          <MapPin size={13} className="shrink-0" />
          <span className="truncate">{property.location}</span>
        </div>

        {/* Title */}
        <h3 className="font-serif text-lg font-bold text-brand-900 mb-2 leading-snug group-hover:text-brand-700 transition-colors line-clamp-1">
          {property.title}
        </h3>

        {/* Description */}
        <p className="text-brand-500 text-sm leading-relaxed mb-4 line-clamp-2">
          {property.description}
        </p>

        {/* Stats row */}
        <div className="flex items-center gap-4 mb-4 text-xs text-brand-500">
          <div className="flex items-center gap-1" title="Bedrooms">
            <Bed size={15} className="text-gold-500" />
            <span>{property.bedrooms !== null ? `${property.bedrooms} BHK` : 'N/A'}</span>
          </div>
          <div className="flex items-center gap-1" title="Bathrooms">
            <Bath size={15} className="text-gold-500" />
            <span>{property.bathrooms !== null ? `${property.bathrooms} Bath` : 'N/A'}</span>
          </div>
          <div className="flex items-center gap-1" title="Area">
            <Maximize size={15} className="text-gold-500" />
            <span className="truncate">{property.area || 'N/A'}</span>
          </div>
        </div>

        {/* Feature tags */}
        {property.features && property.features.length > 0 && (
          <div className="flex flex-wrap gap-1.5 mb-4">
            {property.features.slice(0, 3).map((feature) => (
              <span
                key={feature}
                className="px-2 py-1 bg-brand-50 text-brand-600 text-[11px] rounded-md font-medium"
              >
                {feature}
              </span>
            ))}
            {property.features.length > 3 && (
              <span className="px-2 py-1 bg-brand-50 text-brand-500 text-[11px] rounded-md font-medium">
                +{property.features.length - 3}
              </span>
            )}
          </div>
        )}

        {/* Price + CTA */}
        <div className="mt-auto pt-4 border-t border-brand-100">
          <div className="flex items-end justify-between mb-3">
            <div>
              <span className="text-[11px] text-brand-400 block">Starting from</span>
              <div className="font-serif text-xl font-bold text-brand-800 leading-tight">
                {formatPrice(property)}
              </div>
              <div className="text-[11px] text-brand-400 mt-0.5">
                {formatPricePerSqft(property)}
              </div>
            </div>
            <Link
              to={`/projects/${property.id}`}
              className="inline-flex items-center gap-1 px-4 py-2 bg-brand-800 hover:bg-brand-900 text-white text-xs font-medium rounded-lg transition-colors"
            >
              View Details <ArrowRight size={13} />
            </Link>
          </div>

          {/* Compare toggle */}
          <button
            onClick={() => onToggleCompare(property.id)}
            disabled={!isComparing && compareDisabled}
            className={`w-full inline-flex items-center justify-center gap-2 px-3 py-2 rounded-lg text-xs font-medium transition-all border ${
              isComparing
                ? 'bg-gold-50 text-gold-700 border-gold-300'
                : compareDisabled
                ? 'bg-brand-50 text-brand-300 border-brand-100 cursor-not-allowed'
                : 'bg-white text-brand-600 border-brand-200 hover:border-brand-300 hover:bg-brand-50'
            }`}
          >
            <Scale size={14} />
            {isComparing ? 'In Compare List' : compareDisabled ? 'Compare List Full' : 'Add to Compare'}
          </button>
        </div>
      </div>
    </div>
  );
}

// ── Main Page ──────────────────────────────────────────────────
export default function ProjectsPage() {
  const { user } = useAuth();
  const { compareIds, toggleCompare, isComparing } = useCompare();

  const [properties, setProperties] = useState<Property[]>([]);
  const [loading, setLoading] = useState(true);
  const [favorites, setFavorites] = useState<Set<string>>(new Set());
  const [favoriteLoading, setFavoriteLoading] = useState<string | null>(null);
  const [showLoginPrompt, setShowLoginPrompt] = useState(false);

  // Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [filterType, setFilterType] = useState<PropertyType>('all');
  const [priceRange, setPriceRange] = useState<PriceRangeKey>('all');
  const [bedrooms, setBedrooms] = useState<number | null>(null);
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [sortBy, setSortBy] = useState<SortOption>('newest');
  const [viewMode, setViewMode] = useState<'list' | 'map'>('list');

  // Mobile filter panel
  const [showMobileFilters, setShowMobileFilters] = useState(false);

  // ── Fetch properties ────────────────────────────────────────
  useEffect(() => {
    async function fetchProperties() {
      setLoading(true);
      const { data, error } = await supabase
        .from('properties')
        .select('*')
        .order('created_at', { ascending: false });
      if (!error && data) {
        setProperties(data as Property[]);
      }
      setLoading(false);
    }
    fetchProperties();
  }, []);

  // ── Fetch favorites (if signed in) ──────────────────────────
  useEffect(() => {
    async function fetchFavorites() {
      if (!user) {
        setFavorites(new Set());
        return;
      }
      const { data, error } = await supabase
        .from('favorites')
        .select('property_id')
        .eq('user_id', user.id);
      if (!error && data) {
        setFavorites(new Set(data.map((r) => r.property_id)));
      }
    }
    fetchFavorites();
  }, [user]);

  // ── Toggle favorite ────────────────────────────────────────
  async function handleToggleFavorite(propertyId: string) {
    if (!user) {
      setShowLoginPrompt(true);
      setTimeout(() => setShowLoginPrompt(false), 3500);
      return;
    }
    setFavoriteLoading(propertyId);
    if (favorites.has(propertyId)) {
      const { error } = await supabase
        .from('favorites')
        .delete()
        .eq('user_id', user.id)
        .eq('property_id', propertyId);
      if (!error) {
        setFavorites((prev) => {
          const next = new Set(prev);
          next.delete(propertyId);
          return next;
        });
      }
    } else {
      const { error } = await supabase
        .from('favorites')
        .insert({ user_id: user.id, property_id: propertyId });
      if (!error) {
        setFavorites((prev) => new Set(prev).add(propertyId));
      }
    }
    setFavoriteLoading(null);
  }

  // ── Clear all filters ───────────────────────────────────────
  function clearAllFilters() {
    setSearchQuery('');
    setFilterType('all');
    setPriceRange('all');
    setBedrooms(null);
    setStatusFilter('all');
    setSortBy('newest');
  }

  const hasActiveFilters =
    searchQuery !== '' ||
    filterType !== 'all' ||
    priceRange !== 'all' ||
    bedrooms !== null ||
    statusFilter !== 'all';

  // ── Filter + sort ───────────────────────────────────────────
  const filtered = useMemo(() => {
    const range = PRICE_RANGES.find((r) => r.key === priceRange)!;
    const q = searchQuery.toLowerCase().trim();

    let result = properties.filter((p) => {
      // Type
      if (filterType !== 'all' && p.type !== filterType) return false;
      // Search
      if (q && !p.title.toLowerCase().includes(q) && !p.location.toLowerCase().includes(q))
        return false;
      // Price
      if (priceRange !== 'all') {
        if (p.price_value === null) return false;
        if (p.price_value < range.min || p.price_value >= range.max) return false;
      }
      // Bedrooms (only for residential/villa)
      if (bedrooms !== null) {
        if (p.bedrooms === null) return false;
        if (bedrooms === 4) {
          if (p.bedrooms < 4) return false;
        } else if (p.bedrooms !== bedrooms) return false;
      }
      // Status
      if (statusFilter !== 'all' && p.status !== statusFilter) return false;
      return true;
    });

    // Sort
    result = [...result];
    switch (sortBy) {
      case 'price-asc':
        result.sort((a, b) => (a.price_value ?? 0) - (b.price_value ?? 0));
        break;
      case 'price-desc':
        result.sort((a, b) => (b.price_value ?? 0) - (a.price_value ?? 0));
        break;
      case 'views':
        result.sort((a, b) => (b.views_count ?? 0) - (a.views_count ?? 0));
        break;
      default:
        // newest — already sorted by created_at desc from fetch
        break;
    }

    return result;
  }, [properties, filterType, searchQuery, priceRange, bedrooms, statusFilter, sortBy]);

  const compareDisabled = compareIds.length >= 3;

  // ── Sidebar content (shared between desktop + mobile) ──────
  const sidebarContent = (
    <FilterSidebar
      searchQuery={searchQuery}
      setSearchQuery={setSearchQuery}
      filterType={filterType}
      setFilterType={setFilterType}
      priceRange={priceRange}
      setPriceRange={setPriceRange}
      bedrooms={bedrooms}
      setBedrooms={setBedrooms}
      statusFilter={statusFilter}
      setStatusFilter={setStatusFilter}
      onClearAll={clearAllFilters}
      hasActiveFilters={hasActiveFilters}
    />
  );

  return (
    <div className="pt-20 min-h-screen bg-brand-50/30">
      {/* ── Page Header ──────────────────────────────────────── */}
      <div className="bg-brand-900 py-16 relative overflow-hidden">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute -top-24 -right-24 w-96 h-96 rounded-full bg-gold-500 blur-3xl" />
          <div className="absolute -bottom-24 -left-24 w-96 h-96 rounded-full bg-brand-600 blur-3xl" />
        </div>
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <span className="text-gold-400 text-sm font-semibold uppercase tracking-wider">
            Our Portfolio
          </span>
          <h1 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-bold text-white mt-2 mb-4">
            Explore Our Projects
          </h1>
          <p className="text-brand-300 max-w-2xl leading-relaxed">
            Discover premium properties in Sohna, Haryana — from affordable
            residential plots to luxury villas and commercial spaces. Use our
            advanced filters to find the perfect investment.
          </p>
        </div>
      </div>

      {/* ── Login Prompt Toast ────────────────────────────────── */}
      {showLoginPrompt && (
        <div className="fixed top-24 left-1/2 -translate-x-1/2 z-50 animate-in fade-in slide-in-from-top-4 duration-300">
          <div className="flex items-center gap-3 px-5 py-3.5 bg-brand-900 text-white rounded-xl shadow-2xl border border-brand-700">
            <LogIn size={18} className="text-gold-400 shrink-0" />
            <span className="text-sm font-medium">
              Please sign in to save favorites
            </span>
            <Link
              to="/favorites"
              className="ml-2 text-gold-400 hover:text-gold-300 text-sm font-semibold underline"
            >
              Sign In
            </Link>
            <button
              onClick={() => setShowLoginPrompt(false)}
              className="ml-1 text-brand-400 hover:text-white"
            >
              <X size={16} />
            </button>
          </div>
        </div>
      )}

      {/* ── Main Layout ──────────────────────────────────────── */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex gap-8">
          {/* Desktop Sidebar */}
          <aside className="hidden lg:block w-72 shrink-0">
            <div className="sticky top-24">
              <div className="bg-white rounded-2xl border border-brand-100 shadow-sm p-6">
                <div className="flex items-center gap-2 mb-6 pb-4 border-b border-brand-100">
                  <SlidersHorizontal size={18} className="text-gold-500" />
                  <h2 className="font-serif text-lg font-bold text-brand-900">
                    Filters
                  </h2>
                </div>
                {sidebarContent}
              </div>
            </div>
          </aside>

          {/* Results */}
          <div className="flex-1 min-w-0">
            {/* Toolbar */}
            <div className="flex items-center justify-between gap-4 mb-6 flex-wrap">
              <div className="flex items-center gap-3">
                {/* Mobile filter toggle */}
                <button
                  onClick={() => setShowMobileFilters(true)}
                  className="lg:hidden inline-flex items-center gap-2 px-4 py-2.5 bg-white border border-brand-200 rounded-lg text-sm font-medium text-brand-700 hover:bg-brand-50 transition-colors shadow-sm"
                >
                  <SlidersHorizontal size={16} />
                  Filters
                  {hasActiveFilters && (
                    <span className="w-2 h-2 rounded-full bg-gold-500" />
                  )}
                </button>
                <p className="text-sm text-brand-500">
                  {loading ? (
                    <span className="inline-flex items-center gap-2">
                      <Loader2 size={14} className="animate-spin" />
                      Loading…
                    </span>
                  ) : (
                    <span>
                      <span className="font-bold text-brand-800">{filtered.length}</span>{' '}
                      {filtered.length === 1 ? 'property' : 'properties'} found
                    </span>
                  )}
                </p>
              </div>

              <div className="flex items-center gap-3">
                {/* Sort dropdown */}
                <div className="relative">
                  <select
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value as SortOption)}
                    className="appearance-none pl-4 pr-10 py-2.5 rounded-lg bg-white border border-brand-200 text-sm font-medium text-brand-700 focus:outline-none focus:ring-2 focus:ring-gold-400 focus:border-transparent cursor-pointer shadow-sm transition-all"
                  >
                    {SORT_OPTIONS.map((opt) => (
                      <option key={opt.key} value={opt.key}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                  <ChevronDown
                    size={16}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-brand-400 pointer-events-none"
                  />
                </div>

                {/* View toggle */}
                <div className="flex items-center bg-white border border-brand-200 rounded-lg overflow-hidden shadow-sm">
                  <button
                    onClick={() => setViewMode('list')}
                    className={`p-2.5 transition-colors ${viewMode === 'list' ? 'bg-brand-800 text-white' : 'text-brand-500 hover:bg-brand-50'}`}
                    title="List view"
                  >
                    <LayoutGrid size={16} />
                  </button>
                  <button
                    onClick={() => setViewMode('map')}
                    className={`p-2.5 transition-colors ${viewMode === 'map' ? 'bg-brand-800 text-white' : 'text-brand-500 hover:bg-brand-50'}`}
                    title="Map view"
                  >
                    <MapIcon size={16} />
                  </button>
                </div>
              </div>
            </div>

            {/* Content */}
            {loading ? (
              <div className="flex flex-col items-center justify-center py-32">
                <Loader2 size={36} className="text-brand-400 animate-spin mb-4" />
                <p className="text-brand-500 text-sm">Loading properties…</p>
              </div>
            ) : properties.length === 0 ? (
              // Empty state — no properties at all
              <div className="text-center py-32">
                <div className="w-20 h-20 mx-auto rounded-full bg-brand-100 flex items-center justify-center mb-6">
                  <PackageOpen size={36} className="text-brand-400" />
                </div>
                <h3 className="font-serif text-2xl font-bold text-brand-900 mb-2">
                  No Properties Available
                </h3>
                <p className="text-brand-500 max-w-md mx-auto">
                  We're currently updating our portfolio. Please check back soon
                  for exciting new listings in Sohna.
                </p>
              </div>
            ) : filtered.length === 0 ? (
              // No results — filters produced 0
              <div className="text-center py-32">
                <div className="w-20 h-20 mx-auto rounded-full bg-brand-100 flex items-center justify-center mb-6">
                  <Search size={36} className="text-brand-400" />
                </div>
                <h3 className="font-serif text-2xl font-bold text-brand-900 mb-2">
                  No Matching Properties
                </h3>
                <p className="text-brand-500 max-w-md mx-auto mb-8">
                  No properties match your current filters. Try adjusting your
                  search criteria or clearing all filters.
                </p>
                <button
                  onClick={clearAllFilters}
                  className="inline-flex items-center gap-2 px-6 py-3 bg-brand-800 hover:bg-brand-900 text-white font-medium rounded-lg transition-colors shadow-sm"
                >
                  <RotateCcw size={16} />
                  Clear All Filters
                </button>
              </div>
            ) : viewMode === 'map' ? (
              <div className="h-[600px] rounded-2xl overflow-hidden border border-brand-100 shadow-sm">
                <MapView properties={filtered} />
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                {filtered.map((property) => (
                  <PropertyCard
                    key={property.id}
                    property={property}
                    isComparing={isComparing(property.id)}
                    onToggleCompare={toggleCompare}
                    compareDisabled={compareDisabled}
                    isFavorite={favorites.has(property.id)}
                    onToggleFavorite={handleToggleFavorite}
                    favoriteLoading={favoriteLoading === property.id}
                    isAuthed={!!user}
                  />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* ── Mobile Filter Drawer ─────────────────────────────── */}
      {showMobileFilters && (
        <div className="lg:hidden fixed inset-0 z-50">
          {/* Backdrop */}
          <div
            className="absolute inset-0 bg-brand-900/50 backdrop-blur-sm"
            onClick={() => setShowMobileFilters(false)}
          />
          {/* Panel */}
          <div className="absolute left-0 top-0 bottom-0 w-[85%] max-w-sm bg-white shadow-2xl overflow-y-auto animate-in slide-in-from-left duration-300">
            <div className="sticky top-0 bg-white border-b border-brand-100 px-5 py-4 flex items-center justify-between z-10">
              <div className="flex items-center gap-2">
                <SlidersHorizontal size={18} className="text-gold-500" />
                <h2 className="font-serif text-lg font-bold text-brand-900">
                  Filters
                </h2>
              </div>
              <button
                onClick={() => setShowMobileFilters(false)}
                className="w-9 h-9 rounded-lg flex items-center justify-center text-brand-500 hover:bg-brand-50 transition-colors"
              >
                <X size={20} />
              </button>
            </div>
            <div className="p-5">
              {sidebarContent}
            </div>
            <div className="sticky bottom-0 bg-white border-t border-brand-100 px-5 py-4">
              <button
                onClick={() => setShowMobileFilters(false)}
                className="w-full px-4 py-3 bg-brand-800 hover:bg-brand-900 text-white font-medium rounded-lg transition-colors"
              >
                Show {filtered.length} {filtered.length === 1 ? 'Result' : 'Results'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
