import { Clock, MapPin, Phone, Mail, Users, Trophy, Coffee, Map } from "lucide-react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";


export default function AboutPage() {
  return (
    <div className="min-h-[80vh]">
      {/* Hero */}
      <section className="py-12 md:py-20 text-center bg-primary/5">
        <div className="container max-w-3xl mx-auto space-y-6">
          <h1 className="text-4xl md:text-5xl font-bold tracking-tight">
            About <span className="text-primary">Pool House & Cafe</span>
          </h1>
          <p className="text-lg text-muted-foreground max-w-xl mx-auto">
            Where the game meets great coffee. Your neighbourhood spot for pool, community, and good times.
          </p>
        </div>
      </section>

      {/* Story */}
      <section className="py-16">
        <div className="container max-w-3xl mx-auto space-y-8">
          <div className="space-y-4">
            <h2 className="text-2xl font-bold">Our Story</h2>
            <p className="text-muted-foreground leading-relaxed">
              Pool House & Cafe was born from a simple idea: a place where you can enjoy a great game of pool, sip quality coffee, and feel right at home. We believe billiards is more than a game — it's a way to connect, compete, and unwind.
            </p>
            <p className="text-muted-foreground leading-relaxed">
              With 9 professional-grade tables, a cozy cafe, and a community of passionate players, we've built a space where beginners and pros alike can come together. Whether you're here for a casual game, a competitive tournament, or just a cup of coffee — you're welcome.
            </p>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {[
              { icon: Trophy, label: "Pool Tables", value: "9" },
              { icon: Users, label: "Members", value: "100+" },
              { icon: Coffee, label: "Coffees Served", value: "10K+" },
              { icon: Trophy, label: "Tournaments", value: "50+" },
            ].map((stat, i) => (
              <Card key={i}>
                <CardContent className="pt-6 pb-6 text-center">
                  <stat.icon className="w-6 h-6 text-primary mx-auto mb-2" />
                  <p className="text-2xl font-bold">{stat.value}</p>
                  <p className="text-xs text-muted-foreground">{stat.label}</p>
                </CardContent>
              </Card>
            ))}
          </div>

          {/* What we offer */}
          <div className="space-y-4">
            <h2 className="text-2xl font-bold">What We Offer</h2>
            <div className="grid sm:grid-cols-2 gap-4">
              {[
                { title: "Professional Tables", desc: "9 regulation-size pool tables with premium cloth and equipment" },
                { title: "Cafe & Refreshments", desc: "Fresh coffee, cold drinks, snacks and light meals to fuel your game" },
                { title: "Tournaments & Events", desc: "Weekly tournaments, live music nights, and special member events" },
                { title: "Membership Perks", desc: "Discounted rates, priority booking, exclusive events, and a Pool House shirt" },
              ].map((item, i) => (
                <Card key={i}>
                  <CardContent className="pt-5 pb-5">
                    <h3 className="font-bold mb-1">{item.title}</h3>
                    <p className="text-sm text-muted-foreground">{item.desc}</p>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>

          {/* Contact / Info */}
          <div className="space-y-4">
            <h2 className="text-2xl font-bold">Visit Us</h2>
            <Card>
              <CardContent className="pt-6 pb-6 space-y-3">
                <div className="flex items-center gap-3">
                  <Clock className="w-5 h-5 text-primary flex-shrink-0" />
                  <div>
                    <p className="font-medium">Opening Hours</p>
                    <p className="text-sm text-muted-foreground">Daily: 10:00 AM – 11:00 PM</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <MapPin className="w-5 h-5 text-primary flex-shrink-0" />
                  <div>
                    <p className="font-medium">Location</p>
                    <p className="text-sm text-muted-foreground">Pool House & Cafe (contact us for directions)</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <Phone className="w-5 h-5 text-primary flex-shrink-0" />
                  <div>
                    <p className="font-medium">Phone</p>
                    <p className="text-sm text-muted-foreground">Contact us for inquiries</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <Mail className="w-5 h-5 text-primary flex-shrink-0" />
                  <div>
                    <p className="font-medium">Email</p>
                    <p className="text-sm text-muted-foreground">hello@poolhouseandcafe.com</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Location Map */}
          <div className="space-y-4">
            <h2 className="text-2xl font-bold flex items-center gap-2"><Map className="w-6 h-6 text-primary" /> Find Us</h2>
            <Card className="overflow-hidden">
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
              <CardContent className="py-3 text-center text-sm text-muted-foreground">
                📍 Pool House & Cafe — Contact us for exact directions
              </CardContent>
            </Card>
          </div>

          <div className="text-center pt-4">
            <Button asChild size="lg">
              <Link to="/">Book a Table Now →</Link>
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
}
