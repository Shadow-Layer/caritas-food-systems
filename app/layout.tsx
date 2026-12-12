import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";

export const metadata: Metadata = {
  title: "Caritas Food Systems",
  description: "Synthetic local agricultural goods and services catalogue",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <header className="site-header">
          <Link href="/" className="brand">Caritas Food Systems</Link>
          <nav aria-label="Primary">
            <Link href="/catalogue">Catalogue</Link>
            <Link href="/auth/login">Sign in</Link>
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
