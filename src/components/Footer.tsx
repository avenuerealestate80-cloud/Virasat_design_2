import { Link } from 'react-router-dom';
import { Phone, Mail, MapPin, Clock, Facebook, Instagram, Linkedin, Twitter } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="bg-brand-900 text-brand-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 md:py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 md:gap-12">
          <div>
            <div className="flex items-center gap-2 mb-4">
              <div className="w-10 h-10 rounded-lg bg-brand-800 flex items-center justify-center">
                <span className="font-serif font-bold text-lg text-gold-400">V</span>
              </div>
              <span className="font-serif text-xl font-bold text-white">
                Virasat<span className="font-light">Realty</span>
              </span>
            </div>
            <p className="text-sm text-brand-300 leading-relaxed mb-4">
              Building trust, delivering dreams. Your trusted real estate partner in Sohna, Haryana.
            </p>
            <div className="flex gap-3">
              {[Facebook, Instagram, Linkedin, Twitter].map((Icon, i) => (
                <a
                  key={i}
                  href="#"
                  className="w-9 h-9 rounded-lg bg-brand-800 hover:bg-gold-500 transition-colors flex items-center justify-center"
                >
                  <Icon className="w-4 h-4" />
                </a>
              ))}
            </div>
          </div>

          <div>
            <h3 className="font-serif text-lg text-white mb-4">Quick Links</h3>
            <ul className="space-y-2.5">
              {[
                { to: '/', label: 'Home' },
                { to: '/projects', label: 'Our Projects' },
                { to: '/localities', label: 'Locality Guides' },
                { to: '/blog', label: 'Blog & Guides' },
                { to: '/about', label: 'About Us' },
                { to: '/contact', label: 'Contact' },
              ].map((link) => (
                <li key={link.to}>
                  <Link to={link.to} className="text-sm text-brand-300 hover:text-gold-400 transition-colors">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="font-serif text-lg text-white mb-4">Tools & Resources</h3>
            <ul className="space-y-2.5">
              {[
                { to: '/tools', label: 'EMI Calculator' },
                { to: '/tools', label: 'ROI Calculator' },
                { to: '/tools', label: 'Land Area Converter' },
                { to: '/compare', label: 'Compare Properties' },
                { to: '/favorites', label: 'My Favorites' },
              ].map((link, i) => (
                <li key={i}>
                  <Link to={link.to} className="text-sm text-brand-300 hover:text-gold-400 transition-colors">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="font-serif text-lg text-white mb-4">Get in Touch</h3>
            <ul className="space-y-3">
              <li className="flex items-start gap-3">
                <MapPin className="w-5 h-5 text-gold-400 shrink-0 mt-0.5" />
                <span className="text-sm text-brand-300">Sector 33, Sohna Road, Sohna, Haryana 122103</span>
              </li>
              <li>
                <a href="tel:+917015714787" className="flex items-center gap-3 text-sm text-brand-300 hover:text-gold-400 transition-colors">
                  <Phone className="w-5 h-5 text-gold-400 shrink-0" />
                  +91 70157 14787
                </a>
              </li>
              <li>
                <a href="mailto:avenuerealestate80@gmail.com" className="flex items-center gap-3 text-sm text-brand-300 hover:text-gold-400 transition-colors">
                  <Mail className="w-5 h-5 text-gold-400 shrink-0" />
                  avenuerealestate80@gmail.com
                </a>
              </li>
              <li className="flex items-start gap-3">
                <Clock className="w-5 h-5 text-gold-400 shrink-0 mt-0.5" />
                <span className="text-sm text-brand-300">Mon - Sat: 9:00 AM - 7:00 PM</span>
              </li>
            </ul>
          </div>
        </div>
      </div>

      <div className="border-t border-brand-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <p className="text-sm text-brand-400">© {new Date().getFullYear()} Virasat Realty. All rights reserved.</p>
          </div>
        </div>
      </div>
    </footer>
  );
}
