import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  MapPin,
  Home,
  Building2,
  Castle,
  Shield,
  Tag,
  Users,
  Award,
  BadgeCheck,
  Headphones,
  Calculator,
  Scale,
  TrendingUp,
  Star,
  Phone,
  Search,
  Bed,
  Bath,
  Maximize,
  Footprints,
  IndianRupee,
  Calendar,
  User,
  ChevronDown,
  Loader2,
  CheckCircle2,
  Quote,
} from 'lucide-react';
import { supabase, type Property, type BlogPost, type Locality } from '../lib/supabase';

// ── Constants ─────────────────────────────────────────────────
const FALLBACK_IMG =
  'https://images.pexels.com/photos/323780/pexels-photo-323780.jpeg?auto=compress&cs=tinysrgb&w=1200';

const PROPERTY_TYPES = [
  { key: 'all', label: 'All' },
  { key: 'residential', label: 'Residential' },
  { key: 'commercial', label: 'Commercial' },
  { key: 'plot', label: 'Plot' },
  { key: 'villa', label: 'Villa' },
];

const BUDGET_RANGES = [
  { key: 'all', label: 'Any Budget' },
  { key: 'under-25l', label: 'Under ₹25L' },
  { key: '25l-50l', label: '₹25L – ₹50L' },
  { key: '50l-1cr', label: '₹50L – ₹1Cr' },
  { key: 'above-1cr', label: 'Above ₹1Cr' },
];

// ── AnimatedCounter ────────────────────────────────────────────
function AnimatedCounter({
  end,
  suffix = '',
  duration = 2000,
}: {
  end: number;
  suffix?: string;
  duration?: number;
}) {
  const [count, setCount] = useState(0);
  const ref = useRef<HTMLSpanElement>(null);
  const hasAnimated = useRef(false);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !hasAnimated.current) {
          hasAnimated.current = true;
          const startTime = Date.now();
          const animate = () => {
            const elapsed = Date.now() - startTime;
            const progress = Math.min(elapsed / duration, 1);
            const eased = 1 - Math.pow(1 - progress, 3);
            setCount(Math.floor(eased * end));
            if (progress < 1) requestAnimationFrame(animate);
          };
          requestAnimationFrame(animate);
        }
      },
      { threshold: 0.4 }
    );
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, [end, duration]);

  return (
    <span ref={ref}>
      {count}
      {suffix}
    </span>
  );
}

// ── Helpers ───────────────────────────────────────────────────
function formatPrice(p: Property): string {
  if (p.price_value) {
    if (p.price_value >= 1_00_00_000) return `₹${(p.price_value / 1_00_00_000).toFixed(2)} Cr`;
    if (p.price_value >= 1_00_000) return `₹${(p.price_value / 1_00_000).toFixed(2)} L`;
    return `₹${p.price_value.toLocaleString('en-IN')}`;
  }
  return p.price;
}

function formatPricePerSqft(p: Property): string {
  if (p.price_per_sqft !== null) return `₹${p.price_per_sqft.toLocaleString('en-IN')}/sqft`;
  if (p.price_value && p.area_value)
    return `₹${Math.round(p.price_value / p.area_value).toLocaleString('en-IN')}/sqft`;
  return '—';
}

function statusBadgeClass(status: string): string {
  if (status === 'available') return 'bg-green-600 text-white';
  if (status === 'sold out') return 'bg-red-600 text-white';
  return 'bg-gold-500 text-brand-900';
}

function formatDate(dateStr: string): string {
  return new Date(dateStr).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

function categoryColor(category: string): string {
  const map: Record<string, string> = {
    'Buying Guide': 'bg-gold-100 text-gold-700',
    Legal: 'bg-red-100 text-red-700',
    'Market Trends': 'bg-green-100 text-green-700',
    'Locality Guide': 'bg-blue-100 text-blue-700',
  };
  return map[category] || 'bg-brand-100 text-brand-700';
}

function formatLocalityPrice(value: number | null): string {
  if (value === null) return '—';
  if (value >= 10000000) return `₹${(value / 10000000).toFixed(2)} Cr`;
  if (value >= 100000) return `₹${(value / 100000).toFixed(2)} L`;
  if (value >= 1000) return `₹${(value / 1000).toFixed(0)}K`;
  return `₹${value}`;
}

// ── Section heading ────────────────────────────────────────────
function SectionHeading({
  eyebrow,
  title,
  subtitle,
  light = false,
}: {
  eyebrow: string;
  title: string;
  subtitle?: string;
  light?: boolean;
}) {
  return (
    <div className="text-center mb-12 lg:mb-16">
      <span className="text-gold-600 text-sm font-semibold uppercase tracking-wider">
        {eyebrow}
      </span>
      <h2
        className={`font-serif text-3xl sm:text-4xl lg:text-5xl font-bold mt-3 mb-4 ${
          light ? 'text-white' : 'text-brand-900'
        }`}
      >
        {title}
      </h2>
      {subtitle && (
        <p
          className={`max-w-2xl mx-auto leading-relaxed ${
            light ? 'text-brand-300' : 'text-brand-500'
          }`}
        >
          {subtitle}
        </p>
      )}
    </div>
  );
}

// ── Property Card ─────────────────────────────────────────────
function PropertyCard({ property }: { property: Property }) {
  return (
    <Link
      to={`/projects/${property.id}`}
      className="group flex flex-col bg-white rounded-2xl border border-brand-100 overflow-hidden hover:shadow-2xl transition-all duration-300 hover:-translate-y-1"
    >
      {/* Image */}
      <div className="relative h-56 overflow-hidden">
        <img
          src={property.image_url || FALLBACK_IMG}
          alt={property.title}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/30 to-transparent opacity-60" />
        {/* Status badge */}
        <div className="absolute top-3 left-3">
          <span
            className={`px-2.5 py-1 rounded-full text-[11px] font-semibold capitalize ${statusBadgeClass(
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

        {/* Price + CTA */}
        <div className="mt-auto pt-4 border-t border-brand-100">
          <div className="flex items-end justify-between">
            <div>
              <span className="text-[11px] text-brand-400 block">Starting from</span>
              <div className="font-serif text-xl font-bold text-brand-800 leading-tight">
                {formatPrice(property)}
              </div>
              <div className="text-[11px] text-brand-400 mt-0.5">
                {formatPricePerSqft(property)}
              </div>
            </div>
            <span className="inline-flex items-center gap-1 px-4 py-2 bg-brand-800 group-hover:bg-brand-900 text-white text-xs font-medium rounded-lg transition-colors">
              View Details <ArrowRight size={13} />
            </span>
          </div>
        </div>
      </div>
    </Link>
  );
}

// ── Main Page ─────────────────────────────────────────────────
export default function HomePage() {
  // Hero search bar state
  const [searchType, setSearchType] = useState('all');
  const [searchBudget, setSearchBudget] = useState('all');

  // Data state
  const [featuredProperties, setFeaturedProperties] = useState<Property[]>([]);
  const [categoryCounts, setCategoryCounts] = useState<Record<string, number>>({});
  const [localities, setLocalities] = useState<Locality[]>([]);
  const [blogPosts, setBlogPosts] = useState<BlogPost[]>([]);
  const [loading, setLoading] = useState(true);

  // ── Fetch all data ──────────────────────────────────────────
  useEffect(() => {
    async function fetchAll() {
      const [featuredRes, countsRes, localitiesRes, blogRes] = await Promise.all([
        supabase
          .from('properties')
          .select('*')
          .eq('status', 'available')
          .limit(3)
          .order('views_count', { ascending: false }),
        supabase.from('properties').select('type'),
        supabase.from('localities').select('*').limit(2),
        supabase
          .from('blog_posts')
          .select('*')
          .eq('published', true)
          .order('published_at', { ascending: false })
          .limit(3),
      ]);

      if (featuredRes.data) setFeaturedProperties(featuredRes.data as Property[]);
      if (countsRes.data) {
        const counts: Record<string, number> = {};
        (countsRes.data as Pick<Property, 'type'>[]).forEach((row) => {
          counts[row.type] = (counts[row.type] || 0) + 1;
        });
        setCategoryCounts(counts);
      }
      if (localitiesRes.data) setLocalities(localitiesRes.data as Locality[]);
      if (blogRes.data) setBlogPosts(blogRes.data as BlogPost[]);
      setLoading(false);
    }
    fetchAll();
  }, []);

  // ── Build search query string for hero search ───────────────
  const searchQuery = useMemo(() => {
    const params = new URLSearchParams();
    if (searchType !== 'all') params.set('type', searchType);
    if (searchBudget !== 'all') params.set('budget', searchBudget);
    const qs = params.toString();
    return qs ? `?${qs}` : '';
  }, [searchType, searchBudget]);

  const stats = [
    { value: 15, suffix: '+', label: 'Years Experience' },
    { value: 500, suffix: '+', label: 'Happy Families' },
    { value: 25, suffix: '+', label: 'Projects Completed' },
    { value: 10, suffix: '+', label: 'Ongoing Projects' },
  ];

  const categories = [
    {
      icon: Home,
      title: 'Residential',
      desc: '2, 3 & 4 BHK apartments with modern amenities',
      type: 'residential',
    },
    {
      icon: Building2,
      title: 'Commercial',
      desc: 'Shops, offices & showrooms in prime locations',
      type: 'commercial',
    },
    {
      icon: MapPin,
      title: 'Plots',
      desc: 'Residential plots in gated communities',
      type: 'plot',
    },
    {
      icon: Castle,
      title: 'Villas',
      desc: 'Independent luxury villas with private gardens',
      type: 'villa',
    },
  ];

  const whyChooseUs = [
    {
      icon: Shield,
      title: 'RERA Registered',
      desc: 'Every project is RERA compliant, ensuring complete transparency and legal security for your investment.',
    },
    {
      icon: Tag,
      title: 'Transparent Pricing',
      desc: 'No hidden charges, no surprises. What you see is what you pay — honest, upfront pricing always.',
    },
    {
      icon: Users,
      title: '500+ Happy Families',
      desc: 'A growing community of satisfied homeowners who trusted us with their most important purchase.',
    },
    {
      icon: Award,
      title: '15+ Years Experience',
      desc: 'Over a decade and a half of deep expertise in Sohna’s real estate landscape and market dynamics.',
    },
    {
      icon: BadgeCheck,
      title: 'Verified Listings',
      desc: 'Each property is rigorously vetted and verified for legal clear title, so you can buy with confidence.',
    },
    {
      icon: Headphones,
      title: 'Expert Guidance',
      desc: 'Dedicated property advisors available to guide you through every step, from search to possession.',
    },
  ];

  const tools = [
    {
      icon: Calculator,
      title: 'EMI Calculator',
      desc: 'Plan your home loan with instant monthly installment estimates tailored to your budget and tenure.',
      to: '/tools',
    },
    {
      icon: Scale,
      title: 'Compare Properties',
      desc: 'Side-by-side comparison of features, prices, and amenities to help you make the right choice.',
      to: '/compare',
    },
    {
      icon: TrendingUp,
      title: 'ROI Calculator',
      desc: 'Estimate the return on your real estate investment with projected rental yield and appreciation.',
      to: '/tools',
    },
  ];

  const testimonials = [
    {
      quote:
        'Virasat Realty made our dream of owning a home in Sohna a reality. The entire process was transparent and stress-free. Highly recommended!',
      name: 'Rajesh Sharma',
      role: 'Homeowner, Sohna',
      rating: 5,
    },
    {
      quote:
        'As an NRI investor, I needed a partner I could trust. Their team handled everything remotely with complete professionalism and regular updates.',
      name: 'Anita Verma',
      role: 'NRI Investor, Dubai',
      rating: 5,
    },
    {
      quote:
        'From site visits to loan assistance to registration, they were with us at every step. The quality of construction exceeded our expectations.',
      name: 'Manoj Gupta',
      role: 'Business Owner, Gurgaon',
      rating: 5,
    },
  ];

  return (
    <div className="bg-white">
      {/* ═══════════════════════════════════════════════════════
          1. HERO SECTION
          ═══════════════════════════════════════════════════════ */}
      <section className="relative min-h-screen flex items-center overflow-hidden">
        {/* Background image */}
        <div className="absolute inset-0">
          <img
            src="https://images.pexels.com/photos/106399/pexels-photo-106399.jpeg?auto=compress&cs=tinysrgb&w=1920"
            alt="Luxury property exterior"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-brand-900/95 via-brand-900/75 to-brand-900/40" />
          <div className="absolute inset-0 bg-gradient-to-t from-brand-900/80 via-transparent to-brand-900/30" />
        </div>

        {/* Content */}
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-32 w-full">
          <div className="max-w-3xl">
            {/* Badge */}
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-gold-500/15 backdrop-blur-sm rounded-full border border-gold-400/30 mb-6 animate-[fadeIn_0.6s_ease-out]">
              <Star size={14} className="text-gold-400" fill="currentColor" />
              <span className="text-gold-300 text-sm font-medium tracking-wide">
                Trusted Real Estate Partner in Sohna
              </span>
            </div>

            {/* Headline */}
            <h1 className="font-serif text-4xl sm:text-5xl lg:text-6xl xl:text-7xl font-bold text-white leading-[1.1] mb-6">
              Building Your <span className="text-gold-400">Dream</span> Into Reality
            </h1>

            {/* Subtext */}
            <p className="text-brand-200 text-lg sm:text-xl leading-relaxed mb-8 max-w-2xl">
              Discover premium residential, commercial, and plot properties in Sohna, Haryana.
              RERA registered, transparent pricing, and 500+ happy families.
            </p>

            {/* CTAs */}
            <div className="flex flex-wrap gap-4 mb-10">
              <Link
                to="/projects"
                className="inline-flex items-center gap-2 px-8 py-4 bg-gold-500 hover:bg-gold-600 text-brand-900 font-semibold rounded-lg transition-all duration-300 hover:-translate-y-0.5 shadow-lg shadow-gold-500/20"
              >
                Explore Projects
                <ArrowRight size={18} />
              </Link>
              <Link
                to="/contact"
                className="inline-flex items-center gap-2 px-8 py-4 bg-white/10 hover:bg-white/20 text-white font-semibold rounded-lg backdrop-blur-sm border border-white/20 transition-all duration-300 hover:-translate-y-0.5"
              >
                Get in Touch
              </Link>
            </div>

            {/* Quick search bar */}
            <div className="bg-white/95 backdrop-blur-md rounded-2xl p-4 sm:p-5 shadow-2xl border border-white/20 max-w-3xl">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {/* Property type */}
                <div className="relative">
                  <label className="block text-[11px] font-semibold text-brand-400 uppercase tracking-wider mb-1.5">
                    Property Type
                  </label>
                  <div className="relative">
                    <select
                      value={searchType}
                      onChange={(e) => setSearchType(e.target.value)}
                      className="w-full appearance-none bg-brand-50 border border-brand-200 rounded-lg px-4 py-3 pr-10 text-sm font-medium text-brand-800 focus:outline-none focus:ring-2 focus:ring-gold-400 focus:border-transparent cursor-pointer"
                    >
                      {PROPERTY_TYPES.map((t) => (
                        <option key={t.key} value={t.key}>
                          {t.label}
                        </option>
                      ))}
                    </select>
                    <ChevronDown
                      size={16}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-brand-400 pointer-events-none"
                    />
                  </div>
                </div>

                {/* Budget range */}
                <div className="relative">
                  <label className="block text-[11px] font-semibold text-brand-400 uppercase tracking-wider mb-1.5">
                    Budget Range
                  </label>
                  <div className="relative">
                    <select
                      value={searchBudget}
                      onChange={(e) => setSearchBudget(e.target.value)}
                      className="w-full appearance-none bg-brand-50 border border-brand-200 rounded-lg px-4 py-3 pr-10 text-sm font-medium text-brand-800 focus:outline-none focus:ring-2 focus:ring-gold-400 focus:border-transparent cursor-pointer"
                    >
                      {BUDGET_RANGES.map((b) => (
                        <option key={b.key} value={b.key}>
                          {b.label}
                        </option>
                      ))}
                    </select>
                    <ChevronDown
                      size={16}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-brand-400 pointer-events-none"
                    />
                  </div>
                </div>

                {/* Search button */}
                <div className="flex items-end">
                  <Link
                    to={`/projects${searchQuery}`}
                    className="w-full inline-flex items-center justify-center gap-2 px-6 py-3 bg-brand-800 hover:bg-brand-900 text-white font-semibold rounded-lg transition-all duration-300 hover:-translate-y-0.5 shadow-md"
                  >
                    <Search size={18} />
                    Search
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom fade */}
        <div className="absolute bottom-0 left-0 right-0 h-24 bg-gradient-to-t from-white to-transparent pointer-events-none" />
      </section>

      {/* ═══════════════════════════════════════════════════════
          ANIMATED STATS COUNTER
          ═══════════════════════════════════════════════════════ */}
      <section className="relative -mt-16 z-10 py-12 bg-white">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-8 bg-brand-50 rounded-2xl p-8 lg:p-12 shadow-lg border border-brand-100">
            {stats.map((stat) => (
              <div key={stat.label} className="text-center">
                <div className="font-serif text-3xl sm:text-4xl lg:text-5xl font-bold text-brand-800 mb-2">
                  <AnimatedCounter end={stat.value} suffix={stat.suffix} />
                </div>
                <div className="text-brand-500 text-xs sm:text-sm font-medium uppercase tracking-wider">
                  {stat.label}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════
          2. FEATURED PROPERTIES
          ═══════════════════════════════════════════════════════ */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between mb-12 gap-4">
            <div>
              <span className="text-gold-600 text-sm font-semibold uppercase tracking-wider">
                Handpicked for You
              </span>
              <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-bold text-brand-900 mt-3">
                Featured Properties
              </h2>
            </div>
            <Link
              to="/projects"
              className="inline-flex items-center gap-2 text-brand-800 font-semibold hover:text-gold-600 transition-colors group"
            >
              View All
              <ArrowRight
                size={18}
                className="group-hover:translate-x-1 transition-transform"
              />
            </Link>
          </div>

          {loading ? (
            <div className="flex items-center justify-center py-24">
              <Loader2 size={32} className="text-brand-400 animate-spin" />
            </div>
          ) : featuredProperties.length === 0 ? (
            <div className="text-center py-20">
              <Home size={48} className="text-brand-300 mx-auto mb-4" />
              <p className="text-brand-500">No featured properties available at the moment.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {featuredProperties.map((property) => (
                <PropertyCard key={property.id} property={property} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════
          3. PROPERTY CATEGORIES
          ═══════════════════════════════════════════════════════ */}
      <section className="py-20 bg-brand-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <SectionHeading
            eyebrow="What We Offer"
            title="Property Categories"
            subtitle="From affordable apartments to luxury villas, we have something for every dream and budget."
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {categories.map((cat) => {
              const count = categoryCounts[cat.type] || 0;
              return (
                <Link
                  key={cat.title}
                  to={`/projects?type=${cat.type}`}
                  className="group p-8 rounded-2xl bg-white hover:bg-brand-800 border border-brand-100 transition-all duration-300 hover:-translate-y-1 hover:shadow-xl"
                >
                  <div className="w-14 h-14 rounded-xl bg-gold-500/10 group-hover:bg-gold-500/20 flex items-center justify-center mb-6 transition-colors">
                    <cat.icon
                      size={28}
                      className="text-gold-600 group-hover:text-gold-400 transition-colors"
                    />
                  </div>
                  <h3 className="font-serif text-xl font-bold text-brand-900 group-hover:text-white mb-2 transition-colors">
                    {cat.title}
                  </h3>
                  <p className="text-brand-500 group-hover:text-brand-300 text-sm leading-relaxed mb-4 transition-colors">
                    {cat.desc}
                  </p>
                  <div className="flex items-center justify-between">
                    <span className="text-gold-600 group-hover:text-gold-400 text-sm font-semibold transition-colors">
                      {count} {count === 1 ? 'Property' : 'Properties'}
                    </span>
                    <ArrowRight
                      size={18}
                      className="text-brand-300 group-hover:text-gold-400 group-hover:translate-x-1 transition-all"
                    />
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════
          4. WHY CHOOSE US
          ═══════════════════════════════════════════════════════ */}
      <section className="py-20 bg-brand-900 relative overflow-hidden">
        {/* Decorative blurs */}
        <div className="absolute -top-20 -left-20 w-96 h-96 bg-gold-500/5 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-20 -right-20 w-96 h-96 bg-gold-500/5 rounded-full blur-3xl pointer-events-none" />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <SectionHeading
            eyebrow="Why Virasat Realty"
            title="Your Trust, Our Commitment"
            subtitle="We have built a reputation for transparency, quality, and customer satisfaction in every project we deliver."
            light
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {whyChooseUs.map((feature) => (
              <div
                key={feature.title}
                className="group p-7 rounded-2xl bg-brand-800/50 border border-brand-700/50 hover:bg-brand-800 hover:border-gold-500/30 transition-all duration-300 hover:-translate-y-1"
              >
                <div className="w-12 h-12 rounded-xl bg-gold-500/10 group-hover:bg-gold-500/20 flex items-center justify-center mb-5 transition-colors">
                  <feature.icon size={24} className="text-gold-400" />
                </div>
                <h3 className="font-serif text-lg font-bold text-white mb-2">
                  {feature.title}
                </h3>
                <p className="text-brand-300 text-sm leading-relaxed">{feature.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════
          5. TOOLS SHOWCASE
          ═══════════════════════════════════════════════════════ */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <SectionHeading
            eyebrow="Smart Tools"
            title="Plan With Confidence"
            subtitle="Make informed decisions with our suite of free, easy-to-use property tools designed for smart buyers and investors."
          />

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {tools.map((tool) => (
              <Link
                key={tool.title}
                to={tool.to}
                className="group relative p-8 rounded-2xl bg-brand-50 border border-brand-100 hover:border-gold-300 hover:bg-white hover:shadow-xl transition-all duration-300 hover:-translate-y-1 overflow-hidden"
              >
                {/* Decorative corner accent */}
                <div className="absolute top-0 right-0 w-24 h-24 bg-gold-500/5 rounded-bl-full group-hover:bg-gold-500/10 transition-colors" />

                <div className="relative">
                  <div className="w-14 h-14 rounded-xl bg-brand-800 group-hover:bg-gold-500 flex items-center justify-center mb-6 transition-colors">
                    <tool.icon
                      size={28}
                      className="text-gold-400 group-hover:text-brand-900 transition-colors"
                    />
                  </div>
                  <h3 className="font-serif text-xl font-bold text-brand-900 mb-3">
                    {tool.title}
                  </h3>
                  <p className="text-brand-500 text-sm leading-relaxed mb-6">{tool.desc}</p>
                  <span className="inline-flex items-center gap-2 text-brand-800 font-semibold text-sm group-hover:text-gold-600 transition-colors">
                    Try Now
                    <ArrowRight
                      size={16}
                      className="group-hover:translate-x-1 transition-transform"
                    />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════
          6. LOCALITY HIGHLIGHTS
          ═══════════════════════════════════════════════════════ */}
      <section className="py-20 bg-brand-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <SectionHeading
            eyebrow="Neighborhood Guides"
            title="Locality Highlights"
            subtitle="Explore Sohna's most sought-after neighborhoods with insights on walkability, safety, schools, and price trends."
          />

          {loading ? (
            <div className="flex items-center justify-center py-24">
              <Loader2 size={32} className="text-brand-400 animate-spin" />
            </div>
          ) : localities.length === 0 ? (
            <div className="text-center py-20">
              <MapPin size={48} className="text-brand-300 mx-auto mb-4" />
              <p className="text-brand-500">
                Locality guides are being curated. Please check back soon.
              </p>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-10">
                {localities.map((locality) => (
                  <Link
                    key={locality.id}
                    to={`/localities/${locality.slug}`}
                    className="group block bg-white rounded-2xl border border-brand-100 overflow-hidden hover:shadow-2xl transition-all duration-300 hover:-translate-y-1"
                  >
                    {/* Image */}
                    <div className="relative h-64 overflow-hidden">
                      <img
                        src={locality.image_url || FALLBACK_IMG}
                        alt={locality.name}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-brand-900/80 via-brand-900/20 to-transparent" />
                      <div className="absolute bottom-0 left-0 right-0 p-6">
                        <div className="flex items-center gap-2 text-gold-300 text-xs font-semibold uppercase tracking-wider mb-1">
                          <MapPin size={14} />
                          <span>Sohna, Haryana</span>
                        </div>
                        <h3 className="font-serif text-2xl sm:text-3xl font-bold text-white">
                          {locality.name}
                        </h3>
                      </div>
                    </div>

                    {/* Body */}
                    <div className="p-6">
                      {locality.description && (
                        <p className="text-brand-500 text-sm leading-relaxed mb-5 line-clamp-2">
                          {locality.description}
                        </p>
                      )}

                      {/* Stat pills */}
                      <div className="flex flex-wrap gap-2 mb-5">
                        <span className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-brand-50 text-brand-700 text-xs font-medium rounded-full">
                          <Footprints size={13} className="text-gold-600" />
                          <span className="text-brand-400">Walkability:</span>
                          <span className="font-semibold">{locality.walkability_score}/100</span>
                        </span>
                        <span className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-brand-50 text-brand-700 text-xs font-medium rounded-full">
                          <Shield size={13} className="text-gold-600" />
                          <span className="text-brand-400">Safety:</span>
                          <span className="font-semibold">{locality.safety_score}/100</span>
                        </span>
                        <span className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-brand-50 text-brand-700 text-xs font-medium rounded-full">
                          <IndianRupee size={13} className="text-gold-600" />
                          <span className="text-brand-400">Avg:</span>
                          <span className="font-semibold">
                            {formatLocalityPrice(locality.avg_price_per_sqft)}/sqft
                          </span>
                        </span>
                      </div>

                      <div className="flex items-center justify-between pt-4 border-t border-brand-100">
                        <span className="text-sm font-medium text-brand-700">
                          View neighborhood guide
                        </span>
                        <span className="inline-flex items-center gap-1 px-4 py-2 bg-brand-800 group-hover:bg-brand-900 text-white text-sm font-medium rounded-lg transition-colors">
                          Explore <ArrowRight size={14} />
                        </span>
                      </div>
                    </div>
                  </Link>
                ))}
              </div>

              <div className="text-center">
                <Link
                  to="/localities"
                  className="inline-flex items-center gap-2 px-8 py-4 bg-brand-800 hover:bg-brand-900 text-white font-semibold rounded-lg transition-all duration-300 hover:-translate-y-0.5 shadow-lg"
                >
                  Explore Locality Guides
                  <ArrowRight size={18} />
                </Link>
              </div>
            </>
          )}
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════
          7. LATEST FROM BLOG
          ═══════════════════════════════════════════════════════ */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between mb-12 gap-4">
            <div>
              <span className="text-gold-600 text-sm font-semibold uppercase tracking-wider">
                Insights & Resources
              </span>
              <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-bold text-brand-900 mt-3">
                Latest From Blog
              </h2>
            </div>
            <Link
              to="/blog"
              className="inline-flex items-center gap-2 text-brand-800 font-semibold hover:text-gold-600 transition-colors group"
            >
              View All Articles
              <ArrowRight
                size={18}
                className="group-hover:translate-x-1 transition-transform"
              />
            </Link>
          </div>

          {loading ? (
            <div className="flex items-center justify-center py-24">
              <Loader2 size={32} className="text-brand-400 animate-spin" />
            </div>
          ) : blogPosts.length === 0 ? (
            <div className="text-center py-20">
              <Quote size={48} className="text-brand-300 mx-auto mb-4" />
              <p className="text-brand-500">No articles published yet. Check back soon!</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {blogPosts.map((post) => (
                <Link
                  key={post.id}
                  to={`/blog/${post.slug}`}
                  className="group bg-white rounded-2xl border border-brand-100 overflow-hidden hover:shadow-xl transition-all duration-300 hover:-translate-y-1"
                >
                  <div className="relative h-48 overflow-hidden">
                    <img
                      src={post.image_url || FALLBACK_IMG}
                      alt={post.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    <div className="absolute top-3 left-3">
                      <span
                        className={`px-2.5 py-1 rounded-full text-xs font-semibold ${categoryColor(
                          post.category
                        )}`}
                      >
                        {post.category}
                      </span>
                    </div>
                  </div>
                  <div className="p-6">
                    <div className="flex items-center gap-3 text-xs text-brand-400 mb-3">
                      <span className="flex items-center gap-1">
                        <User size={12} /> {post.author}
                      </span>
                      <span className="flex items-center gap-1">
                        <Calendar size={12} /> {formatDate(post.published_at)}
                      </span>
                    </div>
                    <h3 className="font-serif text-lg font-bold text-brand-900 mb-2 group-hover:text-brand-700 transition-colors line-clamp-2">
                      {post.title}
                    </h3>
                    {post.excerpt && (
                      <p className="text-brand-500 text-sm leading-relaxed line-clamp-2 mb-4">
                        {post.excerpt}
                      </p>
                    )}
                    <span className="inline-flex items-center gap-1 text-brand-800 font-semibold text-sm group-hover:text-gold-600 transition-colors">
                      Read More
                      <ArrowRight
                        size={14}
                        className="group-hover:translate-x-1 transition-transform"
                      />
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════
          8. TESTIMONIALS
          ═══════════════════════════════════════════════════════ */}
      <section className="py-20 bg-brand-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <SectionHeading
            eyebrow="Client Stories"
            title="What Our Clients Say"
            subtitle="Real experiences from families and investors who trusted Virasat Realty with their property journey."
          />

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {testimonials.map((testimonial, idx) => (
              <div
                key={idx}
                className="relative p-8 rounded-2xl bg-white border border-brand-100 hover:shadow-xl transition-all duration-300 hover:-translate-y-1"
              >
                {/* Quote icon */}
                <Quote
                  size={40}
                  className="text-gold-200 absolute top-6 right-6"
                  fill="currentColor"
                />

                {/* Stars */}
                <div className="flex items-center gap-1 mb-5">
                  {Array.from({ length: testimonial.rating }).map((_, i) => (
                    <Star
                      key={i}
                      size={18}
                      className="text-gold-500"
                      fill="currentColor"
                    />
                  ))}
                </div>

                {/* Quote */}
                <p className="text-brand-600 leading-relaxed mb-6 relative z-10">
                  “{testimonial.quote}”
                </p>

                {/* Author */}
                <div className="flex items-center gap-3 pt-5 border-t border-brand-100">
                  <div className="w-12 h-12 rounded-full bg-brand-800 flex items-center justify-center text-gold-400 font-serif text-lg font-bold">
                    {testimonial.name.charAt(0)}
                  </div>
                  <div>
                    <div className="font-semibold text-brand-900 text-sm">
                      {testimonial.name}
                    </div>
                    <div className="text-brand-400 text-xs">{testimonial.role}</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════
          9. CTA SECTION
          ═══════════════════════════════════════════════════════ */}
      <section className="relative py-24 bg-brand-900 overflow-hidden">
        {/* Background accent */}
        <div className="absolute inset-0">
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[600px] h-[600px] bg-gold-500/10 rounded-full blur-3xl" />
        </div>

        <div className="relative max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="inline-flex items-center gap-2 px-4 py-2 bg-gold-500/15 backdrop-blur-sm rounded-full border border-gold-400/30 mb-6">
            <CheckCircle2 size={16} className="text-gold-400" />
            <span className="text-gold-300 text-sm font-medium">Free Consultation Available</span>
          </div>

          <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-bold text-white mb-5 leading-tight">
            Ready to Find Your <span className="text-gold-400">Dream Property?</span>
          </h2>
          <p className="text-brand-300 text-lg mb-10 max-w-2xl mx-auto leading-relaxed">
            Let our experts guide you through the best options tailored to your needs and budget.
            Schedule a free consultation or call us today.
          </p>

          <div className="flex flex-wrap justify-center gap-4">
            <Link
              to="/contact"
              className="inline-flex items-center gap-2 px-8 py-4 bg-gold-500 hover:bg-gold-600 text-brand-900 font-semibold rounded-lg transition-all duration-300 hover:-translate-y-0.5 shadow-lg shadow-gold-500/20"
            >
              Schedule a Visit
              <ArrowRight size={18} />
            </Link>
            <a
              href="tel:+917015714787"
              className="inline-flex items-center gap-2 px-8 py-4 bg-white/10 hover:bg-white/20 text-white font-semibold rounded-lg backdrop-blur-sm border border-white/20 transition-all duration-300 hover:-translate-y-0.5"
            >
              <Phone size={18} />
              Call Us Now
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}
