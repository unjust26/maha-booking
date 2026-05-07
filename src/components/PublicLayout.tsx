import { Outlet, useLocation } from "react-router-dom";
import { Header } from "./Header";
import { NewsletterSignup } from "./NewsletterSignup";
import { MapPin, Clock, Phone, Instagram, Facebook, Mail } from "lucide-react";

export function PublicLayout() {
  const location = useLocation();
  const isAuthPage = location.pathname === "/login" || location.pathname === "/signup";

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-1 flex flex-col">
        <Outlet />
      </main>
      {!isAuthPage && (
        <>
          <NewsletterSignup />
          <footer className="border-t border-border/30 bg-background/80">
            <div className="container max-w-5xl mx-auto py-12 px-4">
              <div className="grid sm:grid-cols-3 gap-8 text-sm">
                {/* Brand */}
                <div className="space-y-4">
                  <div className="flex items-center gap-2.5">
                    <div className="size-9 rounded-xl bg-primary/20 border border-primary/30 flex items-center justify-center">
                      <span className="text-base">🎱</span>
                    </div>
                    <span className="font-bold text-lg text-gradient-gold">Pool House & Cafe</span>
                  </div>
                  <p className="text-muted-foreground leading-relaxed">
                    Your neighbourhood spot for pool, craft coffee, and unforgettable game nights.
                  </p>
                  <div className="flex gap-3">
                    <a href="#" className="w-9 h-9 rounded-lg bg-white/5 border border-border/30 flex items-center justify-center hover:bg-primary/20 hover:border-primary/30 transition-all">
                      <Instagram className="w-4 h-4" />
                    </a>
                    <a href="#" className="w-9 h-9 rounded-lg bg-white/5 border border-border/30 flex items-center justify-center hover:bg-primary/20 hover:border-primary/30 transition-all">
                      <Facebook className="w-4 h-4" />
                    </a>
                    <a href="mailto:hello@poolhouseandcafe.com" className="w-9 h-9 rounded-lg bg-white/5 border border-border/30 flex items-center justify-center hover:bg-primary/20 hover:border-primary/30 transition-all">
                      <Mail className="w-4 h-4" />
                    </a>
                  </div>
                </div>

                {/* Quick Links */}
                <div className="space-y-4">
                  <p className="font-semibold text-foreground">Quick Links</p>
                  <div className="space-y-2">
                    {[
                      { href: "/menu", label: "Menu" },
                      { href: "/events", label: "Events" },
                      { href: "/tournaments", label: "Tournaments" },
                      { href: "/membership", label: "Membership" },
                      { href: "/gallery", label: "Gallery" },
                      { href: "/about", label: "About Us" },
                    ].map((link) => (
                      <a key={link.href} href={link.href} className="block text-muted-foreground hover:text-primary transition-colors">
                        {link.label}
                      </a>
                    ))}
                  </div>
                </div>

                {/* Contact */}
                <div className="space-y-4">
                  <p className="font-semibold text-foreground">Contact</p>
                  <div className="space-y-3 text-muted-foreground">
                    <p className="flex items-center gap-2">
                      <Clock className="w-4 h-4 text-primary flex-shrink-0" />
                      Daily: 10 AM – 11 PM
                    </p>
                    <p className="flex items-center gap-2">
                      <MapPin className="w-4 h-4 text-primary flex-shrink-0" />
                      Pool House & Cafe
                    </p>
                    <p className="flex items-center gap-2">
                      <Phone className="w-4 h-4 text-primary flex-shrink-0" />
                      Contact us for inquiries
                    </p>
                  </div>
                </div>
              </div>

              <div className="border-t border-border/20 mt-8 pt-6 flex flex-col sm:flex-row justify-between items-center gap-4 text-xs text-muted-foreground/50">
                <p>© 2026 Pool House & Cafe. All rights reserved.</p>
                <p>Crafted with 🎱 and ☕</p>
              </div>
            </div>
          </footer>
        </>
      )}
    </div>
  );
}
