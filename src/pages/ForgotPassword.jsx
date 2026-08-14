// src/pages/ForgotPassword.jsx

import { useState } from "react";
import { Link } from "react-router-dom";

import {
  Mail,
  ArrowLeft,
  Send,
} from "lucide-react";

import {
  sendPasswordResetEmail,
} from "firebase/auth";

import { auth } from "../firebase/firebase";

import SuccessModal from "../components/SuccessModal";
import ErrorModal from "../components/ErrorModal";

function ForgotPassword() {
  const [email, setEmail] =
    useState("");

  const [loading, setLoading] =
    useState(false);

  const [
    successOpen,
    setSuccessOpen,
  ] = useState(false);

  const [
    errorOpen,
    setErrorOpen,
  ] = useState(false);

  const [
    errorMessage,
    setErrorMessage,
  ] = useState("");

  // =========================================
  // RESET PASSWORD
  // =========================================
  const handleSubmit = async (e) => {
    e.preventDefault();

    const cleanEmail =
      email.trim();

    if (!cleanEmail) {
      setErrorMessage(
        "Please enter your email address."
      );

      setErrorOpen(true);

      return;
    }

    try {
      setLoading(true);

      await sendPasswordResetEmail(
        auth,
        cleanEmail
      );

      setSuccessOpen(true);
    } catch (error) {
      console.error(
        "Reset password error:",
        error
      );

      let message =
        "Failed to send password reset email.";

      if (
        error.code ===
        "auth/invalid-email"
      ) {
        message =
          "Please enter a valid email address.";
      } else if (
        error.code ===
        "auth/too-many-requests"
      ) {
        message =
          "Too many requests. Please try again later.";
      } else if (
        error.code ===
        "auth/network-request-failed"
      ) {
        message =
          "Network error. Please check your internet connection.";
      }

      setErrorMessage(
        message
      );

      setErrorOpen(true);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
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
                Forgot Password?
              </h1>

              <p className="mt-3 leading-7 text-slate-500">
                Enter the email
                address linked to your
                CampusFind account.
                We'll send you a link
                to reset your password.
              </p>
            </div>

            {/* FORM */}
            <form
              onSubmit={
                handleSubmit
              }
              className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8"
            >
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
                    onChange={(e) =>
                      setEmail(
                        e.target.value
                      )
                    }
                    placeholder="example@email.com"
                    autoComplete="email"
                    disabled={loading}
                    className="min-w-0 w-full bg-transparent px-3 py-3.5 outline-none disabled:cursor-not-allowed"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="mt-7 flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3.5 font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                <Send size={18} />

                {loading
                  ? "Sending..."
                  : "Send Reset Link"}
              </button>

              <Link
                to="/login"
                className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl border border-slate-300 px-5 py-3.5 font-semibold text-slate-600 transition hover:bg-slate-50"
              >
                <ArrowLeft
                  size={18}
                />

                Back to Login
              </Link>
            </form>
          </div>
        </section>
      </div>

      {/* SUCCESS */}
      <SuccessModal
        open={successOpen}
        title="Reset Link Sent!"
        message="If an account exists for this email, a password reset link has been sent. Please check your inbox and spam folder."
        buttonText="Back to Login"
        onContinue={() => {
          setSuccessOpen(false);
          window.location.href =
            "/login";
        }}
      />

      {/* ERROR */}
      <ErrorModal
        open={errorOpen}
        title="Unable to Send Reset Link"
        message={errorMessage}
        onClose={() =>
          setErrorOpen(false)
        }
      />
    </>
  );
}

export default ForgotPassword;