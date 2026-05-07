import { useConvexAuth, useMutation, useQuery } from "convex/react";
import { CheckCircle2, Clock, Crown, Info, Ruler, Shirt, Sparkles } from "lucide-react";
import { useState } from "react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { api } from "../../convex/_generated/api";

const SIZES = ["XS", "S", "M", "L", "XL", "2XL", "3XL"] as const;

const SIZE_CHART = [
  { size: "XS", chest: "32–34″", length: "26″", shoulder: "15.5″" },
  { size: "S",  chest: "35–37″", length: "27″", shoulder: "16.5″" },
  { size: "M",  chest: "38–40″", length: "28″", shoulder: "17.5″" },
  { size: "L",  chest: "41–43″", length: "29″", shoulder: "18.5″" },
  { size: "XL", chest: "44–46″", length: "30″", shoulder: "19.5″" },
  { size: "2XL",chest: "47–49″", length: "31″", shoulder: "20.5″" },
  { size: "3XL",chest: "50–53″", length: "32″", shoulder: "21.5″" },
];

export default function MembershipPage() {
  const { isAuthenticated } = useConvexAuth();
  const membership = useQuery(api.memberships.myMembership, isAuthenticated ? {} : "skip");
  const purchase = useMutation(api.memberships.purchase);
  const renew = useMutation(api.memberships.renew);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [showSizeChart, setShowSizeChart] = useState(false);
  const [shirtName, setShirtName] = useState("");
  const [shirtSize, setShirtSize] = useState<string>("M");
  const [showShirtForm, setShowShirtForm] = useState<"purchase" | "renew" | null>(null);

  const handlePurchase = async (plan: "with_shirt" | "without_shirt") => {
    if (plan === "with_shirt") { setShowShirtForm("purchase"); return; }
    setLoading(true); setError("");
    try { await purchase({ plan }); }
    catch (e: any) { setError(e.message); }
    finally { setLoading(false); }
  };

  const handleConfirmPurchase = async () => {
    if (!shirtName.trim()) { setError("Please enter a name for your shirt"); return; }
    setLoading(true); setError("");
    try { await purchase({ plan: "with_shirt", shirtName: shirtName.trim(), shirtSize }); setShowShirtForm(null); }
    catch (e: any) { setError(e.message); }
    finally { setLoading(false); }
  };

  const handleRenew = async (plan: "with_shirt" | "without_shirt") => {
    if (!membership) return;
    if (plan === "with_shirt") { setShowShirtForm("renew"); return; }
    setLoading(true); setError("");
    try { await renew({ membershipId: membership._id, plan }); }
    catch (e: any) { setError(e.message); }
    finally { setLoading(false); }
  };

  const handleConfirmRenew = async () => {
    if (!membership) return;
    if (!shirtName.trim()) { setError("Please enter a name for your shirt"); return; }
    setLoading(true); setError("");
    try { await renew({ membershipId: membership._id, plan: "with_shirt", shirtName: shirtName.trim(), shirtSize }); setShowShirtForm(null); }
    catch (e: any) { setError(e.message); }
    finally { setLoading(false); }
  };

  if (!isAuthenticated) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center p-4">
        <div className="glass-card rounded-2xl max-w-md w-full text-center p-8 space-y-4 animate-fade-up">
          <div className="w-16 h-16 rounded-2xl bg-primary/20 flex items-center justify-center mx-auto glow-green">
            <Crown className="w-8 h-8 text-primary" />
          </div>
          <h2 className="text-2xl font-bold">Join the <span className="text-gradient">Club</span></h2>
          <p className="text-muted-foreground">Sign in or create an account to become a member.</p>
          <Button asChild className="w-full h-12 bg-primary hover:bg-primary/90 glow-green rounded-xl">
            <Link to="/signup">Create Account</Link>
          </Button>
        </div>
      </div>
    );
  }

  // Active membership
  if (membership?.status === "active") {
    return (
      <div className="container max-w-2xl mx-auto py-12 px-4 space-y-6">
        <div className="glass-card rounded-2xl p-8 space-y-6 glow-border animate-fade-up">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-primary/20 flex items-center justify-center">
              <Crown className="w-5 h-5 text-primary" />
            </div>
            <h2 className="text-xl font-bold">Your Membership</h2>
          </div>

          <div className="flex items-center gap-3 bg-green-500/10 border border-green-500/20 p-4 rounded-xl">
            <CheckCircle2 className="w-6 h-6 text-green-400" />
            <div>
              <p className="font-bold text-lg">Active Member</p>
              <p className="text-sm text-muted-foreground">ID: <span className="text-gradient-gold font-mono">{membership.memberId}</span></p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="glass rounded-xl p-4">
              <p className="text-xs text-muted-foreground">Plan</p>
              <p className="font-medium mt-1">{membership.plan === "with_shirt" ? "Premium + Shirt ($50)" : "Standard ($40)"}</p>
            </div>
            <div className="glass rounded-xl p-4">
              <p className="text-xs text-muted-foreground">Expires</p>
              <p className="font-medium mt-1">{membership.expiryDate}</p>
            </div>
          </div>

          {membership.shirtName && (
            <div className="glass rounded-xl p-4">
              <p className="text-xs text-muted-foreground">Shirt Details</p>
              <p className="font-medium mt-1 flex items-center gap-2">
                <Shirt className="w-4 h-4 text-primary" /> {membership.shirtName} — Size {membership.shirtSize}
              </p>
            </div>
          )}

          <div className="bg-primary/5 border border-primary/20 p-6 rounded-xl text-center">
            <Clock className="w-6 h-6 text-primary mx-auto mb-2" />
            <p className="text-3xl font-bold text-gradient-gold">{membership.daysLeft} days</p>
            <p className="text-sm text-muted-foreground mt-1">{membership.hoursLeft} hours remaining</p>
          </div>

          <p className="text-sm text-muted-foreground text-center">You pay <strong className="text-primary">$6/hr</strong> instead of $8/hr for pool tables 🎱</p>

          {showShirtForm === "renew" && <ShirtCustomizationForm
            shirtName={shirtName} setShirtName={setShirtName}
            shirtSize={shirtSize} setShirtSize={setShirtSize}
            showSizeChart={showSizeChart} setShowSizeChart={setShowSizeChart}
            onConfirm={handleConfirmRenew} onCancel={() => setShowShirtForm(null)}
            loading={loading} label="Confirm Renewal + Shirt"
          />}

          {membership.daysLeft < 30 && showShirtForm !== "renew" && (
            <div className="space-y-3 pt-2">
              <p className="text-sm font-medium text-center">Renew your membership:</p>
              <div className="flex gap-3">
                <Button onClick={() => handleRenew("with_shirt")} disabled={loading} className="flex-1 bg-primary hover:bg-primary/90 rounded-xl h-11">
                  Renew + Shirt ($50)
                </Button>
                <Button onClick={() => handleRenew("without_shirt")} disabled={loading} variant="outline" className="flex-1 border-primary/30 hover:bg-primary/10 rounded-xl h-11">
                  Renew ($40)
                </Button>
              </div>
            </div>
          )}
          {error && <p className="text-sm text-destructive text-center">{error}</p>}
        </div>
      </div>
    );
  }

  // Purchase view
  return (
    <div className="min-h-[80vh]">
      {/* Hero */}
      <section className="relative py-16 md:py-24 text-center overflow-hidden hero-pattern">
        <div className="absolute top-1/3 left-1/4 w-60 h-60 bg-primary/15 rounded-full blur-[100px] animate-glow-pulse" />
        <div className="absolute bottom-1/3 right-1/3 w-40 h-40 bg-amber-500/10 rounded-full blur-[80px] animate-glow-pulse" style={{ animationDelay: "2s" }} />
        <div className="container max-w-3xl mx-auto space-y-5 relative z-10">
          <div className="animate-fade-up inline-flex items-center gap-2 bg-primary/15 border border-primary/30 text-primary px-5 py-2 rounded-full text-sm font-medium">
            <Crown className="w-4 h-4" /> Membership
          </div>
          <h1 className="animate-fade-up delay-200 text-4xl md:text-6xl font-black tracking-tight">
            Become a <span className="text-gradient">Member</span>
          </h1>
          <p className="animate-fade-up delay-300 text-lg text-muted-foreground max-w-xl mx-auto">
            Save on every game. Get exclusive perks. Join the Pool House family.
          </p>
        </div>
      </section>

      <section className="py-16">
        <div className="container max-w-3xl mx-auto space-y-8">
          {error && <div className="bg-destructive/10 text-destructive text-sm p-4 rounded-xl text-center border border-destructive/20">{error}</div>}

          {showShirtForm === "purchase" && (
            <ShirtCustomizationForm
              shirtName={shirtName} setShirtName={setShirtName}
              shirtSize={shirtSize} setShirtSize={setShirtSize}
              showSizeChart={showSizeChart} setShowSizeChart={setShowSizeChart}
              onConfirm={handleConfirmPurchase} onCancel={() => setShowShirtForm(null)}
              loading={loading} label="Confirm Purchase ($50)"
            />
          )}

          {/* Plans */}
          <div className="grid sm:grid-cols-2 gap-6">
            {/* Standard */}
            <div className="glass-card rounded-2xl p-7 card-hover animate-fade-up">
              <div className="text-center space-y-4">
                <h3 className="text-lg font-bold">Standard</h3>
                <p className="text-5xl font-black">$40<span className="text-sm font-normal text-muted-foreground">/year</span></p>
              </div>
              <ul className="text-sm space-y-3 mt-6">
                {["$6/hr member rate", "Unique Member ID (PH-XXXX)", "1 year membership", "Priority booking"].map((item) => (
                  <li key={item} className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-green-400 flex-shrink-0" /> {item}
                  </li>
                ))}
              </ul>
              <Button onClick={() => handlePurchase("without_shirt")} disabled={loading} className="w-full mt-6 h-12 rounded-xl border-primary/30 bg-transparent hover:bg-primary/10 border" variant="outline">
                Get Standard
              </Button>
            </div>

            {/* Premium */}
            <div className="glass-card rounded-2xl p-7 card-hover border-primary/30 glow-border relative animate-fade-up delay-200">
              <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-primary text-primary-foreground px-4 py-1 rounded-full text-xs font-bold flex items-center gap-1">
                <Sparkles className="w-3 h-3" /> Popular
              </div>
              <div className="text-center space-y-4">
                <h3 className="text-lg font-bold flex items-center justify-center gap-2"><Shirt className="w-5 h-5 text-primary" /> Premium</h3>
                <p className="text-5xl font-black text-gradient-gold">$50<span className="text-sm font-normal text-muted-foreground">/year</span></p>
              </div>
              <ul className="text-sm space-y-3 mt-6">
                {["$6/hr member rate", "Unique Member ID (PH-XXXX)", "1 year membership", "Priority booking", "Custom Pool House shirt 👕", "Your name printed on shirt"].map((item) => (
                  <li key={item} className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-green-400 flex-shrink-0" /> {item}
                  </li>
                ))}
              </ul>
              <Button onClick={() => handlePurchase("with_shirt")} disabled={loading} className="w-full mt-6 h-12 rounded-xl bg-primary hover:bg-primary/90 glow-green">
                Get Premium
              </Button>
            </div>
          </div>

          {/* Size chart */}
          <div className="glass-card rounded-2xl p-7">
            <h3 className="font-bold text-lg mb-5 flex items-center gap-2">
              <Ruler className="w-5 h-5 text-primary" /> Pool House Shirt — Size Guide
            </h3>
            <SizeChartTable />
          </div>
        </div>
      </section>
    </div>
  );
}

function ShirtCustomizationForm({
  shirtName, setShirtName, shirtSize, setShirtSize,
  showSizeChart, setShowSizeChart,
  onConfirm, onCancel, loading, label
}: {
  shirtName: string; setShirtName: (v: string) => void;
  shirtSize: string; setShirtSize: (v: string) => void;
  showSizeChart: boolean; setShowSizeChart: (v: boolean) => void;
  onConfirm: () => void; onCancel: () => void;
  loading: boolean; label: string;
}) {
  return (
    <div className="glass-card rounded-2xl p-7 border-primary/30 glow-border animate-fade-up space-y-5">
      <div className="flex items-center gap-2">
        <Shirt className="w-5 h-5 text-primary" />
        <h3 className="font-bold text-lg">Customize Your Shirt</h3>
      </div>

      <div className="space-y-2">
        <label className="text-sm font-medium">Name on shirt *</label>
        <input
          type="text" value={shirtName} onChange={(e) => setShirtName(e.target.value)}
          placeholder="e.g. Alex" maxLength={20}
          className="flex h-11 w-full rounded-xl border border-border/50 bg-background/50 px-3 py-2 text-sm hover:border-primary/50 transition-colors focus:border-primary focus:ring-1 focus:ring-primary/50"
        />
        <p className="text-xs text-muted-foreground">Max 20 characters. Printed on the back of your shirt.</p>
      </div>

      <div className="space-y-2">
        <label className="text-sm font-medium">Shirt size *</label>
        <div className="flex flex-wrap gap-2">
          {SIZES.map((size) => (
            <button key={size} onClick={() => setShirtSize(size)}
              className={`px-4 py-2 rounded-xl text-sm font-medium border transition-all ${
                shirtSize === size
                  ? "bg-primary text-primary-foreground border-primary glow-green"
                  : "border-border/50 hover:border-primary/50 bg-background/50"
              }`}
            >{size}</button>
          ))}
        </div>
      </div>

      <button onClick={() => setShowSizeChart(!showSizeChart)} className="flex items-center gap-1.5 text-sm text-primary hover:underline">
        <Ruler className="w-4 h-4" /> {showSizeChart ? "Hide" : "View"} Size Chart
      </button>
      {showSizeChart && <SizeChartTable />}

      <div className="flex gap-3 pt-2">
        <Button onClick={onConfirm} disabled={loading || !shirtName.trim()} className="flex-1 bg-primary hover:bg-primary/90 rounded-xl h-11">{label}</Button>
        <Button onClick={onCancel} variant="outline" className="border-primary/30 hover:bg-primary/10 rounded-xl h-11">Cancel</Button>
      </div>
    </div>
  );
}

function SizeChartTable() {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-border/30">
            <th className="text-left py-2.5 px-3 font-medium text-primary">Size</th>
            <th className="text-left py-2.5 px-3 font-medium">Chest</th>
            <th className="text-left py-2.5 px-3 font-medium">Length</th>
            <th className="text-left py-2.5 px-3 font-medium">Shoulder</th>
          </tr>
        </thead>
        <tbody>
          {SIZE_CHART.map((row) => (
            <tr key={row.size} className="border-b border-border/20 hover:bg-white/3 transition-colors">
              <td className="py-2.5 px-3 font-medium">{row.size}</td>
              <td className="py-2.5 px-3 text-muted-foreground">{row.chest}</td>
              <td className="py-2.5 px-3 text-muted-foreground">{row.length}</td>
              <td className="py-2.5 px-3 text-muted-foreground">{row.shoulder}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <div className="flex items-start gap-1.5 mt-3 text-xs text-muted-foreground">
        <Info className="w-3.5 h-3.5 mt-0.5 flex-shrink-0" />
        <span>Measurements are approximate in inches. Measure a shirt that fits you well for comparison.</span>
      </div>
    </div>
  );
}
