import { useConvexAuth, useMutation, useQuery } from "convex/react";
import { CheckCircle2, Clock, Crown, Info, Ruler, Shirt } from "lucide-react";
import { useState } from "react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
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

  // Shirt customization state
  const [shirtName, setShirtName] = useState("");
  const [shirtSize, setShirtSize] = useState<string>("M");
  const [showShirtForm, setShowShirtForm] = useState<"purchase" | "renew" | null>(null);

  const handlePurchase = async (plan: "with_shirt" | "without_shirt") => {
    if (plan === "with_shirt") {
      setShowShirtForm("purchase");
      return;
    }
    setLoading(true); setError("");
    try { await purchase({ plan }); }
    catch (e: any) { setError(e.message); }
    finally { setLoading(false); }
  };

  const handleConfirmPurchase = async () => {
    if (!shirtName.trim()) { setError("Please enter a name for your shirt"); return; }
    setLoading(true); setError("");
    try {
      await purchase({ plan: "with_shirt", shirtName: shirtName.trim(), shirtSize });
      setShowShirtForm(null);
    } catch (e: any) { setError(e.message); }
    finally { setLoading(false); }
  };

  const handleRenew = async (plan: "with_shirt" | "without_shirt") => {
    if (!membership) return;
    if (plan === "with_shirt") {
      setShowShirtForm("renew");
      return;
    }
    setLoading(true); setError("");
    try { await renew({ membershipId: membership._id, plan }); }
    catch (e: any) { setError(e.message); }
    finally { setLoading(false); }
  };

  const handleConfirmRenew = async () => {
    if (!membership) return;
    if (!shirtName.trim()) { setError("Please enter a name for your shirt"); return; }
    setLoading(true); setError("");
    try {
      await renew({ membershipId: membership._id, plan: "with_shirt", shirtName: shirtName.trim(), shirtSize });
      setShowShirtForm(null);
    } catch (e: any) { setError(e.message); }
    finally { setLoading(false); }
  };

  if (!isAuthenticated) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center p-4">
        <Card className="max-w-md w-full text-center">
          <CardContent className="pt-8 pb-8 space-y-4">
            <Crown className="w-12 h-12 text-primary mx-auto" />
            <h2 className="text-2xl font-bold">Join the Club</h2>
            <p className="text-muted-foreground">Sign in or create an account to become a member.</p>
            <Button asChild className="w-full"><Link to="/signup">Create Account</Link></Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Active membership view
  if (membership?.status === "active") {
    return (
      <div className="container max-w-2xl mx-auto py-12 px-4 space-y-6">
        <Card className="border-primary/30">
          <CardHeader>
            <CardTitle className="flex items-center gap-2"><Crown className="w-5 h-5 text-primary" /> Your Membership</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center gap-3 bg-primary/10 p-4 rounded-lg">
              <CheckCircle2 className="w-6 h-6 text-green-600" />
              <div>
                <p className="font-bold text-lg">Active Member</p>
                <p className="text-sm text-muted-foreground">ID: {membership.memberId}</p>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="bg-muted/50 p-3 rounded-lg">
                <p className="text-xs text-muted-foreground">Plan</p>
                <p className="font-medium">{membership.plan === "with_shirt" ? "Premium + Shirt ($50)" : "Standard ($40)"}</p>
              </div>
              <div className="bg-muted/50 p-3 rounded-lg">
                <p className="text-xs text-muted-foreground">Expires</p>
                <p className="font-medium">{membership.expiryDate}</p>
              </div>
            </div>
            {membership.shirtName && (
              <div className="bg-muted/50 p-3 rounded-lg">
                <p className="text-xs text-muted-foreground">Shirt Details</p>
                <p className="font-medium flex items-center gap-2">
                  <Shirt className="w-4 h-4" /> {membership.shirtName} — Size {membership.shirtSize}
                </p>
              </div>
            )}
            <div className="bg-primary/5 border border-primary/20 p-4 rounded-lg text-center">
              <Clock className="w-5 h-5 text-primary mx-auto mb-1" />
              <p className="text-2xl font-bold">{membership.daysLeft} days</p>
              <p className="text-sm text-muted-foreground">{membership.hoursLeft} hours remaining</p>
            </div>
            <p className="text-sm text-muted-foreground text-center">You pay <strong>$6/hr</strong> instead of $8/hr for pool tables 🎱</p>

            {/* Shirt form for renewal */}
            {showShirtForm === "renew" && <ShirtCustomizationForm
              shirtName={shirtName} setShirtName={setShirtName}
              shirtSize={shirtSize} setShirtSize={setShirtSize}
              showSizeChart={showSizeChart} setShowSizeChart={setShowSizeChart}
              onConfirm={handleConfirmRenew} onCancel={() => setShowShirtForm(null)}
              loading={loading} label="Confirm Renewal + Shirt"
            />}

            {membership.daysLeft < 30 && showShirtForm !== "renew" && (
              <div className="space-y-2 pt-2">
                <p className="text-sm font-medium text-center">Renew your membership:</p>
                <div className="flex gap-2">
                  <Button onClick={() => handleRenew("with_shirt")} disabled={loading} className="flex-1">Renew + Shirt ($50)</Button>
                  <Button onClick={() => handleRenew("without_shirt")} disabled={loading} variant="outline" className="flex-1">Renew ($40)</Button>
                </div>
              </div>
            )}
            {error && <p className="text-sm text-destructive text-center">{error}</p>}
          </CardContent>
        </Card>
      </div>
    );
  }

  // Purchase membership — with shirt form overlay
  return (
    <div className="container max-w-3xl mx-auto py-12 px-4 space-y-6">
      <div className="text-center space-y-2">
        <h1 className="text-3xl font-bold">Become a Member</h1>
        <p className="text-muted-foreground">Save on every game. Choose your plan below.</p>
      </div>
      {error && <div className="bg-destructive/10 text-destructive text-sm p-3 rounded-lg text-center">{error}</div>}

      {/* Shirt customization form */}
      {showShirtForm === "purchase" && (
        <ShirtCustomizationForm
          shirtName={shirtName} setShirtName={setShirtName}
          shirtSize={shirtSize} setShirtSize={setShirtSize}
          showSizeChart={showSizeChart} setShowSizeChart={setShowSizeChart}
          onConfirm={handleConfirmPurchase} onCancel={() => setShowShirtForm(null)}
          loading={loading} label="Confirm Purchase ($50)"
        />
      )}

      <div className="grid sm:grid-cols-2 gap-6">
        <Card className="relative">
          <CardHeader><CardTitle className="text-center">Standard</CardTitle></CardHeader>
          <CardContent className="text-center space-y-4">
            <p className="text-4xl font-bold">$40<span className="text-sm font-normal text-muted-foreground">/year</span></p>
            <ul className="text-sm space-y-2 text-left">
              <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-green-600" /> $6/hr member rate</li>
              <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-green-600" /> Unique Member ID (PH-XXXX)</li>
              <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-green-600" /> 1 year membership</li>
              <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-green-600" /> Priority booking</li>
            </ul>
            <Button onClick={() => handlePurchase("without_shirt")} disabled={loading} className="w-full">Get Standard</Button>
          </CardContent>
        </Card>
        <Card className="relative border-primary/50 bg-primary/5">
          <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-primary text-primary-foreground px-3 py-0.5 rounded-full text-xs font-medium">Popular</div>
          <CardHeader><CardTitle className="text-center flex items-center justify-center gap-2"><Shirt className="w-5 h-5" /> Premium</CardTitle></CardHeader>
          <CardContent className="text-center space-y-4">
            <p className="text-4xl font-bold">$50<span className="text-sm font-normal text-muted-foreground">/year</span></p>
            <ul className="text-sm space-y-2 text-left">
              <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-green-600" /> $6/hr member rate</li>
              <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-green-600" /> Unique Member ID (PH-XXXX)</li>
              <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-green-600" /> 1 year membership</li>
              <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-green-600" /> Priority booking</li>
              <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-green-600" /> Custom Pool House shirt 👕</li>
              <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-green-600" /> Your name printed on shirt</li>
            </ul>
            <Button onClick={() => handlePurchase("with_shirt")} disabled={loading} className="w-full">Get Premium</Button>
          </CardContent>
        </Card>
      </div>

      {/* Size chart always visible at bottom */}
      <SizeChartSection />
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
    <Card className="border-primary/50 bg-primary/5">
      <CardContent className="pt-6 pb-6 space-y-5">
        <div className="flex items-center gap-2">
          <Shirt className="w-5 h-5 text-primary" />
          <h3 className="font-bold text-lg">Customize Your Shirt</h3>
        </div>

        {/* Name on shirt */}
        <div className="space-y-2">
          <label className="text-sm font-medium">Name on shirt *</label>
          <input
            type="text"
            value={shirtName}
            onChange={(e) => setShirtName(e.target.value)}
            placeholder="e.g. Alex"
            maxLength={20}
            className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
          />
          <p className="text-xs text-muted-foreground">Max 20 characters. This will be printed on the back of your shirt.</p>
        </div>

        {/* Size selector */}
        <div className="space-y-2">
          <label className="text-sm font-medium">Shirt size *</label>
          <div className="flex flex-wrap gap-2">
            {SIZES.map((size) => (
              <button
                key={size}
                onClick={() => setShirtSize(size)}
                className={`px-4 py-2 rounded-lg text-sm font-medium border transition-all ${
                  shirtSize === size
                    ? "bg-primary text-primary-foreground border-primary"
                    : "bg-background border-border hover:border-primary/50"
                }`}
              >
                {size}
              </button>
            ))}
          </div>
        </div>

        {/* Toggle size chart */}
        <button
          onClick={() => setShowSizeChart(!showSizeChart)}
          className="flex items-center gap-1.5 text-sm text-primary hover:underline"
        >
          <Ruler className="w-4 h-4" />
          {showSizeChart ? "Hide" : "View"} Size Chart
        </button>

        {showSizeChart && <SizeChartTable />}

        {/* Actions */}
        <div className="flex gap-2 pt-2">
          <Button onClick={onConfirm} disabled={loading || !shirtName.trim()} className="flex-1">{label}</Button>
          <Button onClick={onCancel} variant="outline">Cancel</Button>
        </div>
      </CardContent>
    </Card>
  );
}

function SizeChartTable() {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b">
            <th className="text-left py-2 px-2 font-medium">Size</th>
            <th className="text-left py-2 px-2 font-medium">Chest</th>
            <th className="text-left py-2 px-2 font-medium">Length</th>
            <th className="text-left py-2 px-2 font-medium">Shoulder</th>
          </tr>
        </thead>
        <tbody>
          {SIZE_CHART.map((row) => (
            <tr key={row.size} className="border-b border-border/50">
              <td className="py-2 px-2 font-medium">{row.size}</td>
              <td className="py-2 px-2 text-muted-foreground">{row.chest}</td>
              <td className="py-2 px-2 text-muted-foreground">{row.length}</td>
              <td className="py-2 px-2 text-muted-foreground">{row.shoulder}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <div className="flex items-start gap-1.5 mt-2 text-xs text-muted-foreground">
        <Info className="w-3.5 h-3.5 mt-0.5 flex-shrink-0" />
        <span>Measurements are approximate in inches. For the best fit, measure a shirt that fits you well and compare against the chart.</span>
      </div>
    </div>
  );
}

function SizeChartSection() {
  return (
    <Card>
      <CardContent className="pt-6 pb-6">
        <h3 className="font-bold text-lg mb-4 flex items-center gap-2"><Ruler className="w-5 h-5 text-primary" /> Pool House Shirt — Size Guide</h3>
        <SizeChartTable />
      </CardContent>
    </Card>
  );
}
