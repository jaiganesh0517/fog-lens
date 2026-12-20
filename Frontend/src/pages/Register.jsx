import { useState } from "react";
import { Link, useNavigate } from "react-router";
import { CloudFog } from "lucide-react";
import { registerUser } from "../services/authService";

export default function Register() {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      await registerUser(form);
      navigate("/login", { replace: true });
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Registration failed. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="flex min-h-[80vh] items-center justify-center px-6 py-12">
      <div className="w-full max-w-md rounded-2xl border border-line bg-slate-900/40 p-8">

        <CloudFog
          size={42}
          className="mx-auto mb-5 text-brand"
        />

        <h1 className="text-center text-3xl font-bold">
          Create an account
        </h1>

        <p className="mt-2 text-center text-muted">
          Get started with FogLens
        </p>

        {error && (
          <p role="alert" className="mt-5 rounded-lg bg-red-500/10 p-3 text-red-400">
            {error}
          </p>
        )}

        <form
          onSubmit={handleSubmit}
          className="mt-8 space-y-5"
        >
          <div>
            <label htmlFor="name">Full name</label>

            <input
              id="name"
              name="name"
              value={form.name}
              onChange={handleChange}
              autoComplete="name"
              required
              className="mt-2 w-full rounded-lg border border-line bg-transparent p-3"
            />
          </div>

          <div>
            <label htmlFor="email">Email address</label>

            <input
              id="email"
              type="email"
              name="email"
              value={form.email}
              onChange={handleChange}
              autoComplete="email"
              required
              className="mt-2 w-full rounded-lg border border-line bg-transparent p-3"
            />
          </div>

          <div>
            <label htmlFor="password">Password</label>

            <input
              id="password"
              type="password"
              name="password"
              value={form.password}
              onChange={handleChange}
              autoComplete="new-password"
              minLength={8}
              required
              className="mt-2 w-full rounded-lg border border-line bg-transparent p-3"
            />

            <p className="mt-2 text-xs text-muted">
              Minimum 8 characters.
            </p>
          </div>

          <button
            disabled={loading}
            className="w-full rounded-lg bg-brand p-3 font-semibold text-slate-950 disabled:opacity-50"
          >
            {loading ? "Creating account..." : "Register"}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-muted">
          Already have an account?{" "}
          <Link to="/login" className="text-brand">
            Login
          </Link>
        </p>
      </div>
    </section>
  );
}