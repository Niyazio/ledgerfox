import { lazy, Suspense } from "react";
import { Navigate } from "react-router";
import { AdSense } from "../components/Ads";
import { useTheme } from "../components/Layout";
import { isNativeApp, isOfflineCopy } from "../lib/api";
import { useSession } from "../lib/session";
const MobileHome = lazy(() => import("./MobileHome"));
// The marketing page (scroll film, styles) is a separate file: people who open the app itself never load it.
const LandingPage = lazy(() => import("./LandingPage"));

export default function Landing() {
  const { me, loading } = useSession();
  const { dark, toggle } = useTheme();
  // Inside the Android app the start screen chooses cloud, office computer or the offline copy.
  if (isNativeApp() && !isOfflineCopy()) return <Suspense fallback={null}><MobileHome /></Suspense>;
  if (loading) return null;
  if (me?.edition === "offline") return <Navigate to="/login" replace />;
  if (me?.user) return <Navigate to="/app" replace />;
  // The desktop app has no marketing page: first launch creates the owner, later launches sign in.
  if (me?.edition === "desktop") return <Navigate to={me.registration === "open" ? "/register" : "/login"} replace />;
  const brand = me?.brand ?? "Foxlator";
  return (
    <div className="min-h-full">
      <AdSense />
      <Suspense fallback={null}><LandingPage brand={brand} dark={dark} toggle={toggle} /></Suspense>
    </div>
  );
}
