// src/pages/MyClaims.jsx

import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import {
  collection,
  getDocs,
  query,
  where,
} from "firebase/firestore";

import {
  ArrowRight,
  Clock,
  CheckCircle2,
  XCircle,
  Handshake,
  PackageCheck,
} from "lucide-react";

import { db } from "../firebase/firebase";
import { useAuth } from "../context/AuthContext";

function MyClaims() {
  const { currentUser } = useAuth();

  const [claims, setClaims] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // =========================================
  // FETCH MY CLAIMS
  // =========================================
  useEffect(() => {
    const fetchClaims = async () => {
      if (!currentUser) {
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        setError("");

        const claimsQuery = query(
          collection(db, "claims"),
          where(
            "claimantId",
            "==",
            currentUser.uid
          )
        );

        const snapshot =
          await getDocs(claimsQuery);

        const claimsData =
          snapshot.docs.map(
            (claimDoc) => ({
              id: claimDoc.id,
              ...claimDoc.data(),
            })
          );

        // Newest first
        claimsData.sort((a, b) => {
          const aTime =
            a.createdAt?.seconds ??
            a.createdAt?.toMillis?.() ??
            0;

          const bTime =
            b.createdAt?.seconds ??
            b.createdAt?.toMillis?.() ??
            0;

          return bTime - aTime;
        });

        setClaims(claimsData);
      } catch (err) {
        console.error(
          "Fetch My Claims Error:",
          err
        );

        setError(
          err?.message ||
            "Failed to load your claims. Please try again."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchClaims();
  }, [currentUser]);

  return (
    <div className="min-h-screen bg-slate-50">
      {/* ================= HEADER ================= */}
      <section className="border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-7xl px-5 py-14">
          <p className="font-semibold text-blue-600">
            My Account
          </p>

          <h1 className="mt-2 text-4xl font-bold text-slate-900">
            My Claims
          </h1>

          <p className="mt-3 text-lg text-slate-500">
            Track the status of your item claim requests.
          </p>
        </div>
      </section>

      {/* ================= CONTENT ================= */}
      <section className="mx-auto max-w-5xl px-5 py-12">
        {/* LOADING */}
        {loading && (
          <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center shadow-sm">
            <div className="mx-auto h-9 w-9 animate-spin rounded-full border-4 border-slate-200 border-t-blue-600" />

            <p className="mt-4 text-slate-500">
              Loading your claims...
            </p>
          </div>
        )}

        {/* ERROR */}
        {!loading && error && (
          <div className="rounded-2xl border border-red-200 bg-red-50 p-6">
            <p className="text-center font-medium text-red-600">
              {error}
            </p>
          </div>
        )}

        {/* EMPTY */}
        {!loading &&
          !error &&
          claims.length === 0 && (
            <div className="rounded-3xl border border-slate-200 bg-white px-6 py-16 text-center shadow-sm">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-blue-50">
                <Handshake
                  size={30}
                  className="text-blue-600"
                />
              </div>

              <h2 className="mt-5 text-2xl font-bold text-slate-900">
                No Claims Yet
              </h2>

              <p className="mx-auto mt-2 max-w-md text-slate-500">
                You haven't submitted any item claims yet.
                Browse found items and submit a claim if
                you recognize something that belongs to you.
              </p>

              <Link
                to="/found"
                className="mt-6 inline-flex items-center gap-2 rounded-xl bg-blue-600 px-6 py-3 font-semibold text-white transition hover:bg-blue-700"
              >
                Browse Found Items

                <ArrowRight size={18} />
              </Link>
            </div>
          )}

        {/* ================= CLAIMS ================= */}
        {!loading &&
          !error &&
          claims.length > 0 && (
            <div className="space-y-6">
              {claims.map((claim) => (
                <ClaimCard
                  key={claim.id}
                  claim={claim}
                />
              ))}
            </div>
          )}
      </section>
    </div>
  );
}

// =====================================================
// CLAIM CARD
// =====================================================
function ClaimCard({ claim }) {
  const status =
    claim.status?.toLowerCase() ||
    "pending";

  const isReturned =
    claim.itemReturned === true;

  return (
    <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm transition hover:shadow-md md:p-8">
      <div className="flex flex-col justify-between gap-5 md:flex-row md:items-start">
        {/* LEFT */}
        <div className="min-w-0 flex-1">
          {/* TITLE + STATUS */}
          <div className="flex flex-wrap items-center gap-3">
            <h2 className="text-xl font-bold text-slate-900 md:text-2xl">
              {claim.itemTitle ||
                "Item Claim"}
            </h2>

            <StatusBadge
              status={status}
              itemReturned={
                isReturned
              }
            />
          </div>

          {/* CLAIM ID */}
          <p className="mt-2 text-sm text-slate-400">
            Claim ID: {claim.id}
          </p>

          {/* CLAIM MESSAGE */}
          {claim.message && (
            <div className="mt-6">
              <p className="text-xs font-bold uppercase tracking-wide text-slate-400">
                Claim Message
              </p>

              <p className="mt-2 leading-7 text-slate-600">
                {claim.message}
              </p>
            </div>
          )}

          {/* PROOF */}
          {claim.proof && (
            <div className="mt-5 rounded-2xl bg-slate-50 p-5">
              <p className="text-xs font-bold uppercase tracking-wide text-slate-400">
                Proof of Ownership
              </p>

              <p className="mt-2 leading-7 text-slate-700">
                {claim.proof}
              </p>
            </div>
          )}

          {/* ITEM REPORTER */}
          {claim.itemOwnerName && (
            <div className="mt-5">
              <p className="text-xs font-bold uppercase tracking-wide text-slate-400">
                Item Reported By
              </p>

              <p className="mt-1 text-sm font-semibold text-slate-700">
                {claim.itemOwnerName}
              </p>
            </div>
          )}

          {/* ADMIN RESPONSE */}
          {claim.adminMessage && (
            <div className="mt-5 rounded-2xl border border-blue-100 bg-blue-50 p-5">
              <p className="text-xs font-bold uppercase tracking-wide text-blue-500">
                Admin Response
              </p>

              <p className="mt-2 leading-7 text-blue-800">
                {claim.adminMessage}
              </p>
            </div>
          )}
        </div>

        {/* VIEW ITEM */}
        {claim.itemId && (
          <div className="shrink-0">
            <Link
              to={`/items/${claim.itemId}`}
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-5 py-3 font-semibold text-slate-700 transition hover:border-blue-500 hover:bg-blue-50 hover:text-blue-600 md:w-auto"
            >
              View Item

              <ArrowRight size={18} />
            </Link>
          </div>
        )}
      </div>

      {/* STATUS MESSAGE */}
      <StatusMessage
        status={status}
        itemReturned={isReturned}
      />
    </div>
  );
}

// =====================================================
// STATUS BADGE
// =====================================================
function StatusBadge({
  status,
  itemReturned,
}) {
  // RETURNED has highest priority
  if (itemReturned) {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-100 px-3 py-1 text-sm font-semibold text-blue-700">
        <PackageCheck size={15} />

        Returned
      </span>
    );
  }

  if (status === "approved") {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full bg-green-100 px-3 py-1 text-sm font-semibold text-green-700">
        <CheckCircle2 size={15} />

        Approved
      </span>
    );
  }

  if (status === "rejected") {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full bg-red-100 px-3 py-1 text-sm font-semibold text-red-600">
        <XCircle size={15} />

        Rejected
      </span>
    );
  }

  return (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-100 px-3 py-1 text-sm font-semibold text-amber-700">
      <Clock size={15} />

      Pending
    </span>
  );
}

// =====================================================
// STATUS MESSAGE
// =====================================================
function StatusMessage({
  status,
  itemReturned,
}) {
  // ================= RETURNED =================
  if (itemReturned) {
    return (
      <div className="mt-6 border-t border-slate-100 pt-5">
        <div className="flex items-start gap-3 rounded-xl bg-blue-50 p-4">
          <PackageCheck
            size={21}
            className="mt-0.5 shrink-0 text-blue-600"
          />

          <div>
            <p className="font-semibold text-blue-800">
              Item Returned
            </p>

            <p className="mt-1 text-sm leading-6 text-blue-700">
              This item has been successfully returned to you.
              The recovery process is complete.
            </p>
          </div>
        </div>
      </div>
    );
  }

  // ================= APPROVED =================
  if (status === "approved") {
    return (
      <div className="mt-6 border-t border-slate-100 pt-5">
        <div className="flex items-start gap-3 rounded-xl bg-green-50 p-4">
          <CheckCircle2
            size={20}
            className="mt-0.5 shrink-0 text-green-600"
          />

          <div>
            <p className="font-semibold text-green-800">
              Claim Approved
            </p>

            <p className="mt-1 text-sm leading-6 text-green-700">
              Your ownership claim has been approved.
              The item is waiting to be returned to you.
            </p>
          </div>
        </div>
      </div>
    );
  }

  // ================= REJECTED =================
  if (status === "rejected") {
    return (
      <div className="mt-6 border-t border-slate-100 pt-5">
        <div className="flex items-start gap-3 rounded-xl bg-red-50 p-4">
          <XCircle
            size={20}
            className="mt-0.5 shrink-0 text-red-500"
          />

          <div>
            <p className="font-semibold text-red-800">
              Claim Rejected
            </p>

            <p className="mt-1 text-sm leading-6 text-red-700">
              This ownership claim was not approved.
            </p>
          </div>
        </div>
      </div>
    );
  }

  // ================= PENDING =================
  return (
    <div className="mt-6 border-t border-slate-100 pt-5">
      <div className="flex items-start gap-3 rounded-xl bg-amber-50 p-4">
        <Clock
          size={20}
          className="mt-0.5 shrink-0 text-amber-600"
        />

        <div>
          <p className="font-semibold text-amber-800">
            Waiting for Review
          </p>

          <p className="mt-1 text-sm leading-6 text-amber-700">
            Your claim is currently pending verification.
          </p>
        </div>
      </div>
    </div>
  );
}

export default MyClaims;