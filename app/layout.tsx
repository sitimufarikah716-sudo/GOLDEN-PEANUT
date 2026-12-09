import "./globals.css";
import Script from "next/script";
import Nav from "@/components/Nav";
import { currentUser } from "@/lib/auth";
export const metadata = { title: "Golden Peanut" };
export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const u = await currentUser();
  const snap = process.env.NEXT_PUBLIC_MIDTRANS_IS_PRODUCTION === "true" ? "https://app.midtrans.com/snap/snap.js" : "https://app.sandbox.midtrans.com/snap/snap.js";
  return (
    <html lang="id"><body>
      <Nav role={u?.role ?? null} />
      <main className="mx-auto max-w-6xl p-4">{children}</main>
      <Script src={snap} data-client-key={process.env.NEXT_PUBLIC_MIDTRANS_CLIENT_KEY} strategy="afterInteractive" />
    </body></html>
  );
}
