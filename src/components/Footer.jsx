import { Film, Database } from 'lucide-react';
import { Link } from 'react-router-dom';

const Footer = () => (
  <footer className="mt-16 border-t border-ink/10 bg-snow pt-12 pb-8">
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-10 items-center text-center md:text-left">
        <div className="space-y-3">
          <Link to="/" className="inline-flex items-center gap-2 group">
            <span className="w-9 h-9 rounded-lg bg-indigo text-indigo-foreground flex items-center justify-center group-hover:rotate-6 transition-transform">
              <Film className="w-5 h-5" />
            </span>
            <span className="font-display text-2xl tracking-wide neon-text">WATCH <span className="text-sm font-normal text-muted">by GODEN CREATIVE</span></span>
          </Link>
          <p className="text-sm text-muted max-w-xs mx-auto md:mx-0">
            Streaming anime, donghua & baca komik. Ringan, cepat, mobile-friendly.
          </p>
          <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-muted">
            <Database size={12} /> API godenpg v2
          </span>
        </div>

        <div className="text-center md:text-right space-y-3">
          <Link
            to="/adult"
            className="inline-block px-4 py-2 rounded-md bg-sakura text-sakura-foreground text-xs font-bold hover:opacity-90 transition"
          >
            🔞 Adult Zone (21+)
          </Link>
          <p className="text-[11px] text-muted">Crafted by Masfiq — Informatics UNRAM</p>
        </div>
      </div>
    </div>
  </footer>
);

export default Footer;
