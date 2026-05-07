import { useConvexAuth } from "convex/react";
import { ArrowRight, ChevronDown, Menu, User, X } from "lucide-react";
import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { APP_NAME } from "@/lib/constants";
import { NotificationBell } from "./NotificationBell";
import { Button } from "./ui/button";

const mainLinks = [
  { href: "/", label: "Book" },
  { href: "/menu", label: "Menu" },
  { href: "/events", label: "Events" },
];

const moreLinks = [
  { href: "/tournaments", label: "Tournaments" },
  { href: "/gallery", label: "Gallery" },
  { href: "/promotions", label: "Promotions" },
  { href: "/testimonials", label: "Reviews" },
  { href: "/membership", label: "Membership" },
  { href: "/about", label: "About" },
];

const allLinks = [...mainLinks, ...moreLinks];

export function Header() {
  const { isAuthenticated, isLoading } = useConvexAuth();
  const location = useLocation();
  const isAuthPage = location.pathname === "/login" || location.pathname === "/signup";
  const [mobileOpen, setMobileOpen] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 border-b border-border/30 glass">
      <div className="container">
        <div className="flex h-16 items-center justify-between">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2.5 font-bold text-lg hover:opacity-80 transition-opacity group">
            <div className="size-9 rounded-xl bg-primary/20 border border-primary/30 flex items-center justify-center group-hover:glow-green transition-shadow">
              <span className="text-base">🎱</span>
            </div>
            <span className="hidden sm:inline text-gradient-gold">{APP_NAME}</span>
          </Link>

          {/* Desktop nav */}
          <nav className="hidden lg:flex items-center gap-1">
            {mainLinks.map((link) => (
              <Link
                key={link.href}
                to={link.href}
                className={`px-3.5 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
                  location.pathname === link.href
                    ? "bg-primary/15 text-primary border border-primary/20"
                    : "text-muted-foreground hover:text-foreground hover:bg-white/5"
                }`}
              >
                {link.label}
              </Link>
            ))}

            <div className="relative">
              <button
                onClick={() => setMoreOpen(!moreOpen)}
                className={`flex items-center gap-1 px-3.5 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
                  moreLinks.some((l) => l.href === location.pathname)
                    ? "bg-primary/15 text-primary border border-primary/20"
                    : "text-muted-foreground hover:text-foreground hover:bg-white/5"
                }`}
              >
                More <ChevronDown className={`w-3.5 h-3.5 transition-transform duration-200 ${moreOpen ? "rotate-180" : ""}`} />
              </button>
              {moreOpen && (
                <>
                  <div className="fixed inset-0 z-40" onClick={() => setMoreOpen(false)} />
                  <div className="absolute left-0 top-11 z-50 min-w-[200px] rounded-xl border border-border/30 glass-card py-2 shadow-xl">
                    {moreLinks.map((link) => (
                      <Link
                        key={link.href}
                        to={link.href}
                        onClick={() => setMoreOpen(false)}
                        className={`block px-4 py-2.5 text-sm transition-all duration-200 ${
                          location.pathname === link.href
                            ? "bg-primary/10 text-primary font-medium"
                            : "text-muted-foreground hover:text-foreground hover:bg-white/5"
                        }`}
                      >
                        {link.label}
                      </Link>
                    ))}
                  </div>
                </>
              )}
            </div>
          </nav>

          <div className="flex items-center gap-3">
            {isAuthenticated && <NotificationBell />}

            {isLoading ? null : isAuthenticated ? (
              <div className="flex items-center gap-2">
                <Link
                  to="/profile"
                  className={`p-2 rounded-lg transition-all ${
                    location.pathname === "/profile"
                      ? "bg-primary/15 text-primary"
                      : "text-muted-foreground hover:text-foreground hover:bg-white/5"
                  }`}
                  title="My Profile"
                >
                  <User className="w-4 h-4" />
                </Link>
                <Button size="sm" asChild className="bg-primary hover:bg-primary/90 rounded-lg h-9">
                  <Link to="/dashboard">My Bookings <ArrowRight className="size-4" /></Link>
                </Button>
              </div>
            ) : (
              !isAuthPage && (
                <>
                  <Button variant="ghost" size="sm" asChild className="hidden sm:inline-flex text-muted-foreground hover:text-foreground"><Link to="/login">Sign In</Link></Button>
                  <Button size="sm" asChild className="bg-primary hover:bg-primary/90 rounded-lg h-9"><Link to="/signup">Sign Up</Link></Button>
                </>
              )
            )}

            <button
              onClick={() => setMobileOpen(!mobileOpen)}
              className="lg:hidden p-2 rounded-lg hover:bg-white/5 transition-colors"
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile nav */}
        {mobileOpen && (
          <nav className="lg:hidden pb-4 space-y-1 animate-fade-in">
            {allLinks.map((link) => (
              <Link
                key={link.href}
                to={link.href}
                onClick={() => setMobileOpen(false)}
                className={`block px-3 py-2.5 rounded-lg text-sm font-medium transition-all ${
                  location.pathname === link.href
                    ? "bg-primary/15 text-primary"
                    : "text-muted-foreground hover:text-foreground hover:bg-white/5"
                }`}
              >
                {link.label}
              </Link>
            ))}
          </nav>
        )}
      </div>
    </header>
  );
}
