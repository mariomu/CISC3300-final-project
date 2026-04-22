import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="container mt-5 text-center">
      <h1>404</h1>
      <p className="lead">This page could not be found.</p>
      <Link href="/" className="btn">
        Go home
      </Link>
    </div>
  );
}
