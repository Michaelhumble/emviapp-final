import { Navigate, useLocation } from "react-router-dom";
import { authEntryPath } from "@/utils/redirectSanitizer";

// Retain the old route, but use the real signup flow instead of simulated signup activity.
export default function PremiumSignupPage() {
  const { search } = useLocation();
  const redirect = new URLSearchParams(search).get("redirect");
  return <Navigate to={authEntryPath("/auth/signup", redirect)} replace />;
}
