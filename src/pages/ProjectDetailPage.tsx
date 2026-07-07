import { useEffect, useState, useMemo } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  MapPin,
  Bed,
  Bath,
  Maximize,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Loader2,
  ImageIcon,
  Shield,
  ShieldCheck,
  Building,
  Compass,
  Calendar,
  Eye,
  Phone,
  CalendarCheck,
  MessageCircle,
  Star,
  GraduationCap,
  Heart,
  ShoppingBag,
  Bus,
  Video,
  View,
  Share2,
  Link2,
  Check,
  ChevronDown,
  ChevronUp,
  PenLine,
  X,
  Sparkles,
  Clock,
} from 'lucide-react';
import { supabase, type Property, type Review } from '../lib/supabase';
import { useAuth } from '../lib/auth';
import { useCompare } from '../lib/compare';
import LeadModal from '../components/LeadModal';
import EMICalculator from '../components/EMICalculator';

const FALLBACK_IMG =
  'https://images.pexels.com/photos/323780/pexels-photo-323780.jpeg?auto=compress&cs=tinysrgb&w=1600';

const AMENITY_META: Record<
  string,
  { label: string; icon: typeof GraduationCap }
> = {
  schools: { label: 'Schools & Education', icon: GraduationCap },
  hospitals: { label: 'Hospitals & Healthcare', icon: Heart },
  shopping: { label: 'Shopping & Retail', icon: ShoppingBag },
  transport: { label: 'Transport & Connectivity', icon: Bus },
};

export default function ProjectDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const { toggleCompare, isComparing } = useCompare();

  const [property, setProperty] = useState<Property | null>(null);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [similar, setSimilar] = useState<Property[]>([]);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [activeImage, setActiveImage] = useState(0);

  // Lead modal
  const [leadOpen, setLeadOpen] = useState(false);
  const [leadType, setLeadType] = useState<'callback' | 'site_visit'>('callback');

  // Floor plan expand
  const [floorPlanOpen, setFloorPlanOpen] = useState(false);

  // Review form
  const [reviewFormOpen, setReviewFormOpen] = useState(false);
  const [reviewName, setReviewName] = useState('');
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewTitle, setReviewTitle] = useState('');
  const [reviewBody, setReviewBody] = useState('');
  const [reviewSubmitting, setReviewSubmitting] = useState(false);
  const [reviewError, setReviewError] = useState<string | null>(null);
  const [reviewSuccess, setReviewSuccess] = useState(false);

  // Share
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    async function fetchData() {
      if (!id) return;
      setLoading(true);
      setNotFound(false);
      setActiveImage(0);

      const { data, error } = await supabase
        .from('properties')
        .select('*')
        .eq('id', id)
        .maybeSingle();

      if (error || !data) {
        setNotFound(true);
        setLoading(false);
        return;
      }

      const prop = data as Property;
      setProperty(prop);

      // Increment views count (fire and forget)
      supabase
        .from('properties')
        .update({ views_count: (prop.views_count ?? 0) + 1 })
        .eq('id', id)
        .then();

      // Fetch reviews
      const { data: reviewData } = await supabase
        .from('reviews')
        .select('*')
        .eq('property_id', id)
        .order('created_at', { ascending: false });
      if (reviewData) setReviews(reviewData as Review[]);

      // Fetch similar properties (same type, exclude current)
      const { data: similarData } = await supabase
        .from('properties')
        .select('*')
        .eq('type', prop.type)
        .neq('id', id)
        .limit(3);
      if (similarData) setSimilar(similarData as Property[]);

      setLoading(false);
    }
    fetchData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const allImages = useMemo(() => {
    if (!property) return [];
    return [property.image_url, ...(property.gallery || [])].filter(Boolean) as string[];
  }, [property]);

  const avgRating = useMemo(() => {
    if (reviews.length === 0) return 0;
    return reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length;
  }, [reviews]);

  const daysSinceListing = useMemo(() => {
    if (!property) return 0;
    const created = new Date(property.created_at).getTime();
    const now = Date.now();
    return Math.max(0, Math.floor((now - created) / (1000 * 60 * 60 * 24)));
  }, [property]);

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore
    }
  };

  const openLead = (type: 'callback' | 'site_visit') => {
    setLeadType(type);
    setLeadOpen(true);
  };

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setReviewError(null);

    if (!user) {
      setReviewError('Please sign in to write a review.');
      return;
    }

    setReviewSubmitting(true);
    const { data, error } = await supabase
      .from('reviews')
      .insert({
        property_id: id,
        user_id: user.id,
        reviewer_name: reviewName,
        rating: reviewRating,
        title: reviewTitle || null,
        body: reviewBody || null,
        is_verified_buyer: false,
      })
      .select()
      .single();

    if (error) {
      setReviewError('Could not submit review. Please try again.');
      setReviewSubmitting(false);
      return;
    }

    if (data) {
      setReviews([data as Review, ...reviews]);
    }
    setReviewSuccess(true);
    setReviewSubmitting(false);
    setReviewName('');
    setReviewRating(5);
    setReviewTitle('');
    setReviewBody('');
    setTimeout(() => {
      setReviewSuccess(false);
      setReviewFormOpen(false);
    }, 2000);
  };

  /* ---------------- Loading ---------------- */
  if (loading) {
    return (
      <div className="pt-20 min-h-screen flex items-center justify-center bg-brand-50">
        <div className="text-center">
          <Loader2 size={40} className="text-gold-500 animate-spin mx-auto mb-4" />
          <p className="text-brand-500 font-medium">Loading property details…</p>
        </div>
      </div>
    );
  }

  /* ---------------- Not Found ---------------- */
  if (notFound || !property) {
    return (
      <div className="pt-20 min-h-screen flex items-center justify-center bg-brand-50">
        <div className="text-center max-w-md mx-auto px-4">
          <div className="w-20 h-20 bg-brand-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <Building size={36} className="text-brand-400" />
          </div>
          <h2 className="font-serif text-3xl font-bold text-brand-900 mb-3">
            Project Not Found
          </h2>
          <p className="text-brand-500 mb-8">
            The property you are looking for may have been removed or does not exist.
          </p>
          <Link
            to="/projects"
            className="inline-flex items-center gap-2 px-6 py-3 bg-brand-800 text-white rounded-lg font-medium hover:bg-brand-900 transition-colors"
          >
            <ArrowLeft size={18} /> Back to Projects
          </Link>
        </div>
      </div>
    );
  }

  const statusStyles: Record<string, string> = {
    available: 'bg-green-100 text-green-800 border-green-200',
    'sold out': 'bg-red-100 text-red-800 border-red-200',
    'coming soon': 'bg-gold-100 text-gold-800 border-gold-200',
  };
  const statusDot: Record<string, string> = {
    available: 'bg-green-500',
    'sold out': 'bg-red-500',
    'coming soon': 'bg-gold-500',
  };

  const nearby = property.nearby_amenities ?? {};
  const nearbyCategories = Object.keys(nearby).filter(
    (k) => Array.isArray(nearby[k]) && (nearby[k] as any[]).length > 0
  );

  const whatsappText = encodeURIComponent(
    `I am interested in ${property.title}`
  );

  return (
    <div className="pt-20 min-h-screen bg-white">
      {/* ============ BREADCRUMB ============ */}
      <div className="bg-brand-50 border-b border-brand-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <nav className="flex items-center gap-2 text-sm flex-wrap">
            <Link to="/" className="text-brand-400 hover:text-brand-600 transition-colors">
              Home
            </Link>
            <span className="text-brand-300">/</span>
            <Link to="/projects" className="text-brand-400 hover:text-brand-600 transition-colors">
              Projects
            </Link>
            <span className="text-brand-300">/</span>
            <span className="text-brand-700 font-medium truncate max-w-[200px] sm:max-w-xs">
              {property.title}
            </span>
          </nav>
        </div>
      </div>

      {/* ============ IMAGE GALLERY ============ */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-4">
        <div className="grid grid-cols-1 gap-4">
          {/* Main image */}
          <div className="relative rounded-2xl overflow-hidden bg-brand-100 aspect-[16/10] sm:aspect-[16/9] group">
            {allImages.length > 0 ? (
              <img
                src={allImages[activeImage] || FALLBACK_IMG}
                alt={property.title}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center">
                <ImageIcon size={56} className="text-brand-300" />
              </div>
            )}

            {/* Gradient overlay for legibility */}
            <div className="absolute inset-0 bg-gradient-to-t from-black/30 via-transparent to-transparent pointer-events-none" />

            {/* Status badge */}
            <div className="absolute top-4 left-4 flex items-center gap-2">
              <span
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold uppercase tracking-wide border backdrop-blur-sm ${
                  statusStyles[property.status] || 'bg-brand-100 text-brand-800 border-brand-200'
                }`}
              >
                <span className={`w-1.5 h-1.5 rounded-full ${statusDot[property.status] || 'bg-brand-500'}`} />
                {property.status}
              </span>
              {property.is_verified && (
                <span className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-semibold bg-white/90 backdrop-blur-sm text-brand-800 border border-white/40">
                  <ShieldCheck size={14} className="text-green-600" />
                  Verified
                </span>
              )}
            </div>

            {/* Virtual tour / video buttons */}
            <div className="absolute top-4 right-4 flex items-center gap-2">
              {property.virtual_tour_url && (
                <a
                  href={property.virtual_tour_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold bg-brand-900/80 backdrop-blur-sm text-white hover:bg-brand-900 transition-colors"
                >
                  <View size={14} /> Virtual Tour
                </a>
              )}
              {property.video_url && (
                <a
                  href={property.video_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold bg-white/90 backdrop-blur-sm text-brand-800 hover:bg-white transition-colors"
                >
                  <Video size={14} /> Watch Video
                </a>
              )}
            </div>

            {/* Image counter */}
            {allImages.length > 1 && (
              <div className="absolute bottom-4 right-4 px-3 py-1 rounded-full text-xs font-medium bg-black/50 backdrop-blur-sm text-white">
                {activeImage + 1} / {allImages.length}
              </div>
            )}
          </div>

          {/* Thumbnail strip */}
          {allImages.length > 1 && (
            <div className="flex gap-3 overflow-x-auto pb-2 -mx-1 px-1">
              {allImages.map((img, idx) => (
                <button
                  key={idx}
                  onClick={() => setActiveImage(idx)}
                  className={`shrink-0 w-24 h-20 sm:w-28 sm:h-22 rounded-xl overflow-hidden border-2 transition-all ${
                    activeImage === idx
                      ? 'border-gold-500 ring-2 ring-gold-200'
                      : 'border-transparent hover:border-brand-300 opacity-70 hover:opacity-100'
                  }`}
                >
                  <img src={img} alt={`${property.title} ${idx + 1}`} className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* ============ MAIN CONTENT ============ */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* ---------- LEFT COLUMN (2/3) ---------- */}
          <div className="lg:col-span-2 space-y-10">
            {/* 3a. Header */}
            <div>
              <div className="flex items-center gap-2 flex-wrap mb-4">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-brand-100 text-brand-800 capitalize">
                  <Building size={13} />
                  {property.type}
                </span>
                {property.vastu_compliant && (
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-gold-50 text-gold-800 border border-gold-200">
                    <Compass size={13} />
                    Vastu Compliant
                  </span>
                )}
              </div>

              <h1 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-bold text-brand-900 leading-tight mb-4">
                {property.title}
              </h1>

              <div className="flex items-center gap-2 text-brand-600 mb-3">
                <MapPin size={18} className="text-gold-600 shrink-0" />
                <span className="text-base">{property.location}</span>
              </div>

              {property.rera_number && (
                <div className="group inline-flex items-center gap-2 mb-2">
                  <div className="relative">
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-green-50 text-green-800 border border-green-200">
                      <Shield size={13} />
                      RERA: {property.rera_number}
                    </span>
                    <span className="absolute left-1/2 -translate-x-1/2 -bottom-9 whitespace-nowrap px-2 py-1 rounded bg-brand-900 text-white text-xs opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-10">
                      RERA Registered
                    </span>
                  </div>
                </div>
              )}

              {property.builder && (
                <div className="flex items-center gap-2 text-brand-600 text-sm mt-3">
                  <Building size={16} className="text-brand-400" />
                  <span>by </span>
                  <span className="font-semibold text-brand-800">{property.builder}</span>
                </div>
              )}

              {/* Key stats row */}
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mt-6">
                {property.bedrooms !== null && property.bedrooms !== undefined && (
                  <StatCard icon={<Bed size={20} />} label="Bedrooms" value={`${property.bedrooms} BHK`} />
                )}
                {property.bathrooms !== null && property.bathrooms !== undefined && (
                  <StatCard icon={<Bath size={20} />} label="Bathrooms" value={`${property.bathrooms}`} />
                )}
                {property.area && (
                  <StatCard icon={<Maximize size={20} />} label="Area" value={property.area} />
                )}
                {property.facing && (
                  <StatCard icon={<Compass size={20} />} label="Facing" value={property.facing} />
                )}
                {property.age && (
                  <StatCard icon={<Clock size={20} />} label="Age" value={property.age} />
                )}
                {property.furnishing && (
                  <StatCard icon={<Sparkles size={20} />} label="Furnishing" value={property.furnishing} />
                )}
              </div>
            </div>

            {/* 3b. Description */}
            {property.description && (
              <section>
                <h2 className="font-serif text-2xl font-bold text-brand-900 mb-4">
                  About this property
                </h2>
                <p className="text-brand-600 leading-relaxed whitespace-pre-line">
                  {property.description}
                </p>
              </section>
            )}

            {/* 3c. Features & Amenities */}
            {property.features && property.features.length > 0 && (
              <section>
                <h2 className="font-serif text-2xl font-bold text-brand-900 mb-5">
                  Features & Amenities
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {property.features.map((feature, idx) => (
                    <div
                      key={idx}
                      className="flex items-center gap-3 p-3 rounded-xl bg-brand-50 border border-brand-100"
                    >
                      <CheckCircle2 size={20} className="text-gold-600 shrink-0" />
                      <span className="text-brand-700 text-sm font-medium">{feature}</span>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {/* 3d. Floor Plan */}
            {property.floor_plan_url && (
              <section>
                <button
                  onClick={() => setFloorPlanOpen((v) => !v)}
                  className="w-full flex items-center justify-between p-5 rounded-2xl bg-brand-50 border border-brand-100 hover:border-gold-300 transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg bg-gold-50 text-gold-700 flex items-center justify-center">
                      <Maximize size={20} />
                    </div>
                    <div className="text-left">
                      <h2 className="font-serif text-xl font-bold text-brand-900">Floor Plan</h2>
                      <p className="text-sm text-brand-500">View the layout of this property</p>
                    </div>
                  </div>
                  {floorPlanOpen ? (
                    <ChevronUp size={22} className="text-brand-400" />
                  ) : (
                    <ChevronDown size={22} className="text-brand-400" />
                  )}
                </button>
                {floorPlanOpen && (
                  <div className="mt-4 rounded-2xl overflow-hidden border border-brand-100 bg-brand-50 p-4">
                    <img
                      src={property.floor_plan_url}
                      alt={`${property.title} floor plan`}
                      className="w-full h-auto rounded-lg"
                    />
                  </div>
                )}
              </section>
            )}

            {/* 3e. Nearby Amenities */}
            {nearbyCategories.length > 0 && (
              <section>
                <h2 className="font-serif text-2xl font-bold text-brand-900 mb-5">
                  Nearby Amenities
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  {nearbyCategories.map((category) => {
                    const meta = AMENITY_META[category.toLowerCase()];
                    const Icon = meta?.icon || MapPin;
                    const items = (nearby[category] as any[]).filter(Boolean);
                    return (
                      <div
                        key={category}
                        className="bg-white rounded-2xl border border-brand-100 p-5 hover:shadow-md transition-shadow"
                      >
                        <div className="flex items-center gap-3 mb-4">
                          <div className="w-10 h-10 rounded-lg bg-gold-50 text-gold-700 flex items-center justify-center">
                            <Icon size={18} />
                          </div>
                          <h3 className="font-serif text-lg font-bold text-brand-900">
                            {meta?.label || capitalize(category)}
                          </h3>
                        </div>
                        <ul className="space-y-2">
                          {items.map((item, i) => {
                            const label =
                              typeof item === 'string'
                                ? item
                                : item.name || item.label || '—';
                            const distance =
                              typeof item === 'object' && item !== null
                                ? item.distance
                                : null;
                            return (
                              <li
                                key={i}
                                className="flex items-center justify-between gap-3 text-sm py-1.5 border-b border-brand-50 last:border-0"
                              >
                                <span className="text-brand-700">{label}</span>
                                {distance && (
                                  <span className="text-brand-400 text-xs whitespace-nowrap">
                                    {distance}
                                  </span>
                                )}
                              </li>
                            );
                          })}
                        </ul>
                      </div>
                    );
                  })}
                </div>
              </section>
            )}

            {/* 3f. Reviews */}
            <section id="reviews">
              <div className="flex items-center justify-between flex-wrap gap-3 mb-5">
                <div>
                  <h2 className="font-serif text-2xl font-bold text-brand-900">
                    Resident Reviews
                  </h2>
                  <div className="flex items-center gap-2 mt-1">
                    <div className="flex items-center gap-0.5">
                      {[1, 2, 3, 4, 5].map((i) => (
                        <Star
                          key={i}
                          size={18}
                          className={
                            i <= Math.round(avgRating)
                              ? 'fill-gold-400 text-gold-400'
                              : 'text-brand-200'
                          }
                        />
                      ))}
                    </div>
                    <span className="text-sm font-semibold text-brand-800">
                      {avgRating.toFixed(1)}
                    </span>
                    <span className="text-sm text-brand-400">
                      ({reviews.length} {reviews.length === 1 ? 'review' : 'reviews'})
                    </span>
                  </div>
                </div>
                <button
                  onClick={() => setReviewFormOpen((v) => !v)}
                  className="inline-flex items-center gap-2 px-4 py-2 bg-brand-800 text-white text-sm font-medium rounded-lg hover:bg-brand-900 transition-colors"
                >
                  <PenLine size={16} />
                  Write a Review
                </button>
              </div>

              {/* Review form */}
              {reviewFormOpen && (
                <div className="mb-6 p-6 rounded-2xl border border-brand-100 bg-brand-50">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="font-serif text-lg font-bold text-brand-900">
                      Share your experience
                    </h3>
                    <button
                      onClick={() => setReviewFormOpen(false)}
                      className="text-brand-400 hover:text-brand-700 transition-colors"
                    >
                      <X size={20} />
                    </button>
                  </div>

                  {reviewSuccess ? (
                    <div className="flex items-center gap-3 p-4 rounded-xl bg-green-50 border border-green-200">
                      <CheckCircle2 size={22} className="text-green-600 shrink-0" />
                      <p className="text-green-800 font-medium">
                        Thank you! Your review has been submitted.
                      </p>
                    </div>
                  ) : !user ? (
                    <div className="flex flex-col items-center text-center py-6">
                      <p className="text-brand-600 mb-4">
                        Please sign in to write a review.
                      </p>
                      <Link
                        to="/projects"
                        className="text-brand-700 font-medium underline hover:text-brand-900"
                      >
                        Sign in to continue
                      </Link>
                    </div>
                  ) : (
                    <form onSubmit={handleReviewSubmit} className="space-y-4">
                      <div>
                        <label className="block text-sm font-medium text-brand-700 mb-1.5">
                          Your Name *
                        </label>
                        <input
                          type="text"
                          required
                          value={reviewName}
                          onChange={(e) => setReviewName(e.target.value)}
                          className="w-full px-4 py-2.5 rounded-lg border border-brand-200 focus:border-brand-500 focus:ring-2 focus:ring-brand-200 outline-none transition-all bg-white"
                          placeholder="Enter your name"
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-brand-700 mb-1.5">
                          Rating
                        </label>
                        <div className="flex items-center gap-1">
                          {[1, 2, 3, 4, 5].map((i) => (
                            <button
                              key={i}
                              type="button"
                              onClick={() => setReviewRating(i)}
                              className="p-1"
                            >
                              <Star
                                size={28}
                                className={
                                  i <= reviewRating
                                    ? 'fill-gold-400 text-gold-400 transition-all'
                                    : 'text-brand-200 hover:text-gold-300 transition-all'
                                }
                              />
                            </button>
                          ))}
                          <span className="ml-2 text-sm font-medium text-brand-700">
                            {reviewRating} / 5
                          </span>
                        </div>
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-brand-700 mb-1.5">
                          Title
                        </label>
                        <input
                          type="text"
                          value={reviewTitle}
                          onChange={(e) => setReviewTitle(e.target.value)}
                          className="w-full px-4 py-2.5 rounded-lg border border-brand-200 focus:border-brand-500 focus:ring-2 focus:ring-brand-200 outline-none transition-all bg-white"
                          placeholder="Summarize your experience"
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-brand-700 mb-1.5">
                          Review
                        </label>
                        <textarea
                          value={reviewBody}
                          onChange={(e) => setReviewBody(e.target.value)}
                          rows={4}
                          className="w-full px-4 py-2.5 rounded-lg border border-brand-200 focus:border-brand-500 focus:ring-2 focus:ring-brand-200 outline-none transition-all resize-none bg-white"
                          placeholder="Tell others about your experience…"
                        />
                      </div>

                      {reviewError && (
                        <p className="text-sm text-red-600">{reviewError}</p>
                      )}

                      <button
                        type="submit"
                        disabled={reviewSubmitting}
                        className="inline-flex items-center gap-2 px-6 py-2.5 bg-brand-900 text-white rounded-lg font-medium hover:bg-brand-800 transition-colors disabled:opacity-50"
                      >
                        {reviewSubmitting ? (
                          <Loader2 size={18} className="animate-spin" />
                        ) : (
                          <Check size={18} />
                        )}
                        {reviewSubmitting ? 'Submitting…' : 'Submit Review'}
                      </button>
                    </form>
                  )}
                </div>
              )}

              {/* Review list */}
              {reviews.length === 0 ? (
                <div className="text-center py-12 bg-brand-50 rounded-2xl border border-brand-100">
                  <Star size={36} className="text-brand-300 mx-auto mb-3" />
                  <p className="text-brand-500">
                    No reviews yet. Be the first to share your experience.
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  {reviews.map((review) => (
                    <div
                      key={review.id}
                      className="p-5 rounded-2xl border border-brand-100 bg-white hover:shadow-sm transition-shadow"
                    >
                      <div className="flex items-start justify-between gap-4 mb-3">
                        <div>
                          <div className="flex items-center gap-2 mb-1">
                            <div className="flex items-center gap-0.5">
                              {[1, 2, 3, 4, 5].map((i) => (
                                <Star
                                  key={i}
                                  size={14}
                                  className={
                                    i <= review.rating
                                      ? 'fill-gold-400 text-gold-400'
                                      : 'text-brand-200'
                                  }
                                />
                              ))}
                            </div>
                            {review.is_verified_buyer && (
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-semibold bg-green-50 text-green-700 border border-green-200">
                                <ShieldCheck size={11} />
                                Verified Buyer
                              </span>
                            )}
                          </div>
                          {review.title && (
                            <h4 className="font-serif text-base font-bold text-brand-900">
                              {review.title}
                            </h4>
                          )}
                        </div>
                        <span className="text-xs text-brand-400 whitespace-nowrap">
                          {formatDate(review.created_at)}
                        </span>
                      </div>
                      {review.body && (
                        <p className="text-brand-600 text-sm leading-relaxed mb-3">
                          {review.body}
                        </p>
                      )}
                      <div className="text-sm font-medium text-brand-800">
                        — {review.reviewer_name}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </div>

          {/* ---------- RIGHT COLUMN (sticky sidebar) ---------- */}
          <div className="lg:col-span-1">
            <div className="lg:sticky lg:top-24 space-y-5">
              {/* 3g. Price box */}
              <div className="rounded-2xl border border-brand-200 bg-white p-6 shadow-sm">
                <div className="text-brand-500 text-sm mb-1">Starting Price</div>
                <div className="font-serif text-3xl sm:text-4xl font-bold text-brand-900 mb-1">
                  {property.price}
                </div>
                {property.price_per_sqft != null && (
                  <div className="text-sm text-brand-500 mb-4">
                    ₹{property.price_per_sqft.toLocaleString('en-IN')} / sq.ft.
                  </div>
                )}

                <div className="space-y-2.5 pt-4 border-t border-brand-100">
                  {property.possession_date && (
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-brand-500 flex items-center gap-2">
                        <Calendar size={15} className="text-brand-400" />
                        Possession
                      </span>
                      <span className="font-medium text-brand-800">
                        {formatDate(property.possession_date)}
                      </span>
                    </div>
                  )}
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-brand-500 flex items-center gap-2">
                      <Clock size={15} className="text-brand-400" />
                      Listed
                    </span>
                    <span className="font-medium text-brand-800">
                      {daysSinceListing} {daysSinceListing === 1 ? 'day' : 'days'} ago
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-brand-500 flex items-center gap-2">
                      <Eye size={15} className="text-brand-400" />
                      Views
                    </span>
                    <span className="font-medium text-brand-800">
                      {(property.views_count ?? 0) + 1}
                    </span>
                  </div>
                </div>
              </div>

              {/* 3h. CTA buttons */}
              <div className="space-y-3">
                <button
                  onClick={() => openLead('callback')}
                  className="w-full inline-flex items-center justify-center gap-2 px-5 py-3.5 bg-brand-900 text-white rounded-xl font-semibold hover:bg-brand-800 transition-colors shadow-sm"
                >
                  <Phone size={18} />
                  Request Callback
                </button>
                <button
                  onClick={() => openLead('site_visit')}
                  className="w-full inline-flex items-center justify-center gap-2 px-5 py-3.5 bg-gold-500 text-brand-900 rounded-xl font-semibold hover:bg-gold-600 transition-colors shadow-sm"
                >
                  <CalendarCheck size={18} />
                  Schedule Site Visit
                </button>
                <a
                  href={`https://wa.me/917015714787?text=${whatsappText}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full inline-flex items-center justify-center gap-2 px-5 py-3.5 bg-green-600 text-white rounded-xl font-semibold hover:bg-green-700 transition-colors shadow-sm"
                >
                  <MessageCircle size={18} />
                  WhatsApp
                </a>
              </div>

              {/* Compare toggle */}
              <button
                onClick={() => toggleCompare(property.id)}
                className={`w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl font-medium border transition-colors ${
                  isComparing(property.id)
                    ? 'bg-brand-800 text-white border-brand-800 hover:bg-brand-900'
                    : 'bg-white text-brand-700 border-brand-200 hover:border-brand-400'
                }`}
              >
                <CheckCircle2 size={18} />
                {isComparing(property.id) ? 'Added to Compare' : 'Add to Compare'}
              </button>

              {/* 3i. EMI Calculator */}
              <div className="rounded-2xl border border-brand-100 bg-brand-50 p-5">
                <EMICalculator
                  defaultPrice={property.price_value ?? 4500000}
                  compact
                />
              </div>

              {/* 3j. Share */}
              <div className="rounded-2xl border border-brand-100 bg-white p-5">
                <div className="flex items-center gap-2 mb-3">
                  <Share2 size={18} className="text-brand-500" />
                  <h3 className="font-serif text-base font-bold text-brand-900">
                    Share this property
                  </h3>
                </div>
                <button
                  onClick={handleCopyLink}
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg border border-brand-200 text-brand-700 text-sm font-medium hover:bg-brand-50 transition-colors"
                >
                  {copied ? (
                    <>
                      <Check size={16} className="text-green-600" />
                      Link Copied!
                    </>
                  ) : (
                    <>
                      <Link2 size={16} />
                      Copy Link
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ============ SIMILAR PROPERTIES ============ */}
      {similar.length > 0 && (
        <section className="bg-brand-50 border-t border-brand-100 mt-8">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
            <div className="flex items-center justify-between flex-wrap gap-3 mb-8">
              <div>
                <h2 className="font-serif text-2xl sm:text-3xl font-bold text-brand-900">
                  Similar Properties
                </h2>
                <p className="text-brand-500 text-sm mt-1">
                  Other {property.type} projects you may like
                </p>
              </div>
              <Link
                to="/projects"
                className="inline-flex items-center gap-1 text-sm font-medium text-brand-600 hover:text-brand-800 transition-colors"
              >
                View all <ArrowRight size={14} />
              </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {similar.map((p) => (
                <Link
                  key={p.id}
                  to={`/projects/${p.id}`}
                  className="group bg-white rounded-2xl border border-brand-100 overflow-hidden hover:shadow-xl transition-all duration-300 hover:-translate-y-1"
                >
                  <div className="relative h-52 overflow-hidden">
                    <img
                      src={p.image_url || FALLBACK_IMG}
                      alt={p.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    <div className="absolute top-3 left-3">
                      <span
                        className={`px-2.5 py-1 rounded-full text-xs font-semibold uppercase ${
                          p.status === 'available'
                            ? 'bg-green-500 text-white'
                            : p.status === 'sold out'
                            ? 'bg-red-500 text-white'
                            : 'bg-gold-500 text-brand-900'
                        }`}
                      >
                        {p.status}
                      </span>
                    </div>
                  </div>
                  <div className="p-5">
                    <div className="flex items-center gap-1 text-brand-400 text-xs mb-2">
                      <MapPin size={13} />
                      <span className="truncate">{p.location}</span>
                    </div>
                    <h3 className="font-serif text-lg font-bold text-brand-900 mb-3 group-hover:text-brand-700 transition-colors line-clamp-1">
                      {p.title}
                    </h3>
                    <div className="flex items-center justify-between pt-3 border-t border-brand-100">
                      <div>
                        <div className="text-xs text-brand-400">Price</div>
                        <div className="font-serif text-base font-bold text-brand-800">
                          {p.price}
                        </div>
                      </div>
                      <span className="inline-flex items-center gap-1 text-sm font-medium text-gold-700 group-hover:text-gold-800">
                        Details <ArrowRight size={14} />
                      </span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Lead Modal */}
      <LeadModal
        isOpen={leadOpen}
        onClose={() => setLeadOpen(false)}
        propertyId={property.id}
        propertyTitle={property.title}
        defaultType={leadType}
      />
    </div>
  );
}

/* ---------------- Helper components ---------------- */

function StatCard({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
}) {
  return (
    <div className="p-4 bg-brand-50 rounded-xl border border-brand-100">
      <div className="text-gold-600 mb-2">{icon}</div>
      <div className="text-brand-900 font-semibold text-sm">{value}</div>
      <div className="text-brand-400 text-xs">{label}</div>
    </div>
  );
}

/* ---------------- Helpers ---------------- */

function formatDate(iso: string): string {
  try {
    const d = new Date(iso);
    return d.toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
  } catch {
    return iso;
  }
}

function capitalize(s: string): string {
  return s.charAt(0).toUpperCase() + s.slice(1);
}
