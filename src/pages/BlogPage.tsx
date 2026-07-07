import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Calendar,
  User,
  ArrowRight,
  ArrowLeft,
  Loader2,
  Newspaper,
} from 'lucide-react';
import { supabase, type BlogPost } from '../lib/supabase';

const CATEGORIES = ['All', 'Buying Guide', 'Legal', 'Market Trends', 'Locality Guide'];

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

export default function BlogPage() {
  const [posts, setPosts] = useState<BlogPost[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeCategory, setActiveCategory] = useState('All');

  useEffect(() => {
    async function fetchPosts() {
      const { data, error } = await supabase
        .from('blog_posts')
        .select('*')
        .eq('published', true)
        .order('published_at', { ascending: false });
      if (!error && data) {
        setPosts(data as BlogPost[]);
      }
      setLoading(false);
    }
    fetchPosts();
  }, []);

  const filtered = activeCategory === 'All'
    ? posts
    : posts.filter((p) => p.category === activeCategory);

  const featured = filtered[0];
  const rest = filtered.slice(1);

  return (
    <div className="pt-20 min-h-screen bg-white">
      {/* Header */}
      <div className="bg-brand-900 py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <span className="text-gold-400 text-sm font-semibold uppercase tracking-wider">Insights & Resources</span>
          <h1 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-bold text-white mt-2 mb-4">
            Virasat Realty Blog
          </h1>
          <p className="text-brand-300 max-w-2xl">
            Expert insights, buying guides, market trends, and locality spotlights to help you make
            informed real estate decisions in Sohna and beyond.
          </p>
        </div>
      </div>

      {/* Category Filter */}
      <div className="sticky top-16 z-30 bg-white border-b border-brand-100 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center gap-2 flex-wrap">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                onClick={() => setActiveCategory(cat)}
                className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${
                  activeCategory === cat
                    ? 'bg-brand-800 text-white'
                    : 'bg-brand-50 text-brand-600 hover:bg-brand-100'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Loading State */}
        {loading && (
          <div className="flex items-center justify-center py-24">
            <Loader2 size={32} className="text-brand-400 animate-spin" />
          </div>
        )}

        {/* Empty State */}
        {!loading && filtered.length === 0 && (
          <div className="text-center py-24">
            <div className="w-20 h-20 rounded-full bg-brand-50 flex items-center justify-center mx-auto mb-6">
              <Newspaper size={36} className="text-brand-300" />
            </div>
            <h3 className="font-serif text-xl font-semibold text-brand-800 mb-2">
              No articles found
            </h3>
            <p className="text-brand-500 mb-6">
              {activeCategory === 'All'
                ? 'Check back soon for new content.'
                : `No articles in the "${activeCategory}" category yet.`}
            </p>
            {activeCategory !== 'All' && (
              <button
                onClick={() => setActiveCategory('All')}
                className="inline-flex items-center gap-2 px-6 py-3 bg-brand-50 hover:bg-brand-100 text-brand-700 font-medium rounded-lg transition-colors"
              >
                <ArrowLeft size={16} /> View All Articles
              </button>
            )}
          </div>
        )}

        {/* Featured Post + Grid */}
        {!loading && filtered.length > 0 && (
          <>
            {/* Featured Post */}
            {featured && (
              <Link
                to={`/blog/${featured.slug}`}
                className="group block mb-12"
              >
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-center bg-brand-50 rounded-2xl overflow-hidden hover:shadow-xl transition-all duration-300">
                  <div className="relative h-64 lg:h-96 overflow-hidden">
                    <img
                      src={featured.image_url || 'https://images.pexels.com/photos/323780/pexels-photo-323780.jpeg?auto=compress&cs=tinysrgb&w=1200'}
                      alt={featured.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    <div className="absolute top-4 left-4">
                      <span className={`px-3 py-1 rounded-full text-xs font-semibold ${categoryColor(featured.category)}`}>
                        {featured.category}
                      </span>
                    </div>
                  </div>
                  <div className="p-8 lg:p-12">
                    <div className="flex items-center gap-4 text-sm text-brand-400 mb-4">
                      <span className="flex items-center gap-1">
                        <User size={14} /> {featured.author}
                      </span>
                      <span className="flex items-center gap-1">
                        <Calendar size={14} /> {formatDate(featured.published_at)}
                      </span>
                    </div>
                    <h2 className="font-serif text-2xl sm:text-3xl lg:text-4xl font-bold text-brand-900 mb-4 group-hover:text-brand-700 transition-colors leading-tight">
                      {featured.title}
                    </h2>
                    {featured.excerpt && (
                      <p className="text-brand-500 leading-relaxed mb-6 line-clamp-3">
                        {featured.excerpt}
                      </p>
                    )}
                    <span className="inline-flex items-center gap-2 text-brand-800 font-semibold text-sm group-hover:text-gold-600 transition-colors">
                      Read Article <ArrowRight size={16} className="group-hover:translate-x-1 transition-transform" />
                    </span>
                  </div>
                </div>
              </Link>
            )}

            {/* Grid of remaining posts */}
            {rest.length > 0 && (
              <>
                <h3 className="font-serif text-2xl font-bold text-brand-900 mb-6">
                  {activeCategory === 'All' ? 'Latest Articles' : `More in ${activeCategory}`}
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                  {rest.map((post) => (
                    <Link
                      key={post.id}
                      to={`/blog/${post.slug}`}
                      className="group bg-white rounded-2xl border border-brand-100 overflow-hidden hover:shadow-xl transition-all duration-300 hover:-translate-y-1"
                    >
                      <div className="relative h-48 overflow-hidden">
                        <img
                          src={post.image_url || 'https://images.pexels.com/photos/323780/pexels-photo-323780.jpeg?auto=compress&cs=tinysrgb&w=800'}
                          alt={post.title}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        />
                        <div className="absolute top-3 left-3">
                          <span className={`px-2.5 py-1 rounded-full text-xs font-semibold ${categoryColor(post.category)}`}>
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
                          Read More <ArrowRight size={14} className="group-hover:translate-x-1 transition-transform" />
                        </span>
                      </div>
                    </Link>
                  ))}
                </div>
              </>
            )}
          </>
        )}
      </div>
    </div>
  );
}
