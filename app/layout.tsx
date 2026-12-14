import type { Metadata } from "next";
import Link from "next/link";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import SignOutButton from "@/components/sign-out-button";
import "leaflet/dist/leaflet.css";
import "./globals.css";

export const metadata: Metadata = {
  title: "Caritas Food Systems",
  description: "Synthetic local agricultural goods and services catalogue",
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const session = await getServerSession(authOptions);
  const role = (session?.user as { role?: string } | undefined)?.role;
  return (
    <html lang="en">
      <body>
        <header className="site-header">
          <Link href="/" className="brand">Caritas Food Systems</Link>
          <nav aria-label="Primary">
            <Link href="/catalogue">Catalogue</Link>
            <Link href="/map">Map</Link>
            {session?.user ? (
              <>
                <Link href="/account">Account</Link>
                {(role === "provider" || role === "administrator") && (
                  <Link href="/provider">Provider workspace</Link>
                )}
                {(role === "review_moderator" || role === "administrator") && (
                  <Link href="/staff">Staff</Link>
                )}
                {(role === "support" || role === "administrator") && (
                  <Link href="/support">Support</Link>
                )}
                {(role === "buyer" || role === "provider") && <Link href="/inbox">Inbox</Link>}
                <SignOutButton />
              </>
            ) : (
              <>
                <Link href="/auth/login">Sign in</Link>
                <Link href="/auth/register">Register</Link>
              </>
            )}
          </nav>
        </header>
        <main>{children}</main>
        <footer>
          <p>Enquiry only — no transaction is processed here.</p>
          <p>Illustrative synthetic records; unverified ward coverage.</p>
        </footer>
      </body>
    </html>
  );
}
