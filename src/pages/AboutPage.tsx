import { Clock, MapPin, Phone, Mail, Map, Heart } from "lucide-react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";

export default function AboutPage() {
  return (
    <div className="min-h-[80vh]">
      {/* Hero */}
      <section className="relative py-20 md:py-28 text-center overflow-hidden hero-pattern">
        <div className="absolute top-1/3 left-1/3 w-80 h-80 bg-primary/15 rounded-full blur-[100px] animate-glow-pulse" />
        <div className="absolute bottom-1/3 right-1/4 w-60 h-60 bg-amber-500/10 rounded-full blur-[80px] animate-glow-pulse" style={{ animationDelay: "2s" }} />

        <div className="container max-w-3xl mx-auto space-y-6 relative z-10">
          <div className="animate-fade-up inline-flex items-center gap-2 bg-primary/15 border border-primary/30 text-primary px-5 py-2 rounded-full text-sm font-medium">
            <Heart className="w-4 h-4" /> Our Story
          </div>
          <h1 className="animate-fade-up delay-200 text-4xl md:text-6xl font-black tracking-tight">
            About <span className="text-gradient">Pool House & Cafe</span>
          </h1>
          <p className="animate-fade-up delay-300 text-lg text-muted-foreground max-w-xl mx-auto leading-relaxed">
            Where the game meets great coffee. Your neighbourhood spot for pool, community, and good times.
          </p>
        </div>
      </section>

      {/* Story */}
      <section className="py-16">
        <div className="container max-w-3xl mx-auto space-y-16">

          {/* Narrative */}
          <div className="space-y-6 animate-fade-up">
            <div className="section-divider text-primary text-sm font-medium">OUR BEGINNING</div>
            <div className="glass-card rounded-2xl p-8 space-y-4">
              <p className="text-muted-foreground leading-relaxed text-lg">
                Pool House & Cafe was born from a simple idea: a place where you can enjoy a great game of pool, sip quality coffee, and feel right at home.
              </p>
              <p className="text-muted-foreground leading-relaxed">
                We believe billiards is more than a game — it's a way to connect, compete, and unwind. With 9 professional-grade tables, a cozy cafe, and a community of passionate players, we've built a space where beginners and pros alike come together.
              </p>
              <p className="text-muted-foreground leading-relaxed">
                Whether you're here for a casual game, a competitive tournament, or just a cup of coffee — you're welcome.
              </p>
            </div>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {[
              { icon: "🎱", label: "Pool Tables", value: "9" },
              { icon: "👥", label: "Members", value: "100+" },
              { icon: "☕", label: "Coffees Served", value: "10K+" },
              { icon: "🏆", label: "Tournaments", value: "50+" },
            ].map((stat, i) => (
              <div
                key={i}
                className="animate-fade-up glass-card rounded-2xl p-6 text-center card-hover"
                style={{ animationDelay: `${i * 100}ms` }}
              >
                <span className="text-3xl block mb-2">{stat.icon}</span>
                <p className="text-2xl font-bold text-gradient-gold">{stat.value}</p>
                <p className="text-xs text-muted-foreground mt-1">{stat.label}</p>
              </div>
            ))}
          </div>

          {/* What we offer */}
          <div className="space-y-6">
            <div className="section-divider text-primary text-sm font-medium">WHAT WE OFFER</div>
            <div className="grid sm:grid-cols-2 gap-4">
              {[
                { icon: "🎱", title: "Professional Tables", desc: "9 regulation-size pool tables with premium cloth and equipment" },
                { icon: "☕", title: "Cafe & Refreshments", desc: "Fresh coffee, cold drinks, snacks and light meals to fuel your game" },
                { icon: "🏆", title: "Tournaments & Events", desc: "Weekly tournaments, live music nights, and special member events" },
                { icon: "👕", title: "Membership Perks", desc: "Discounted rates, priority booking, exclusive events, and a Pool House shirt" },
              ].map((item, i) => (
                <div key={i} className="glass-card rounded-2xl p-6 card-hover group animate-fade-up" style={{ animationDelay: `${i * 100}ms` }}>
                  <span className="text-3xl block mb-3 group-hover:scale-110 transition-transform">{item.icon}</span>
                  <h3 className="font-bold mb-1">{item.title}</h3>
                  <p className="text-sm text-muted-foreground">{item.desc}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Visit Us */}
          <div className="space-y-6">
            <div className="section-divider text-primary text-sm font-medium">VISIT US</div>
            <div className="glass-card rounded-2xl p-8 space-y-4">
              {[
                { icon: Clock, label: "Opening Hours", value: "Daily: 10:00 AM – 11:00 PM" },
                { icon: MapPin, label: "Location", value: "Pool House & Cafe (contact us for directions)" },
                { icon: Phone, label: "Phone", value: "Contact us for inquiries" },
                { icon: Mail, label: "Email", value: "hello@poolhouseandcafe.com" },
              ].map((info, i) => (
                <div key={i} className="flex items-center gap-4 p-3 rounded-xl hover:bg-white/5 transition-colors">
                  <div className="w-10 h-10 rounded-xl bg-primary/15 border border-primary/20 flex items-center justify-center flex-shrink-0">
                    <info.icon className="w-5 h-5 text-primary" />
                  </div>
                  <div>
                    <p className="font-medium text-sm">{info.label}</p>
                    <p className="text-sm text-muted-foreground">{info.value}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Map */}
          <div className="space-y-6">
            <div className="section-divider text-primary text-sm font-medium">
              <Map className="w-4 h-4 inline" /> FIND US
            </div>
            <div className="glass-card rounded-2xl overflow-hidden">
              <div className="aspect-video bg-muted relative">
                <iframe
                  src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3982.0!2d114.94!3d4.93!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x0%3A0x0!2zNMKwNTUnNDguMCJOIDExNMKwNTYnMjQuMCJF!5e0!3m2!1sen!2sbn!4v1"
                  width="100%"
                  height="100%"
                  style={{ border: 0, position: "absolute", inset: 0 }}
                  allowFullScreen
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  title="Pool House & Cafe Location"
                />
              </div>
              <div className="p-4 text-center text-sm text-muted-foreground">
                📍 Pool House & Cafe — Contact us for exact directions
              </div>
            </div>
          </div>

          {/* CTA */}
          <div className="text-center pt-4">
            <Button asChild size="lg" className="h-14 px-10 text-base bg-primary hover:bg-primary/90 glow-green rounded-xl">
              <Link to="/">Book a Table Now →</Link>
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
}
