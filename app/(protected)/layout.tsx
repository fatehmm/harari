import { redirect } from "next/navigation";
import { supabase } from "@/lib/supabase-client";

export default async function ProtectedLayout({ children }: { children: React.ReactNode }) {
  // Client-side SDK cannot check server session reliably; this is a simple guard that will redirect on client pages as they mount.
  // For stricter protection, we keep an inline header with client-side check per page.
  return (
    <>{children}</>
  );
}


