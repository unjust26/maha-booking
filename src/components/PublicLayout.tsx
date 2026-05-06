import { Outlet, useLocation } from "react-router-dom";
import { Header } from "./Header";
import { NewsletterSignup } from "./NewsletterSignup";
import { MapPin, Clock, Phone } from "lucide-react";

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
          <footer className="border-t bg-muted/30">
            <div className="container max-w-5xl mx-auto py-8 px-4">
              <div className="grid sm:grid-cols-3 gap-6 text-sm text-muted-foreground">
                <div className="space-y-2">
                  <p className="font-bold text-foreground flex items-center gap-2">🎱 Pool House & Cafe</p>
                  <p>Your neighbourhood spot for pool, coffee, and good times.</p>
                </div>
                <div className="space-y-2">
                  <p className="font-medium text-foreground">Quick Links</p>
                  <div className="space-y-1">
                    <a href="/menu" className="block hover:text-primary">Menu</a>
                    <a href="/events" className="block hover:text-primary">Events</a>
                    <a href="/tournaments" className="block hover:text-primary">Tournaments</a>
                    <a href="/membership" className="block hover:text-primary">Membership</a>
                  </div>
                </div>
                <div className="space-y-2">
                  <p className="font-medium text-foreground">Contact</p>
                  <p className="flex items-center gap-1.5"><Clock className="w-3.5 h-3.5" /> Daily: 10 AM – 11 PM</p>
                  <p className="flex items-center gap-1.5"><MapPin className="w-3.5 h-3.5" /> Pool House & Cafe</p>
                  <p className="flex items-center gap-1.5"><Phone className="w-3.5 h-3.5" /> Contact us for inquiries</p>
                </div>
              </div>
              <div className="border-t mt-6 pt-4 text-center text-xs text-muted-foreground/60">
                © 2026 Pool House & Cafe. All rights reserved.
              </div>
            </div>
          </footer>
        </>
      )}
    </div>
  );
}
