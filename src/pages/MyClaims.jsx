// src/pages/MyClaims.jsx

import {
  useEffect,
  useMemo,
  useState,
} from "react";

import {
  Link,
} from "react-router-dom";

import {
  collection,
  onSnapshot,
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
  ListChecks,
  Search,
  CalendarDays,
} from "lucide-react";

import { db } from "../firebase/firebase";
import { useAuth } from "../context/AuthContext";

function MyClaims() {
  const { currentUser } =
    useAuth();

  const [
    claims,
    setClaims,
  ] = useState([]);

  const [
    loading,
    setLoading,
  ] = useState(true);

  const [
    error,
    setError,
  ] = useState("");

  const [
    activeTab,
    setActiveTab,
  ] = useState("all");

  const [
    search,
    setSearch,
  ] = useState("");

  // =====================================================
  // REAL-TIME CLAIMS
  // =====================================================
  useEffect(() => {
    if (!currentUser?.uid) {
      setClaims([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    setError("");

    const claimsQuery =
      query(
        collection(
          db,
          "claims"
        ),

        where(
          "claimantId",
          "==",
          currentUser.uid
        )
      );

    const unsubscribe =
      onSnapshot(
        claimsQuery,

        (snapshot) => {
          const data =
            snapshot.docs.map(
              (claimDoc) => ({
                id:
                  claimDoc.id,

                ...claimDoc.data(),
              })
            );

          // NEWEST FIRST
          data.sort(
            (a, b) =>
              getTimestampMilliseconds(
                b.createdAt
              ) -
              getTimestampMilliseconds(
                a.createdAt
              )
          );

          setClaims(data);
          setLoading(false);
        },

        (err) => {
          console.error(
            "My Claims error:",
            err
          );

          setError(
            err?.message ||
              "Failed to load your claims."
          );

          setLoading(false);
        }
      );

    return () =>
      unsubscribe();
  }, [currentUser?.uid]);

  // =====================================================
  // COUNTS
  // =====================================================
  const totalClaims =
    claims.length;

  const pendingClaims =
    claims.filter(
      (claim) =>
        !claim.itemReturned &&
        (
          claim.status ||
          "pending"
        ).toLowerCase() ===
          "pending"
    ).length;

  const approvedClaims =
    claims.filter(
      (claim) =>
        !claim.itemReturned &&
        claim.status?.toLowerCase() ===
          "approved"
    ).length;

  const rejectedClaims =
    claims.filter(
      (claim) =>
        claim.status?.toLowerCase() ===
          "rejected"
    ).length;

  const returnedClaims =
    claims.filter(
      (claim) =>
        claim.itemReturned ===
        true
    ).length;

  // =====================================================
  // FILTER CLAIMS
  // =====================================================
  const filteredClaims =
    useMemo(() => {
      const keyword =
        search
          .trim()
          .toLowerCase();

      return claims.filter(
        (claim) => {
          const status =
            claim.status
              ?.toLowerCase() ||
            "pending";

          const isReturned =
            claim.itemReturned ===
            true;

          let matchesTab =
            true;

          if (
            activeTab ===
            "pending"
          ) {
            matchesTab =
              !isReturned &&
              status ===
                "pending";
          }

          if (
            activeTab ===
            "approved"
          ) {
            matchesTab =
              !isReturned &&
              status ===
                "approved";
          }

          if (
            activeTab ===
            "rejected"
          ) {
            matchesTab =
              status ===
              "rejected";
          }

          if (
            activeTab ===
            "returned"
          ) {
            matchesTab =
              isReturned;
          }

          const matchesSearch =
            !keyword ||
            claim.itemTitle
              ?.toLowerCase()
              .includes(
                keyword
              ) ||
            claim.message
              ?.toLowerCase()
              .includes(
                keyword
              ) ||
            claim.proof
              ?.toLowerCase()
              .includes(
                keyword
              ) ||
            claim.itemOwnerName
              ?.toLowerCase()
              .includes(
                keyword
              );

          return (
            matchesTab &&
            matchesSearch
          );
        }
      );
    }, [
      claims,
      activeTab,
      search,
    ]);

  return (
    <div className="min-h-screen bg-slate-50">
      {/* =================================================
          HEADER
      ================================================= */}
      <section className="border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-7xl px-5 py-10 sm:py-14">
          <p className="font-semibold text-blue-600">
            My Account
          </p>

          <h1 className="mt-2 text-3xl font-bold text-slate-900 sm:text-4xl">
            My Claims
          </h1>

          <p className="mt-3 max-w-2xl text-slate-500 sm:text-lg">
            Track all your item claim
            requests and view their
            latest status.
          </p>
        </div>
      </section>

      {/* =================================================
          CONTENT
      ================================================= */}
      <section className="mx-auto max-w-6xl px-4 py-8 sm:px-5 sm:py-12">
        {/* LOADING */}
        {loading && (
          <div className="rounded-3xl border border-slate-200 bg-white p-14 text-center shadow-sm">
            <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-slate-200 border-t-blue-600" />

            <p className="mt-4 text-slate-500">
              Loading your claims...
            </p>
          </div>
        )}

        {/* ERROR */}
        {!loading &&
          error && (
            <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-center font-medium text-red-600">
              {error}
            </div>
          )}

        {/* EMPTY */}
        {!loading &&
          !error &&
          claims.length ===
            0 && (
            <EmptyClaims />
          )}

        {!loading &&
          !error &&
          claims.length >
            0 && (
            <>
              {/* =================================================
                  SUMMARY CARDS
              ================================================= */}
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
                <SummaryCard
                  label="Total"
                  value={
                    totalClaims
                  }
                  icon={
                    <ListChecks
                      size={21}
                    />
                  }
                />

                <SummaryCard
                  label="Pending"
                  value={
                    pendingClaims
                  }
                  icon={
                    <Clock
                      size={21}
                    />
                  }
                />

                <SummaryCard
                  label="Approved"
                  value={
                    approvedClaims
                  }
                  icon={
                    <CheckCircle2
                      size={21}
                    />
                  }
                />

                <SummaryCard
                  label="Rejected"
                  value={
                    rejectedClaims
                  }
                  icon={
                    <XCircle
                      size={21}
                    />
                  }
                />

                <SummaryCard
                  label="Returned"
                  value={
                    returnedClaims
                  }
                  icon={
                    <PackageCheck
                      size={21}
                    />
                  }
                />
              </div>

              {/* =================================================
                  SEARCH + FILTER
              ================================================= */}
              <div className="mt-8 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
                <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                  {/* TABS */}
                  <div className="flex max-w-full gap-2 overflow-x-auto pb-1">
                    <TabButton
                      active={
                        activeTab ===
                        "all"
                      }
                      onClick={() =>
                        setActiveTab(
                          "all"
                        )
                      }
                      label="All"
                      count={
                        totalClaims
                      }
                    />

                    <TabButton
                      active={
                        activeTab ===
                        "pending"
                      }
                      onClick={() =>
                        setActiveTab(
                          "pending"
                        )
                      }
                      label="Pending"
                      count={
                        pendingClaims
                      }
                    />

                    <TabButton
                      active={
                        activeTab ===
                        "approved"
                      }
                      onClick={() =>
                        setActiveTab(
                          "approved"
                        )
                      }
                      label="Approved"
                      count={
                        approvedClaims
                      }
                    />

                    <TabButton
                      active={
                        activeTab ===
                        "rejected"
                      }
                      onClick={() =>
                        setActiveTab(
                          "rejected"
                        )
                      }
                      label="Rejected"
                      count={
                        rejectedClaims
                      }
                    />

                    <TabButton
                      active={
                        activeTab ===
                        "returned"
                      }
                      onClick={() =>
                        setActiveTab(
                          "returned"
                        )
                      }
                      label="Returned"
                      count={
                        returnedClaims
                      }
                    />
                  </div>

                  {/* SEARCH */}
                  <div className="flex w-full items-center rounded-xl border border-slate-300 px-4 focus-within:border-blue-500 focus-within:ring-2 focus-within:ring-blue-100 lg:w-80">
                    <Search
                      size={18}
                      className="shrink-0 text-slate-400"
                    />

                    <input
                      type="text"
                      value={
                        search
                      }
                      onChange={(
                        e
                      ) =>
                        setSearch(
                          e.target
                            .value
                        )
                      }
                      placeholder="Search claims..."
                      className="min-w-0 w-full bg-transparent px-3 py-3 outline-none"
                    />
                  </div>
                </div>

                <p className="mt-4 text-sm text-slate-500">
                  Showing{" "}
                  {
                    filteredClaims.length
                  }{" "}
                  {filteredClaims.length ===
                  1
                    ? "claim"
                    : "claims"}
                </p>
              </div>

              {/* =================================================
                  CLAIM LIST
              ================================================= */}
              <div className="mt-6 space-y-5">
                {filteredClaims.map(
                  (
                    claim,
                    index
                  ) => (
                    <ClaimCard
                      key={
                        claim.id
                      }
                      claim={
                        claim
                      }
                      isNewest={
                        activeTab ===
                          "all" &&
                        !search &&
                        index ===
                          0
                      }
                    />
                  )
                )}

                {filteredClaims.length ===
                  0 && (
                  <div className="rounded-2xl border border-slate-200 bg-white px-5 py-14 text-center text-slate-400">
                    No claims
                    match this
                    filter.
                  </div>
                )}
              </div>
            </>
          )}
      </section>
    </div>
  );
}

// =====================================================
// SUMMARY CARD
// =====================================================
function SummaryCard({
  label,
  value,
  icon,
}) {
  return (
    <div className="flex items-center gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
        {icon}
      </div>

      <div>
        <p className="text-2xl font-bold text-slate-900">
          {value}
        </p>

        <p className="text-sm text-slate-500">
          {label}
        </p>
      </div>
    </div>
  );
}

// =====================================================
// TAB BUTTON
// =====================================================
function TabButton({
  active,
  onClick,
  label,
  count,
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`shrink-0 rounded-xl px-4 py-2.5 text-sm font-semibold transition ${
        active
          ? "bg-blue-600 text-white"
          : "bg-slate-100 text-slate-600 hover:bg-slate-200"
      }`}
    >
      {label} ({count})
    </button>
  );
}

// =====================================================
// CLAIM CARD
// =====================================================
function ClaimCard({
  claim,
  isNewest,
}) {
  const status =
    claim.status
      ?.toLowerCase() ||
    "pending";

  const isReturned =
    claim.itemReturned ===
    true;

  return (
    <article className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:shadow-md sm:rounded-3xl">
      {/* TOP BAR */}
      <div className="border-b border-slate-100 p-5 sm:p-7">
        <div className="flex flex-col gap-5 md:flex-row md:items-start md:justify-between">
          <div className="min-w-0 flex-1">
            {/* TITLE */}
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="break-words text-xl font-bold text-slate-900 sm:text-2xl">
                {claim.itemTitle ||
                  "Item Claim"}
              </h2>

              {isNewest && (
                <span className="rounded-full bg-blue-600 px-2.5 py-1 text-[11px] font-bold text-white">
                  NEW
                </span>
              )}

              <StatusBadge
                status={
                  status
                }
                itemReturned={
                  isReturned
                }
              />
            </div>

            {/* DATE */}
            <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-slate-400">
              <span className="inline-flex items-center gap-1.5">
                <CalendarDays
                  size={15}
                />

                Submitted{" "}
                {formatClaimDate(
                  claim.createdAt
                )}
              </span>

              <span className="hidden sm:inline">
                •
              </span>

              <span className="break-all text-xs">
                Claim ID:{" "}
                {shortClaimId(
                  claim.id
                )}
              </span>
            </div>
          </div>

          {/* VIEW ITEM */}
          {claim.itemId && (
            <Link
              to={`/items/${claim.itemId}`}
              className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl border border-slate-300 px-5 py-3 font-semibold text-slate-700 transition hover:border-blue-500 hover:bg-blue-50 hover:text-blue-600"
            >
              View Item

              <ArrowRight
                size={18}
              />
            </Link>
          )}
        </div>
      </div>

      {/* BODY */}
      <div className="p-5 sm:p-7">
        <div className="grid gap-5 lg:grid-cols-2">
          {/* MESSAGE */}
          <div>
            <p className="text-xs font-bold uppercase tracking-wide text-slate-400">
              Claim Message
            </p>

            <p className="mt-2 break-words leading-7 text-slate-600">
              {claim.message ||
                "No message provided."}
            </p>
          </div>

          {/* PROOF */}
          <div className="rounded-2xl bg-slate-50 p-4 sm:p-5">
            <p className="text-xs font-bold uppercase tracking-wide text-slate-400">
              Proof of Ownership
            </p>

            <p className="mt-2 break-words leading-7 text-slate-700">
              {claim.proof ||
                "No proof provided."}
            </p>
          </div>
        </div>

        {/* REPORTER */}
        {claim.itemOwnerName && (
          <div className="mt-5">
            <p className="text-xs font-bold uppercase tracking-wide text-slate-400">
              Item Reported By
            </p>

            <p className="mt-1 font-semibold text-slate-700">
              {
                claim.itemOwnerName
              }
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
              {
                claim.adminMessage
              }
            </p>
          </div>
        )}

        {/* STATUS MESSAGE */}
        <StatusMessage
          status={status}
          itemReturned={
            isReturned
          }
        />
      </div>
    </article>
  );
}

// =====================================================
// STATUS BADGE
// =====================================================
function StatusBadge({
  status,
  itemReturned,
}) {
  if (itemReturned) {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-100 px-3 py-1 text-xs font-bold text-blue-700 sm:text-sm">
        <PackageCheck
          size={15}
        />

        Returned
      </span>
    );
  }

  if (
    status === "approved"
  ) {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full bg-green-100 px-3 py-1 text-xs font-bold text-green-700 sm:text-sm">
        <CheckCircle2
          size={15}
        />

        Approved
      </span>
    );
  }

  if (
    status === "rejected"
  ) {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full bg-red-100 px-3 py-1 text-xs font-bold text-red-600 sm:text-sm">
        <XCircle
          size={15}
        />

        Rejected
      </span>
    );
  }

  return (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-100 px-3 py-1 text-xs font-bold text-amber-700 sm:text-sm">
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
              This item has been
              successfully returned
              to you. The recovery
              process is complete.
            </p>
          </div>
        </div>
      </div>
    );
  }

  if (
    status === "approved"
  ) {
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
              Your ownership claim
              has been approved. The
              item is waiting to be
              returned to you.
            </p>
          </div>
        </div>
      </div>
    );
  }

  if (
    status === "rejected"
  ) {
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
              This ownership claim
              was not approved.
            </p>
          </div>
        </div>
      </div>
    );
  }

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
            Your claim is
            currently pending
            verification.
          </p>
        </div>
      </div>
    </div>
  );
}

// =====================================================
// EMPTY
// =====================================================
function EmptyClaims() {
  return (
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

      <p className="mx-auto mt-2 max-w-md leading-7 text-slate-500">
        You haven't submitted
        any item claims yet.
        Browse found items and
        submit a claim if you
        recognize something that
        belongs to you.
      </p>

      <Link
        to="/found"
        className="mt-6 inline-flex items-center gap-2 rounded-xl bg-blue-600 px-6 py-3 font-semibold text-white transition hover:bg-blue-700"
      >
        Browse Found Items

        <ArrowRight
          size={18}
        />
      </Link>
    </div>
  );
}

// =====================================================
// DATE
// =====================================================
function formatClaimDate(
  timestamp
) {
  if (!timestamp) {
    return "Just now";
  }

  try {
    const date =
      timestamp.toDate?.() ||
      new Date(
        getTimestampMilliseconds(
          timestamp
        )
      );

    return date.toLocaleString(
      "en-US",
      {
        month: "short",
        day: "numeric",
        year: "numeric",
        hour: "numeric",
        minute: "2-digit",
      }
    );
  } catch {
    return "-";
  }
}

// =====================================================
// SHORT CLAIM ID
// =====================================================
function shortClaimId(id) {
  if (!id) return "-";

  if (id.length <= 10) {
    return id;
  }

  return `${id.slice(
    0,
    6
  )}...${id.slice(-4)}`;
}

// =====================================================
// TIMESTAMP
// =====================================================
function getTimestampMilliseconds(
  timestamp
) {
  if (!timestamp) {
    return 0;
  }

  if (
    typeof timestamp.toMillis ===
    "function"
  ) {
    return timestamp.toMillis();
  }

  if (
    typeof timestamp.seconds ===
    "number"
  ) {
    return (
      timestamp.seconds *
      1000
    );
  }

  return 0;
}

export default MyClaims;