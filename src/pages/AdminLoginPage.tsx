import { useConvexAuth, useQuery } from "convex/react";
import { Shield, Loader2, AlertTriangle, ArrowLeft } from "lucide-react";
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { api } from "../../convex/_generated/api";

export default function AdminLoginPage() {
  const { isAuthenticated, isLoading: authLoading } = useConvexAuth();
  const navigate = useNavigate();
  const isAdmin = useQuery(api.auth.isAdmin, isAuthenticated ? {} : "skip");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  useEffect(() => {
    if (isAdmin === true) navigate("/admin", { replace: true });
  }, [isAdmin, navigate]);

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  // Logged in but not admin
  if (isAuthenticated && isAdmin === false) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4 hero-pattern">
        <div className="glass-card rounded-2xl max-w-md w-full text-center p-8 space-y-4 animate-fade-up">
          <div className="w-16 h-16 rounded-2xl bg-red-500/20 flex items-center justify-center mx-auto">
            <AlertTriangle className="w-8 h-8 text-red-400" />
          </div>
          <h2 className="text-2xl font-bold">Access Denied</h2>
          <p className="text-muted-foreground">This area is restricted to administrators.</p>
          <Button asChild variant="outline" className="border-primary/30 hover:bg-primary/10 rounded-xl">
            <Link to="/dashboard"><ArrowLeft className="w-4 h-4 mr-2" /> Back to Dashboard</Link>
          </Button>
        </div>
      </div>
    );
  }

  // Checking admin status
  if (isAuthenticated && isAdmin === undefined) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="flex items-center gap-3 text-muted-foreground">
          <Loader2 className="w-5 h-5 animate-spin" />
          <span>Checking access...</span>
        </div>
      </div>
    );
  }

  // Not logged in — show login form
  return (
    <div className="min-h-screen flex items-center justify-center p-4 hero-pattern relative overflow-hidden">
      <div className="absolute top-1/3 left-1/4 w-60 h-60 bg-primary/15 rounded-full blur-[100px] animate-glow-pulse" />
      <div className="absolute bottom-1/4 right-1/3 w-40 h-40 bg-amber-500/10 rounded-full blur-[80px] animate-glow-pulse" style={{ animationDelay: "2s" }} />

      <div className="glass-card rounded-2xl max-w-md w-full p-8 space-y-6 animate-fade-up relative z-10">
        <div className="text-center space-y-4">
          <div className="w-16 h-16 rounded-2xl bg-primary/20 border border-primary/30 flex items-center justify-center mx-auto glow-green">
            <Shield className="w-8 h-8 text-primary" />
          </div>
          <h1 className="text-2xl font-bold">Admin <span className="text-gradient">Login</span></h1>
          <p className="text-sm text-muted-foreground">Restricted access. Sign in with your admin credentials.</p>
        </div>

        <form
          className="space-y-4"
          onSubmit={(e) => {
            e.preventDefault();
            navigate(`/login?redirect=/admin`);
          }}
        >
          <div className="space-y-2">
            <label className="text-sm font-medium">Email</label>
            <input
              type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="admin@poolhouse.com"
              className="flex h-11 w-full rounded-xl border border-border/50 bg-background/50 px-3 py-2 text-sm hover:border-primary/50 transition-colors focus:border-primary focus:ring-1 focus:ring-primary/50"
            />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium">Password</label>
            <input
              type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••••"
              className="flex h-11 w-full rounded-xl border border-border/50 bg-background/50 px-3 py-2 text-sm hover:border-primary/50 transition-colors focus:border-primary focus:ring-1 focus:ring-primary/50"
            />
          </div>
          <Button type="submit" className="w-full h-12 bg-primary hover:bg-primary/90 glow-green rounded-xl text-base font-semibold">
            <Shield className="w-4 h-4 mr-2" /> Sign In
          </Button>
        </form>

        <p className="text-center text-xs text-muted-foreground/50">
          <Link to="/" className="text-primary/60 hover:text-primary transition-colors">← Back to website</Link>
        </p>
      </div>
    </div>
  );
}
