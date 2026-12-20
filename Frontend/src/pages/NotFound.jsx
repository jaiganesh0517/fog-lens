
import { Link } from "react-router";
import { ArrowLeft } from "lucide-react";

export default function NotFound() {
  return (
    <section className="flex min-h-[70vh] flex-col items-center justify-center px-6 text-center">
      <h1 className="text-8xl font-bold text-brand">
        404
      </h1>

      <h2 className="mt-4 text-2xl font-semibold">
        Page not found
      </h2>

      <p className="mt-3 text-muted">
        The page you are looking for does not exist.
      </p>

      <Link
        to="/"
        className="mt-8 flex items-center gap-2 rounded-lg bg-brand px-5 py-3 font-semibold text-canvas"
      >
        <ArrowLeft size={18} />
        Back to home
      </Link>
    </section>
  );
}
