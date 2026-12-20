import { useState } from "react";

import {
  Link,
  useNavigate,
} from "react-router";

import {
  UserRound,
  UserRoundPlus,
  Mail,
  ArrowRight,
  LoaderCircle,
  TriangleAlert,
  CheckCircle2,
} from "lucide-react";

import AuthLayout from "../components/auth/AuthLayout";

import {
  AuthInput,
  PasswordInput,
} from "../components/auth/AuthFields";

import {
  registerUser,
} from "../services/authService";

const INITIAL_FORM = {
  name: "",
  email: "",
  password: "",
  confirmPassword: "",
};

export default function Register() {
  const navigate = useNavigate();

  const [form, setForm] = useState(INITIAL_FORM);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const passwordsMatch =
    form.password.length > 0 &&
    form.password === form.confirmPassword;

  const passwordError =
    form.confirmPassword.length > 0 &&
    !passwordsMatch
      ? "Passwords do not match."
      : "";

  function handleChange(event) {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));

    setError("");
  }

  async function handleSubmit(event) {
    event.preventDefault();

    if (loading) return;

    setError("");

    const name = form.name.trim();
    const email = form.email.trim();

    if (!name || !email || !form.password) {
      setError("Please complete all required fields.");
      return;
    }

    if (!passwordsMatch) {
      setError(
        "Please make sure your passwords match."
      );

      return;
    }

    setLoading(true);

    try {
      await registerUser({
        name,
        email,
        password: form.password,
      });

      navigate("/login", {
        replace: true,
        state: {
          registered: true,
          email,
        },
      });

    } catch (err) {
      const serverMessage =
        err.response?.data?.message;

      if (typeof serverMessage === "string") {
        setError(serverMessage);
      } else if (err.response?.status === 409) {
        setError(
          "An account with this email address already exists."
        );
      } else {
        setError(
          "Unable to create your account. Please try again."
        );
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthLayout
      title="Create your account."
      description="Join FogLens and start exploring weather-aware route planning."
      visualTitle="Your journey starts here."
      visualDescription="Understand visibility conditions, discover potential fog-related risks and explore the road ahead."
      icon={<UserRoundPlus size={27} />}
    >

      {/* Registration errors */}
      {error && (
        <div
          role="alert"
          className="mb-6 flex items-start gap-3 rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-400"
        >
          <TriangleAlert
            size={19}
            className="mt-0.5 shrink-0"
          />

          <p>{error}</p>
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        className="space-y-5"
      >

        {/* Full name */}
        <AuthInput
          label="Full name"
          icon={<UserRound size={18} />}
          name="name"
          value={form.name}
          onChange={handleChange}
          placeholder="Enter your full name"
          autoComplete="name"
          disabled={loading}
        />

        {/* Email address */}
        <AuthInput
          label="Email address"
          icon={<Mail size={18} />}
          type="email"
          name="email"
          value={form.email}
          onChange={handleChange}
          placeholder="you@example.com"
          autoComplete="email"
          disabled={loading}
        />

        {/* Password */}
        <PasswordInput
          label="Password"
          name="password"
          value={form.password}
          onChange={handleChange}
          placeholder="Create a strong password"
          autoComplete="new-password"
          disabled={loading}
        />

        <p className="-mt-3 text-xs leading-relaxed text-muted">
          Use a long, unique password that you do not use
          for other accounts.
        </p>

        {/* Confirm password */}
        <PasswordInput
          label="Confirm password"
          name="confirmPassword"
          value={form.confirmPassword}
          onChange={handleChange}
          placeholder="Re-enter your password"
          autoComplete="new-password"
          disabled={loading}
          error={passwordError}
        />

        {passwordsMatch && (
          <p
            role="status"
            className="flex items-center gap-2 text-xs text-green-400"
          >
            <CheckCircle2 size={15} />
            Passwords match
          </p>
        )}

        {/* Submit button */}
        <button
          type="submit"
          disabled={loading || !passwordsMatch}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-brand px-5 py-3.5 font-semibold text-slate-950 transition hover:bg-brand-hover disabled:cursor-not-allowed disabled:opacity-50"
        >
          {loading ? (
            <>
              <LoaderCircle
                size={20}
                className="animate-spin"
              />

              Creating account...
            </>
          ) : (
            <>
              Create account
              <ArrowRight size={19} />
            </>
          )}
        </button>

      </form>

      {/* Login navigation */}
      <div className="mt-8 border-t border-line pt-6 text-center">
        <p className="text-sm text-muted">
          Already have an account?{" "}

          <Link
            to="/login"
            className="font-semibold text-brand transition hover:text-brand-hover hover:underline"
          >
            Sign in
          </Link>
        </p>
      </div>

    </AuthLayout>
  );
}