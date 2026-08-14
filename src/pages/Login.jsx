// src/pages/Login.jsx

import { useState } from "react";
import {
  Link,
  useNavigate,
} from "react-router-dom";

import {
  Mail,
  Lock,
  Eye,
  EyeOff,
  LogIn,
} from "lucide-react";

import {
  signInWithEmailAndPassword,
} from "firebase/auth";

import { auth } from "../firebase/firebase";

function Login() {
  const navigate =
    useNavigate();

  const [
    showPassword,
    setShowPassword,
  ] = useState(false);

  const [email, setEmail] =
    useState("");

  const [
    password,
    setPassword,
  ] = useState("");

  const [error, setError] =
    useState("");

  const [loading, setLoading] =
    useState(false);

  const handleSubmit =
    async (e) => {
      e.preventDefault();

      setError("");

      if (!email.trim()) {
        setError(
          "Email address is required."
        );

        return;
      }

      if (!password) {
        setError(
          "Password is required."
        );

        return;
      }

      try {
        setLoading(true);

        await signInWithEmailAndPassword(
          auth,
          email.trim(),
          password
        );

        navigate("/");
      } catch (err) {
        console.error(
          "Login error:",
          err
        );

        if (
          err.code ===
            "auth/invalid-credential" ||
          err.code ===
            "auth/wrong-password" ||
          err.code ===
            "auth/user-not-found"
        ) {
          setError(
            "Invalid email or password."
          );
        } else if (
          err.code ===
          "auth/invalid-email"
        ) {
          setError(
            "Please enter a valid email address."
          );
        } else if (
          err.code ===
          "auth/too-many-requests"
        ) {
          setError(
            "Too many login attempts. Please try again later."
          );
        } else if (
          err.code ===
          "auth/network-request-failed"
        ) {
          setError(
            "Network error. Please check your internet connection."
          );
        } else {
          setError(
            "Login failed. Please try again."
          );
        }
      } finally {
        setLoading(false);
      }
    };

  return (
    <div className="min-h-screen bg-slate-50">
      <section className="mx-auto flex min-h-[calc(100vh-80px)] max-w-7xl items-center justify-center px-5 py-14">
        <div className="w-full max-w-md">
          {/* HEADER */}
          <div className="mb-8 text-center">
            <Link
              to="/"
              className="text-3xl font-bold text-blue-600"
            >
              Campus

              <span className="text-slate-900">
                Find
              </span>
            </Link>

            <h1 className="mt-6 text-3xl font-bold text-slate-900">
              Welcome Back
            </h1>

            <p className="mt-2 text-slate-500">
              Login to continue using CampusFind.
            </p>
          </div>

          {/* FORM */}
          <form
            onSubmit={
              handleSubmit
            }
            className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8"
          >
            {/* EMAIL */}
            <div>
              <label className="text-sm font-semibold text-slate-700">
                Email Address
              </label>

              <div className="mt-2 flex items-center rounded-xl border border-slate-300 px-4 transition focus-within:border-blue-500 focus-within:ring-2 focus-within:ring-blue-100">
                <Mail
                  size={19}
                  className="shrink-0 text-slate-400"
                />

                <input
                  type="email"
                  value={email}
                  disabled={
                    loading
                  }
                  onChange={(e) => {
                    setEmail(
                      e.target.value
                    );

                    if (error) {
                      setError("");
                    }
                  }}
                  placeholder="example@email.com"
                  autoComplete="email"
                  className="min-w-0 w-full bg-transparent px-3 py-3.5 outline-none disabled:cursor-not-allowed"
                />
              </div>
            </div>

            {/* PASSWORD */}
            <div className="mt-5">
              <label className="text-sm font-semibold text-slate-700">
                Password
              </label>

              <div className="mt-2 flex items-center rounded-xl border border-slate-300 px-4 transition focus-within:border-blue-500 focus-within:ring-2 focus-within:ring-blue-100">
                <Lock
                  size={19}
                  className="shrink-0 text-slate-400"
                />

                <input
                  type={
                    showPassword
                      ? "text"
                      : "password"
                  }
                  value={
                    password
                  }
                  disabled={
                    loading
                  }
                  onChange={(e) => {
                    setPassword(
                      e.target.value
                    );

                    if (error) {
                      setError("");
                    }
                  }}
                  placeholder="Enter your password"
                  autoComplete="current-password"
                  className="min-w-0 w-full bg-transparent px-3 py-3.5 outline-none disabled:cursor-not-allowed"
                />

                <button
                  type="button"
                  disabled={
                    loading
                  }
                  onClick={() =>
                    setShowPassword(
                      (prev) =>
                        !prev
                    )
                  }
                  className="shrink-0 text-slate-400 transition hover:text-slate-700 disabled:opacity-50"
                  aria-label={
                    showPassword
                      ? "Hide password"
                      : "Show password"
                  }
                >
                  {showPassword ? (
                    <EyeOff
                      size={19}
                    />
                  ) : (
                    <Eye
                      size={19}
                    />
                  )}
                </button>
              </div>
            </div>

            {/* REMEMBER + FORGOT */}
            <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
              <label className="flex items-center gap-2 text-sm text-slate-600">
                <input
                  type="checkbox"
                  className="h-4 w-4 rounded border-slate-300"
                />

                Remember me
              </label>

              <Link
                to="/forgot-password"
                className="text-sm font-semibold text-blue-600 transition hover:text-blue-700 hover:underline"
              >
                Forgot Password?
              </Link>
            </div>

            {/* ERROR */}
            {error && (
              <div className="mt-5 rounded-xl border border-red-100 bg-red-50 px-4 py-3 text-sm font-medium text-red-600">
                {error}
              </div>
            )}

            {/* LOGIN */}
            <button
              type="submit"
              disabled={
                loading
              }
              className="mt-7 flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3.5 font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              <LogIn
                size={19}
              />

              {loading
                ? "Logging in..."
                : "Login"}
            </button>

            <div className="my-7 flex items-center gap-3">
              <div className="h-px flex-1 bg-slate-200" />

              <span className="text-xs text-slate-400">
                OR
              </span>

              <div className="h-px flex-1 bg-slate-200" />
            </div>

            <p className="text-center text-sm text-slate-500">
              Don't have an
              account?{" "}

              <Link
                to="/register"
                className="font-semibold text-blue-600 hover:underline"
              >
                Create Account
              </Link>
            </p>
          </form>
        </div>
      </section>
    </div>
  );
}

export default Login;