// src/admin/ManageClaims.jsx

import {
  useEffect,
  useMemo,
  useState,
} from "react";

import { Link } from "react-router-dom";

import {
  collection,
  doc,
  getDocs,
  updateDoc,
  writeBatch,
} from "firebase/firestore";

import {
  Search,
  Eye,
  CheckCircle2,
  XCircle,
  Clock,
  Filter,
  PackageCheck,
  X,
  Mail,
  User,
} from "lucide-react";

import { db } from "../firebase/firebase";
import ConfirmModal from "../components/ConfirmModal";

function ManageClaims() {
  const [claims, setClaims] =
    useState([]);

  const [search, setSearch] =
    useState("");

  const [
    statusFilter,
    setStatusFilter,
  ] = useState("all");

  const [
    selectedClaim,
    setSelectedClaim,
  ] = useState(null);

  const [
    updatingId,
    setUpdatingId,
  ] = useState(null);

  const [loading, setLoading] =
    useState(true);

  const [error, setError] =
    useState("");

  const [
    confirmAction,
    setConfirmAction,
  ] = useState({
    open: false,
    type: "",
    claim: null,
  });

  // =====================================================
  // FETCH
  // =====================================================
  useEffect(() => {
    const fetchClaims = async () => {
      try {
        setLoading(true);

        const snapshot = await getDocs(
          collection(db, "claims")
        );

        const data = snapshot.docs.map(
          (claimDoc) => ({
            id: claimDoc.id,
            ...claimDoc.data(),
          })
        );

        data.sort((a, b) => {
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

        setClaims(data);
      } catch (err) {
        console.error(
          "Fetch claims error:",
          err
        );

        setError(
          "Failed to load claims."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchClaims();
  }, []);

  // =====================================================
  // UNIQUE
  // =====================================================
  const uniqueClaims =
    useMemo(() => {
      const seen = new Set();

      return claims.filter(
        (claim) => {
          const key =
            `${claim.itemId || "item"}_${
              claim.claimantId ||
              claim.claimantEmail ||
              claim.id
            }`;

          if (seen.has(key)) {
            return false;
          }

          seen.add(key);

          return true;
        }
      );
    }, [claims]);

  // =====================================================
  // FILTER
  // =====================================================
  const filteredClaims =
    uniqueClaims.filter(
      (claim) => {
        const keyword =
          search
            .trim()
            .toLowerCase();

        const matchesSearch =
          !keyword ||
          claim.itemTitle
            ?.toLowerCase()
            .includes(keyword) ||
          claim.claimantName
            ?.toLowerCase()
            .includes(keyword) ||
          claim.claimantEmail
            ?.toLowerCase()
            .includes(keyword) ||
          claim.message
            ?.toLowerCase()
            .includes(keyword) ||
          claim.proof
            ?.toLowerCase()
            .includes(keyword);

        const currentStatus =
          claim.status ||
          "pending";

        return (
          matchesSearch &&
          (statusFilter === "all" ||
            currentStatus ===
              statusFilter)
        );
      }
    );

  const askAction = (
    type,
    claim
  ) => {
    setConfirmAction({
      open: true,
      type,
      claim,
    });
  };

  // =====================================================
  // EXECUTE
  // =====================================================
  const executeAction =
    async () => {
      const claim =
        confirmAction.claim;

      if (!claim) return;

      try {
        setUpdatingId(claim.id);

        if (
          confirmAction.type ===
          "approve"
        ) {
          const batch =
            writeBatch(db);

          batch.update(
            doc(
              db,
              "claims",
              claim.id
            ),
            {
              status:
                "approved",
            }
          );

          if (claim.itemId) {
            batch.update(
              doc(
                db,
                "items",
                claim.itemId
              ),
              {
                status:
                  "claimed",

                approvedClaimId:
                  claim.id,

                approvedClaimantId:
                  claim.claimantId ||
                  "",

                approvedClaimantName:
                  claim.claimantName ||
                  "",
              }
            );
          }

          claims.forEach(
            (otherClaim) => {
              if (
                otherClaim.itemId ===
                  claim.itemId &&
                otherClaim.id !==
                  claim.id &&
                otherClaim.status ===
                  "pending"
              ) {
                batch.update(
                  doc(
                    db,
                    "claims",
                    otherClaim.id
                  ),
                  {
                    status:
                      "rejected",
                  }
                );
              }
            }
          );

          await batch.commit();

          setClaims((prev) =>
            prev.map((item) => {
              if (
                item.id ===
                claim.id
              ) {
                return {
                  ...item,
                  status:
                    "approved",
                };
              }

              if (
                item.itemId ===
                  claim.itemId &&
                item.id !==
                  claim.id &&
                item.status ===
                  "pending"
              ) {
                return {
                  ...item,
                  status:
                    "rejected",
                };
              }

              return item;
            })
          );
        }

        if (
          confirmAction.type ===
          "reject"
        ) {
          await updateDoc(
            doc(
              db,
              "claims",
              claim.id
            ),
            {
              status:
                "rejected",
            }
          );

          setClaims((prev) =>
            prev.map((item) =>
              item.id === claim.id
                ? {
                    ...item,
                    status:
                      "rejected",
                  }
                : item
            )
          );
        }

        if (
          confirmAction.type ===
          "returned"
        ) {
          const batch =
            writeBatch(db);

          batch.update(
            doc(
              db,
              "items",
              claim.itemId
            ),
            {
              status:
                "returned",
            }
          );

          batch.update(
            doc(
              db,
              "claims",
              claim.id
            ),
            {
              itemReturned:
                true,
            }
          );

          await batch.commit();

          setClaims((prev) =>
            prev.map((item) =>
              item.id === claim.id
                ? {
                    ...item,
                    itemReturned:
                      true,
                  }
                : item
            )
          );
        }

        setConfirmAction({
          open: false,
          type: "",
          claim: null,
        });
      } catch (err) {
        console.error(err);
        alert("Action failed.");
      } finally {
        setUpdatingId(null);
      }
    };

  const totalClaims =
    uniqueClaims.length;

  const pendingClaims =
    uniqueClaims.filter(
      (claim) =>
        (claim.status ||
          "pending") ===
        "pending"
    ).length;

  const approvedClaims =
    uniqueClaims.filter(
      (claim) =>
        claim.status ===
        "approved"
    ).length;

  const rejectedClaims =
    uniqueClaims.filter(
      (claim) =>
        claim.status ===
        "rejected"
    ).length;

  if (loading) {
    return (
      <div className="py-20 text-center">
        Loading claims...
      </div>
    );
  }

  return (
    <>
      <div className="min-w-0">
        {/* HEADER */}
        <div className="mb-6 sm:mb-8">
          <p className="text-sm font-semibold text-blue-600 sm:text-base">
            Claim Management
          </p>

          <h1 className="mt-1 text-2xl font-bold sm:text-3xl">
            Manage Claims
          </h1>

          <p className="mt-2 text-sm text-slate-500 sm:text-base">
            Review claims and verify ownership.
          </p>
        </div>

        {error && (
          <div className="mb-5 rounded-xl bg-red-50 p-4 text-red-600">
            {error}
          </div>
        )}

        {/* STATS */}
        <div className="mb-6 grid grid-cols-2 gap-3 xl:grid-cols-4">
          <Summary
            title="Total"
            value={totalClaims}
          />

          <Summary
            title="Pending"
            value={pendingClaims}
          />

          <Summary
            title="Approved"
            value={approvedClaims}
          />

          <Summary
            title="Rejected"
            value={rejectedClaims}
          />
        </div>

        {/* MAIN */}
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          {/* FILTER */}
          <div className="border-b border-slate-200 p-4 sm:p-5">
            <div className="mb-4 flex items-center gap-2">
              <Filter
                size={18}
                className="text-blue-600"
              />

              <h2 className="font-bold">
                Search & Filter
              </h2>
            </div>

            <div className="grid gap-3 lg:grid-cols-[2fr_1fr_auto]">
              <div className="flex items-center rounded-xl border border-slate-300 px-3">
                <Search
                  size={18}
                  className="text-slate-400"
                />

                <input
                  value={search}
                  onChange={(e) =>
                    setSearch(
                      e.target.value
                    )
                  }
                  placeholder="Search claims..."
                  className="w-full px-3 py-3 text-sm outline-none"
                />
              </div>

              <select
                value={statusFilter}
                onChange={(e) =>
                  setStatusFilter(
                    e.target.value
                  )
                }
                className="rounded-xl border border-slate-300 px-3 py-3 text-sm"
              >
                <option value="all">
                  All Status
                </option>

                <option value="pending">
                  Pending
                </option>

                <option value="approved">
                  Approved
                </option>

                <option value="rejected">
                  Rejected
                </option>
              </select>

              <button
                type="button"
                onClick={() => {
                  setSearch("");
                  setStatusFilter(
                    "all"
                  );
                }}
                className="rounded-xl border border-slate-300 px-5 py-3 text-sm font-semibold"
              >
                Clear
              </button>
            </div>
          </div>

          {/* MOBILE */}
          <div className="divide-y divide-slate-100 md:hidden">
            {filteredClaims.map((claim) => (
              <article
                key={claim.id}
                className="p-4"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <h3 className="font-bold text-slate-900">
                      {claim.itemTitle ||
                        "Item"}
                    </h3>

                    <Link
                      to={`/items/${claim.itemId}`}
                      className="mt-1 inline-flex items-center gap-1 text-xs font-semibold text-blue-600"
                    >
                      <Eye size={13} />
                      View Item
                    </Link>
                  </div>

                  <ClaimStatus
                    status={
                      claim.status ||
                      "pending"
                    }
                    itemReturned={
                      claim.itemReturned
                    }
                  />
                </div>

                <div className="mt-4 rounded-xl bg-slate-50 p-3">
                  <div className="flex items-center gap-2">
                    <User
                      size={16}
                      className="text-slate-400"
                    />

                    <div className="min-w-0">
                      <p className="font-semibold text-slate-700">
                        {claim.claimantName ||
                          "User"}
                      </p>

                      <p className="truncate text-xs text-slate-400">
                        {claim.claimantEmail ||
                          "-"}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="mt-4">
                  <p className="text-xs font-bold uppercase text-slate-400">
                    Message
                  </p>

                  <p className="mt-1 line-clamp-2 text-sm leading-6 text-slate-600">
                    {claim.message || "-"}
                  </p>
                </div>

                <div className="mt-3">
                  <p className="text-xs font-bold uppercase text-slate-400">
                    Proof
                  </p>

                  <p className="mt-1 line-clamp-2 text-sm leading-6 text-slate-600">
                    {claim.proof || "-"}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() =>
                    setSelectedClaim(
                      claim
                    )
                  }
                  className="mt-3 inline-flex items-center gap-1 text-sm font-semibold text-blue-600"
                >
                  <Eye size={15} />
                  View Full Details
                </button>

                <div className="mt-4">
                  <ClaimActions
                    claim={claim}
                    updatingId={
                      updatingId
                    }
                    askAction={
                      askAction
                    }
                  />
                </div>
              </article>
            ))}
          </div>

          {/* DESKTOP */}
          <div className="hidden overflow-x-auto md:block">
            <table className="w-full min-w-[1100px] text-left text-sm">
              <thead className="bg-slate-50 text-slate-500">
                <tr>
                  <th className="px-5 py-4">
                    Item
                  </th>

                  <th className="px-5 py-4">
                    Claimant
                  </th>

                  <th className="px-5 py-4">
                    Message
                  </th>

                  <th className="px-5 py-4">
                    Proof
                  </th>

                  <th className="px-5 py-4">
                    Status
                  </th>

                  <th className="px-5 py-4 text-center">
                    Actions
                  </th>
                </tr>
              </thead>

              <tbody>
                {filteredClaims.map(
                  (claim) => (
                    <tr
                      key={claim.id}
                      className="border-t border-slate-100 align-top"
                    >
                      <td className="px-5 py-5">
                        <p className="font-semibold">
                          {claim.itemTitle}
                        </p>

                        <Link
                          to={`/items/${claim.itemId}`}
                          className="mt-2 inline-flex items-center gap-1 text-xs text-blue-600"
                        >
                          <Eye size={13} />
                          View Item
                        </Link>
                      </td>

                      <td className="px-5 py-5">
                        <p className="font-semibold">
                          {claim.claimantName}
                        </p>

                        <p className="text-xs text-slate-400">
                          {claim.claimantEmail}
                        </p>
                      </td>

                      <td className="max-w-[230px] px-5 py-5">
                        <p className="line-clamp-2 text-slate-500">
                          {claim.message}
                        </p>
                      </td>

                      <td className="max-w-[230px] px-5 py-5">
                        <p className="line-clamp-2 text-slate-500">
                          {claim.proof}
                        </p>

                        <button
                          type="button"
                          onClick={() =>
                            setSelectedClaim(
                              claim
                            )
                          }
                          className="mt-2 text-xs font-semibold text-blue-600"
                        >
                          View Details
                        </button>
                      </td>

                      <td className="px-5 py-5">
                        <ClaimStatus
                          status={
                            claim.status ||
                            "pending"
                          }
                          itemReturned={
                            claim.itemReturned
                          }
                        />
                      </td>

                      <td className="px-5 py-5">
                        <ClaimActions
                          claim={claim}
                          updatingId={
                            updatingId
                          }
                          askAction={
                            askAction
                          }
                        />
                      </td>
                    </tr>
                  )
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {selectedClaim && (
        <ClaimDetailsModal
          claim={selectedClaim}
          onClose={() =>
            setSelectedClaim(null)
          }
        />
      )}

      <ConfirmModal
        open={confirmAction.open}
        type={
          confirmAction.type ===
          "approve"
            ? "success"
            : confirmAction.type ===
                "reject"
              ? "reject"
              : "default"
        }
        title={
          confirmAction.type ===
          "approve"
            ? "Approve Claim?"
            : confirmAction.type ===
                "reject"
              ? "Reject Claim?"
              : "Mark Returned?"
        }
        message={
          confirmAction.type ===
          "approve"
            ? `Approve "${confirmAction.claim?.itemTitle || "this item"}" claim?`
            : confirmAction.type ===
                "reject"
              ? `Reject claim from ${confirmAction.claim?.claimantName || "this user"}?`
              : `Confirm this item has been returned to its owner.`
        }
        confirmText={
          confirmAction.type ===
          "approve"
            ? "Approve"
            : confirmAction.type ===
                "reject"
              ? "Reject"
              : "Mark Returned"
        }
        loading={
          updatingId ===
          confirmAction.claim?.id
        }
        onClose={() => {
          if (!updatingId) {
            setConfirmAction({
              open: false,
              type: "",
              claim: null,
            });
          }
        }}
        onConfirm={executeAction}
      />
    </>
  );
}

function ClaimActions({
  claim,
  updatingId,
  askAction,
}) {
  const status =
    claim.status || "pending";

  const loading =
    updatingId === claim.id;

  if (claim.itemReturned) {
    return (
      <span className="inline-flex rounded-full bg-green-100 px-3 py-2 text-xs font-bold text-green-700">
        Completed
      </span>
    );
  }

  if (status === "pending") {
    return (
      <div className="grid grid-cols-2 gap-2 md:flex md:justify-center">
        <button
          type="button"
          disabled={loading}
          onClick={() =>
            askAction(
              "approve",
              claim
            )
          }
          className="rounded-xl bg-green-50 px-3 py-2.5 text-sm font-semibold text-green-600"
        >
          Approve
        </button>

        <button
          type="button"
          disabled={loading}
          onClick={() =>
            askAction(
              "reject",
              claim
            )
          }
          className="rounded-xl bg-red-50 px-3 py-2.5 text-sm font-semibold text-red-600"
        >
          Reject
        </button>
      </div>
    );
  }

  if (status === "approved") {
    return (
      <button
        type="button"
        disabled={loading}
        onClick={() =>
          askAction(
            "returned",
            claim
          )
        }
        className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white md:w-auto"
      >
        <PackageCheck size={16} />
        Mark Returned
      </button>
    );
  }

  return (
    <span className="text-sm text-slate-400">
      Rejected
    </span>
  );
}

function ClaimStatus({
  status,
  itemReturned,
}) {
  if (itemReturned) {
    return (
      <span className="whitespace-nowrap rounded-full bg-blue-100 px-2.5 py-1 text-xs font-bold text-blue-700">
        Returned
      </span>
    );
  }

  if (status === "approved") {
    return (
      <span className="whitespace-nowrap rounded-full bg-green-100 px-2.5 py-1 text-xs font-bold text-green-700">
        Approved
      </span>
    );
  }

  if (status === "rejected") {
    return (
      <span className="whitespace-nowrap rounded-full bg-red-100 px-2.5 py-1 text-xs font-bold text-red-600">
        Rejected
      </span>
    );
  }

  return (
    <span className="whitespace-nowrap rounded-full bg-amber-100 px-2.5 py-1 text-xs font-bold text-amber-700">
      Pending
    </span>
  );
}

function ClaimDetailsModal({
  claim,
  onClose,
}) {
  return (
    <div className="fixed inset-0 z-[150] flex items-center justify-center bg-slate-950/50 p-3 backdrop-blur-sm sm:p-4">
      <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white shadow-2xl sm:rounded-3xl">
        <div className="flex items-center justify-between border-b p-4 sm:p-6">
          <div className="min-w-0">
            <p className="text-sm font-semibold text-blue-600">
              Claim Details
            </p>

            <h2 className="truncate text-xl font-bold sm:text-2xl">
              {claim.itemTitle}
            </h2>
          </div>

          <button
            onClick={onClose}
            className="rounded-xl p-2 hover:bg-slate-100"
          >
            <X size={20} />
          </button>
        </div>

        <div className="p-4 sm:p-6">
          <div className="rounded-xl bg-slate-50 p-4">
            <p className="font-semibold">
              {claim.claimantName}
            </p>

            <p className="mt-1 flex items-center gap-2 text-sm text-slate-500">
              <Mail size={15} />
              {claim.claimantEmail}
            </p>
          </div>

          <div className="mt-4 rounded-xl border p-4">
            <h3 className="font-bold">
              Message
            </h3>

            <p className="mt-3 whitespace-pre-line text-sm leading-7 text-slate-600">
              {claim.message || "-"}
            </p>
          </div>

          <div className="mt-4 rounded-xl border p-4">
            <h3 className="font-bold">
              Proof of Ownership
            </h3>

            <p className="mt-3 whitespace-pre-line text-sm leading-7 text-slate-600">
              {claim.proof || "-"}
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="mt-5 w-full rounded-xl border px-5 py-3 font-semibold sm:w-auto"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}

function Summary({
  title,
  value,
}) {
  return (
    <div className="rounded-2xl border bg-white p-4 shadow-sm sm:p-5">
      <p className="text-2xl font-bold">
        {value}
      </p>

      <p className="mt-1 text-xs text-slate-500 sm:text-sm">
        {title}
      </p>
    </div>
  );
}

export default ManageClaims;