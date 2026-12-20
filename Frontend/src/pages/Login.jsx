import { useState } from "react";

import {
  Link,
  useLocation,
  useNavigate,
} from "react-router";

import {
  LogIn,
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
  loginUser,
} from "../services/authService";

export default function Login() {
  const navigate = useNavigate();
  const location = useLocation();

  const [email, setEmail] = useState(
    location.state?.email || ""
  );

  const [password, setPassword] = useState("");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [registrationSuccess, setRegistrationSuccess] =
    useState(Boolean(location.state?.registered));

  async function handleSubmit(event) {
    event.preventDefault();

    if (loading) return;

    setError("");
    setRegistrationSuccess(false);

    const normalizedEmail = email.trim();

    if (!normalizedEmail || !password) {
      setError(
        "Please enter your email address and password."
      );

      return;
    }

    setLoading(true);

    try {
      await loginUser({
        email: normalizedEmail,
        password,
      });

      if (!sessionStorage.getItem("token")) {
        throw new Error(
          "Login completed but no session token was received."
        );
      }

      navigate("/dashboard", {
        replace: true,
      });

    } catch (err) {
      const serverMessage =
        err.response?.data?.message;

      if (err.response?.status === 401) {
        setError("Invalid email address or password.");
      } else {
        setError(
          typeof serverMessage === "string"
            ? serverMessage
            : "Unable to sign in. Please check your details and try again."
        );
      }
    } finally {
      setPassword("");
      setLoading(false);
    }
  }

  return (
    <AuthLayout
      title="Welcome back."
      description="Sign in to your FogLens account and continue planning your journey."
      visualTitle="Clarity through the fog."
      visualDescription="Explore weather-related risks, plan your route and make more informed travel decisions."
      icon={<LogIn size={27} />}
    >

      {/* Registration success feedback */}
      {registrationSuccess && (
        <div
          role="status"
          className="mb-6 flex items-start gap-3 rounded-xl border border-green-500/30 bg-green-500/10 p-4 text-sm text-green-400"
        >
          <CheckCircle2
            size={20}
            className="mt-0.5 shrink-0"
          />

          <p>
            Your account has been created successfully.
            Sign in to continue.
          </p>
        </div>
      )}

      {/* Login errors */}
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

        <AuthInput
          label="Email address"
          icon={<Mail size={18} />}
          type="email"
          name="email"
          value={email}
          onChange={(event) => {
            setEmail(event.target.value);
            setError("");
          }}
          placeholder="you@example.com"
          autoComplete="email"
          disabled={loading}
        />

        <PasswordInput
          label="Password"
          value={password}
          onChange={(event) => {
            setPassword(event.target.value);
            setError("");
          }}
          placeholder="Enter your password"
          autoComplete="current-password"
          disabled={loading}
        />

        {/* Submit button */}
        <button
          type="submit"
          disabled={loading}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-brand px-5 py-3.5 font-semibold text-slate-950 transition hover:bg-brand-hover disabled:cursor-not-allowed disabled:opacity-50"
        >
          {loading ? (
            <>
              <LoaderCircle
                size={20}
                className="animate-spin"
              />

              Signing in...
            </>
          ) : (
            <>
              Sign in
              <ArrowRight size={19} />
            </>
          )}
        </button>

      </form>

      {/* Registration navigation */}
      <div className="mt-8 border-t border-line pt-6 text-center">
        <p className="text-sm text-muted">
          New to FogLens?{" "}

          <Link
            to="/register"
            className="font-semibold text-brand transition hover:text-brand-hover hover:underline"
          >
            Create an account
          </Link>
        </p>
      </div>

    </AuthLayout>
  );
}