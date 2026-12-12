import Link from "next/link";

export default function HomePage() {
  return (
    <section className="hero">
      <p className="status">Local release candidate · synthetic data</p>
      <h1>Find agricultural goods and services in Rushinga and Mbire.</h1>
      <p>Browse a text-first, ward-first catalogue. No map or Digital Hub is required.</p>
      <div className="actions">
        <Link className="button" href="/catalogue">Browse the catalogue</Link>
        <Link className="button secondary" href="/auth/login">Sign in to contribute</Link>
      </div>
      <p className="notice"><strong>Fictional data:</strong> ward names and provider records are fixtures, not verified coverage.</p>
    </section>
  );
}
