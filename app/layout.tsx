import type { Metadata } from "next";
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
          <a href="/" className="brand">Caritas Food Systems</a>
          <nav aria-label="Primary">
            <a href="/catalogue">Catalogue</a>
            <a href="/auth/login">Sign in</a>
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
