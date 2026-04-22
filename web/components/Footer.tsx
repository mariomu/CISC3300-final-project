export function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="py-4 mt-auto">
      <div className="container text-center">
        <p>© {year} Maia Nerea Munich. All rights reserved.</p>
      </div>
    </footer>
  );
}
