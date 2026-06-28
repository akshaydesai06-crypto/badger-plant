import { Button } from "@/components/ui/button";
import { useInternetIdentity } from "@caffeineai/core-infrastructure";
import { Battery, Shield, Zap } from "lucide-react";

export default function LoginPage() {
  const { login, isInitializing, isLoggingIn } = useInternetIdentity();

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        {/* Brand */}
        <div className="text-center mb-10">
          <div className="inline-flex items-center justify-center w-20 h-20 rounded-2xl bg-card border border-border mb-6 shadow-lg">
            <Battery className="w-10 h-10 text-primary" />
          </div>
          <h1 className="font-display text-4xl font-bold text-foreground tracking-tight mb-2">
            BADGER
          </h1>
          <p className="text-muted-foreground font-body">
            Battery Plant Operations
          </p>
        </div>

        {/* Login card */}
        <div className="bg-card border border-border rounded-xl p-8 space-y-6 shadow-lg">
          <div className="text-center">
            <h2 className="text-xl font-semibold text-foreground mb-1">
              Sign in to continue
            </h2>
            <p className="text-sm text-muted-foreground">
              Use your Internet Identity to access the plant management system.
            </p>
          </div>

          <div className="grid grid-cols-3 gap-3 py-2">
            <Feature icon={Shield} label="Secure" />
            <Feature icon={Battery} label="Industrial" />
            <Feature icon={Zap} label="Real-time" />
          </div>

          <Button
            onClick={login}
            disabled={isInitializing || isLoggingIn}
            className="w-full h-12 text-base font-semibold"
            data-ocid="login.submit_button"
          >
            {isInitializing
              ? "Loading…"
              : isLoggingIn
                ? "Signing in…"
                : "Sign in with Internet Identity"}
          </Button>

          <p className="text-xs text-muted-foreground text-center">
            Access is restricted to authorized Badger personnel only.
          </p>
        </div>
      </div>
    </div>
  );
}

function Feature({
  icon: Icon,
  label,
}: { icon: React.ElementType; label: string }) {
  return (
    <div className="flex flex-col items-center gap-1.5 p-3 rounded-lg bg-secondary/50 border border-border">
      <Icon className="w-5 h-5 text-primary" />
      <span className="text-xs text-muted-foreground font-medium">{label}</span>
    </div>
  );
}
