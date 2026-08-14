// src/pages/MyRecoveries.jsx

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
  SearchCheck,
  PackageCheck,
  MapPin,
  CalendarDays,
  User,
} from "lucide-react";

import { db } from "../firebase/firebase";
import { useAuth } from "../context/AuthContext";

function MyRecoveries() {
  const { currentUser } = useAuth();

  const [recoveries, setRecoveries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // =====================================================
  // FETCH MY RECOVERY REPORTS
  // =====================================================
  useEffect(() => {
    const fetchRecoveries = async () => {
      if (!currentUser) {
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        setError("");

        // Get only recovery reports submitted
        // by the currently logged-in user
        const recoveryQuery = query(
          collection(db, "recoveries"),
          where(
            "finderId",
            "==",
            currentUser.uid
          )
        );

        const snapshot =
          await getDocs(recoveryQuery);

        const recoveryData =
          snapshot.docs.map(
            (recoveryDoc) => ({
              id: recoveryDoc.id,
              ...recoveryDoc.data(),
            })
          );

        // =========================================
        // NEWEST FIRST
        // =========================================
        recoveryData.sort((a, b) => {
          const aTime =
            a.createdAt?.toMillis?.() ??
            a.createdAt?.seconds * 1000 ??
            0;

          const bTime =
            b.createdAt?.toMillis?.() ??
            b.createdAt?.seconds * 1000 ??
            0;

          return bTime - aTime;
        });

        setRecoveries(recoveryData);
      } catch (err) {
        console.error(
          "Fetch My Recoveries Error:",
          err
        );

        setError(
          err?.message ||
            "Failed to load your recovery reports."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchRecoveries();
  }, [currentUser]);

  return (
    <div className="min-h-screen bg-slate-50">

      {/* =========================================
          HEADER
      ========================================= */}
      <section className="border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-7xl px-5 py-14">
          <p className="font-semibold text-green-600">
            My Account
          </p>

          <h1 className="mt-2 text-4xl font-bold text-slate-900">
            My Recoveries
          </h1>

          <p className="mt-3 max-w-2xl text-lg leading-8 text-slate-500">
            Track the lost items you reported as found
            and follow their recovery status.
          </p>
        </div>
      </section>

      {/* =========================================
          CONTENT
      ========================================= */}
      <section className="mx-auto max-w-5xl px-5 py-12">

        {/* LOADING */}
        {loading && (
          <div className="rounded-3xl border border-slate-200 bg-white p-12 text-center shadow-sm">
            <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-slate-200 border-t-green-600" />

            <p className="mt-4 text-slate-500">
              Loading your recovery reports...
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
          recoveries.length === 0 && (
            <div className="rounded-3xl border border-slate-200 bg-white px-6 py-16 text-center shadow-sm">

              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-green-50">
                <SearchCheck
                  size={30}
                  className="text-green-600"
                />
              </div>

              <h2 className="mt-5 text-2xl font-bold text-slate-900">
                No Recovery Reports Yet
              </h2>

              <p className="mx-auto mt-3 max-w-md leading-7 text-slate-500">
                You haven't reported finding any lost
                items yet. Browse lost items and help
                return them to their owners.
              </p>

              <Link
                to="/lost"
                className="mt-7 inline-flex items-center gap-2 rounded-xl bg-green-600 px-6 py-3 font-semibold text-white transition hover:bg-green-700"
              >
                Browse Lost Items

                <ArrowRight size={18} />
              </Link>
            </div>
          )}

        {/* =========================================
            RECOVERY LIST
        ========================================= */}
        {!loading &&
          !error &&
          recoveries.length > 0 && (
            <div className="space-y-6">

              {/* TOTAL */}
              <div className="flex items-center justify-between">
                <p className="text-sm font-medium text-slate-500">
                  {recoveries.length}{" "}
                  {recoveries.length === 1
                    ? "recovery report"
                    : "recovery reports"}
                </p>
              </div>

              {recoveries.map(
                (recovery) => (
                  <RecoveryCard
                    key={recovery.id}
                    recovery={recovery}
                  />
                )
              )}
            </div>
          )}
      </section>
    </div>
  );
}

// =====================================================
// RECOVERY CARD
// =====================================================
function RecoveryCard({ recovery }) {
  const status =
    recovery.status?.toLowerCase() ||
    "pending";

  const isReturned =
    recovery.itemReturned === true;

  return (
    <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm transition hover:shadow-md">

      <div className="p-6 md:p-8">

        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-start">

          {/* =====================================
              LEFT
          ===================================== */}
          <div className="min-w-0 flex-1">

            {/* TITLE + STATUS */}
            <div className="flex flex-wrap items-center gap-3">

              <h2 className="text-xl font-bold text-slate-900 md:text-2xl">
                {recovery.itemTitle ||
                  "Lost Item"}
              </h2>

              <RecoveryStatusBadge
                status={status}
                itemReturned={isReturned}
              />
            </div>

            {/* RECOVERY ID */}
            <p className="mt-2 text-sm text-slate-400">
              Recovery ID: {recovery.id}
            </p>

            {/* =====================================
                BASIC ITEM INFORMATION
            ===================================== */}
            <div className="mt-5 flex flex-wrap gap-x-6 gap-y-3">

              {recovery.itemLocation && (
                <div className="flex items-center gap-2 text-sm text-slate-500">
                  <MapPin
                    size={17}
                    className="text-slate-400"
                  />

                  {recovery.itemLocation}
                </div>
              )}

              {recovery.itemDate && (
                <div className="flex items-center gap-2 text-sm text-slate-500">
                  <CalendarDays
                    size={17}
                    className="text-slate-400"
                  />

                  {recovery.itemDate}
                </div>
              )}

            </div>

            {/* =====================================
                WHERE / HOW FOUND
            ===================================== */}
            {recovery.message && (
              <div className="mt-6">

                <p className="text-xs font-bold uppercase tracking-wide text-slate-400">
                  Where / How I Found It
                </p>

                <p className="mt-2 leading-7 text-slate-600">
                  {recovery.message}
                </p>

              </div>
            )}

            {/* =====================================
                IDENTIFYING DETAILS
            ===================================== */}
            {recovery.details && (
              <div className="mt-5 rounded-2xl bg-slate-50 p-5">

                <p className="text-xs font-bold uppercase tracking-wide text-slate-400">
                  Identifying Details
                </p>

                <p className="mt-2 leading-7 text-slate-700">
                  {recovery.details}
                </p>

              </div>
            )}

            {/* =====================================
                OWNER
            ===================================== */}
            {recovery.itemOwnerName && (
              <div className="mt-5">

                <p className="text-xs font-bold uppercase tracking-wide text-slate-400">
                  Item Reported By
                </p>

                <div className="mt-2 flex items-center gap-2 text-sm font-semibold text-slate-700">

                  <User
                    size={17}
                    className="text-slate-400"
                  />

                  {recovery.itemOwnerName}

                </div>

              </div>
            )}

            {/* =====================================
                ADMIN RESPONSE
            ===================================== */}
            {recovery.adminMessage && (
              <div className="mt-5 rounded-2xl border border-blue-100 bg-blue-50 p-5">

                <p className="text-xs font-bold uppercase tracking-wide text-blue-500">
                  Admin Response
                </p>

                <p className="mt-2 leading-7 text-blue-800">
                  {recovery.adminMessage}
                </p>

              </div>
            )}

          </div>

          {/* =====================================
              RIGHT
          ===================================== */}
          <div className="shrink-0">

            {recovery.itemId && (
              <Link
                to={`/items/${recovery.itemId}`}
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-5 py-3 font-semibold text-slate-700 transition hover:border-green-500 hover:bg-green-50 hover:text-green-700 md:w-auto"
              >
                View Item

                <ArrowRight size={18} />
              </Link>
            )}

          </div>
        </div>

        {/* =====================================
            STATUS MESSAGE
        ===================================== */}
        <RecoveryStatusMessage
          status={status}
          itemReturned={isReturned}
        />

      </div>
    </div>
  );
}

// =====================================================
// STATUS BADGE
// =====================================================
function RecoveryStatusBadge({
  status,
  itemReturned,
}) {

  // RETURNED
  if (itemReturned) {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-100 px-3 py-1 text-sm font-semibold text-blue-700">

        <PackageCheck size={15} />

        Returned
      </span>
    );
  }

  // APPROVED
  if (status === "approved") {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full bg-green-100 px-3 py-1 text-sm font-semibold text-green-700">

        <CheckCircle2 size={15} />

        Approved
      </span>
    );
  }

  // REJECTED
  if (status === "rejected") {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full bg-red-100 px-3 py-1 text-sm font-semibold text-red-600">

        <XCircle size={15} />

        Rejected
      </span>
    );
  }

  // PENDING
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
function RecoveryStatusMessage({
  status,
  itemReturned,
}) {

  // =========================================
  // RETURNED
  // =========================================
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
              Great! This item has been successfully
              returned to its owner. The recovery
              process is complete.
            </p>
          </div>

        </div>
      </div>
    );
  }

  // =========================================
  // APPROVED
  // =========================================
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
              Recovery Approved
            </p>

            <p className="mt-1 text-sm leading-6 text-green-700">
              Your recovery report has been approved.
              The item is waiting to be returned to
              its owner.
            </p>
          </div>

        </div>
      </div>
    );
  }

  // =========================================
  // REJECTED
  // =========================================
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
              Recovery Rejected
            </p>

            <p className="mt-1 text-sm leading-6 text-red-700">
              This recovery report was not approved.
            </p>
          </div>

        </div>
      </div>
    );
  }

  // =========================================
  // PENDING
  // =========================================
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
            Your recovery report is currently pending
            admin verification.
          </p>
        </div>

      </div>
    </div>
  );
}

export default MyRecoveries;