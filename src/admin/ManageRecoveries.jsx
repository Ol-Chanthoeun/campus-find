// src/admin/ManageRecoveries.jsx

import {
  useEffect,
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
  PackageCheck,
  User,
  Mail,
} from "lucide-react";

import { db } from "../firebase/firebase";
import ConfirmModal from "../components/ConfirmModal";

function ManageRecoveries() {
  const [
    recoveries,
    setRecoveries,
  ] = useState([]);

  const [search, setSearch] =
    useState("");

  const [
    statusFilter,
    setStatusFilter,
  ] = useState("all");

  const [loading, setLoading] =
    useState(true);

  const [
    updatingId,
    setUpdatingId,
  ] = useState(null);

  const [
    confirmAction,
    setConfirmAction,
  ] = useState({
    open: false,
    type: "",
    recovery: null,
  });

  // =====================================================
  // FETCH
  // =====================================================
  useEffect(() => {
    const fetchData = async () => {
      try {
        const snapshot =
          await getDocs(
            collection(
              db,
              "recoveries"
            )
          );

        const data =
          snapshot.docs.map(
            (docItem) => ({
              id: docItem.id,
              ...docItem.data(),
            })
          );

        setRecoveries(data);
      } catch (err) {
        console.error(
          "Recoveries error:",
          err
        );
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  // =====================================================
  // FILTER
  // =====================================================
  const filtered =
    recoveries.filter(
      (recovery) => {
        const keyword =
          search
            .trim()
            .toLowerCase();

        const matchesSearch =
          !keyword ||
          recovery.itemTitle
            ?.toLowerCase()
            .includes(keyword) ||
          recovery.finderName
            ?.toLowerCase()
            .includes(keyword) ||
          recovery.itemOwnerName
            ?.toLowerCase()
            .includes(keyword);

        const matchesStatus =
          statusFilter === "all" ||
          recovery.status ===
            statusFilter;

        return (
          matchesSearch &&
          matchesStatus
        );
      }
    );

  const askAction = (
    type,
    recovery
  ) => {
    setConfirmAction({
      open: true,
      type,
      recovery,
    });
  };

  const executeAction =
    async () => {
      const recovery =
        confirmAction.recovery;

      if (!recovery) return;

      try {
        setUpdatingId(
          recovery.id
        );

        if (
          confirmAction.type ===
          "approve"
        ) {
          const batch =
            writeBatch(db);

          batch.update(
            doc(
              db,
              "recoveries",
              recovery.id
            ),
            {
              status:
                "approved",
            }
          );

          batch.update(
            doc(
              db,
              "items",
              recovery.itemId
            ),
            {
              status:
                "claimed",

              approvedRecoveryId:
                recovery.id,

              approvedFinderId:
                recovery.finderId ||
                "",
            }
          );

          await batch.commit();

          setRecoveries((prev) =>
            prev.map((item) =>
              item.id === recovery.id
                ? {
                    ...item,
                    status:
                      "approved",
                  }
                : item
            )
          );
        }

        if (
          confirmAction.type ===
          "reject"
        ) {
          await updateDoc(
            doc(
              db,
              "recoveries",
              recovery.id
            ),
            {
              status:
                "rejected",
            }
          );

          setRecoveries((prev) =>
            prev.map((item) =>
              item.id === recovery.id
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
              recovery.itemId
            ),
            {
              status:
                "returned",
            }
          );

          batch.update(
            doc(
              db,
              "recoveries",
              recovery.id
            ),
            {
              itemReturned:
                true,
            }
          );

          await batch.commit();

          setRecoveries((prev) =>
            prev.map((item) =>
              item.id === recovery.id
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
          recovery: null,
        });
      } catch (err) {
        console.error(err);
        alert("Action failed.");
      } finally {
        setUpdatingId(null);
      }
    };

  const total =
    recoveries.length;

  const pending =
    recoveries.filter(
      (r) =>
        r.status === "pending"
    ).length;

  const approved =
    recoveries.filter(
      (r) =>
        r.status === "approved"
    ).length;

  const rejected =
    recoveries.filter(
      (r) =>
        r.status === "rejected"
    ).length;

  if (loading) {
    return (
      <div className="py-20 text-center">
        Loading recoveries...
      </div>
    );
  }

  return (
    <>
      <div className="min-w-0">
        {/* HEADER */}
        <div className="mb-6 sm:mb-8">
          <p className="text-sm font-semibold text-green-600 sm:text-base">
            Recovery Management
          </p>

          <h1 className="mt-1 text-2xl font-bold sm:text-3xl">
            Manage Recoveries
          </h1>

          <p className="mt-2 text-sm text-slate-500 sm:text-base">
            Review users who found reported lost items.
          </p>
        </div>

        {/* STATS */}
        <div className="mb-6 grid grid-cols-2 gap-3 xl:grid-cols-4">
          <Summary
            title="Total"
            value={total}
          />

          <Summary
            title="Pending"
            value={pending}
          />

          <Summary
            title="Approved"
            value={approved}
          />

          <Summary
            title="Rejected"
            value={rejected}
          />
        </div>

        {/* MAIN */}
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          {/* FILTER */}
          <div className="grid gap-3 border-b border-slate-200 p-4 sm:p-5 md:grid-cols-[2fr_1fr_auto]">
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
                placeholder="Search recovery..."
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
                setStatusFilter("all");
              }}
              className="rounded-xl border border-slate-300 px-5 py-3 text-sm font-semibold"
            >
              Clear
            </button>
          </div>

          {/* MOBILE */}
          <div className="divide-y divide-slate-100 md:hidden">
            {filtered.map(
              (recovery) => (
                <article
                  key={recovery.id}
                  className="p-4"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <h3 className="font-bold text-slate-900">
                        {recovery.itemTitle ||
                          "Lost Item"}
                      </h3>

                      <Link
                        to={`/items/${recovery.itemId}`}
                        className="mt-1 inline-flex items-center gap-1 text-xs font-semibold text-blue-600"
                      >
                        <Eye size={13} />
                        View Item
                      </Link>
                    </div>

                    <RecoveryStatus
                      recovery={
                        recovery
                      }
                    />
                  </div>

                  {/* FINDER */}
                  <div className="mt-4 rounded-xl bg-slate-50 p-3">
                    <p className="text-xs font-bold uppercase text-slate-400">
                      Finder
                    </p>

                    <div className="mt-2 flex items-center gap-2">
                      <User
                        size={16}
                        className="text-slate-400"
                      />

                      <div className="min-w-0">
                        <p className="font-semibold text-slate-700">
                          {recovery.finderName ||
                            "User"}
                        </p>

                        <p className="truncate text-xs text-slate-400">
                          {recovery.finderEmail ||
                            "-"}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* OWNER */}
                  <div className="mt-3">
                    <p className="text-xs font-bold uppercase text-slate-400">
                      Owner
                    </p>

                    <p className="mt-1 text-sm font-semibold text-slate-700">
                      {recovery.itemOwnerName ||
                        "-"}
                    </p>
                  </div>

                  {/* MESSAGE */}
                  <div className="mt-3">
                    <p className="text-xs font-bold uppercase text-slate-400">
                      Message
                    </p>

                    <p className="mt-1 line-clamp-3 text-sm leading-6 text-slate-600">
                      {recovery.message ||
                        "-"}
                    </p>
                  </div>

                  {/* ACTIONS */}
                  <div className="mt-4">
                    <RecoveryActions
                      recovery={
                        recovery
                      }
                      updatingId={
                        updatingId
                      }
                      askAction={
                        askAction
                      }
                    />
                  </div>
                </article>
              )
            )}

            {filtered.length === 0 && (
              <div className="px-5 py-14 text-center text-slate-400">
                No recovery reports found.
              </div>
            )}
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
                    Finder
                  </th>

                  <th className="px-5 py-4">
                    Owner
                  </th>

                  <th className="px-5 py-4">
                    Message
                  </th>

                  <th className="px-5 py-4">
                    Status
                  </th>

                  <th className="px-5 py-4 text-right">
                    Actions
                  </th>
                </tr>
              </thead>

              <tbody>
                {filtered.map(
                  (recovery) => (
                    <tr
                      key={
                        recovery.id
                      }
                      className="border-t border-slate-100 align-top"
                    >
                      <td className="px-5 py-4">
                        <p className="font-semibold">
                          {recovery.itemTitle}
                        </p>

                        <Link
                          to={`/items/${recovery.itemId}`}
                          className="text-xs text-blue-600"
                        >
                          View Item
                        </Link>
                      </td>

                      <td className="px-5 py-4">
                        <p className="font-semibold">
                          {recovery.finderName}
                        </p>

                        <p className="text-xs text-slate-400">
                          {recovery.finderEmail}
                        </p>
                      </td>

                      <td className="px-5 py-4">
                        {recovery.itemOwnerName ||
                          "-"}
                      </td>

                      <td className="max-w-[300px] px-5 py-4">
                        <p className="line-clamp-3 text-slate-500">
                          {recovery.message}
                        </p>
                      </td>

                      <td className="px-5 py-4">
                        <RecoveryStatus
                          recovery={
                            recovery
                          }
                        />
                      </td>

                      <td className="px-5 py-4">
                        <RecoveryActions
                          recovery={
                            recovery
                          }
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
            ? "Approve Recovery?"
            : confirmAction.type ===
                "reject"
              ? "Reject Recovery?"
              : "Mark Item Returned?"
        }
        message={
          confirmAction.type ===
          "approve"
            ? `Confirm ${confirmAction.recovery?.finderName || "this user"} found "${confirmAction.recovery?.itemTitle || "this item"}".`
            : confirmAction.type ===
                "reject"
              ? "Reject this recovery report?"
              : "Confirm this item has been returned to its owner."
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
          confirmAction.recovery?.id
        }
        onClose={() => {
          if (!updatingId) {
            setConfirmAction({
              open: false,
              type: "",
              recovery: null,
            });
          }
        }}
        onConfirm={executeAction}
      />
    </>
  );
}

function RecoveryActions({
  recovery,
  updatingId,
  askAction,
}) {
  const loading =
    updatingId === recovery.id;

  if (recovery.itemReturned) {
    return (
      <span className="inline-flex rounded-full bg-green-100 px-3 py-2 text-xs font-bold text-green-700">
        Completed
      </span>
    );
  }

  if (
    recovery.status === "pending"
  ) {
    return (
      <div className="grid grid-cols-2 gap-2 md:flex md:justify-end">
        <button
          type="button"
          disabled={loading}
          onClick={() =>
            askAction(
              "approve",
              recovery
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
              recovery
            )
          }
          className="rounded-xl bg-red-50 px-3 py-2.5 text-sm font-semibold text-red-600"
        >
          Reject
        </button>
      </div>
    );
  }

  if (
    recovery.status === "approved"
  ) {
    return (
      <button
        type="button"
        disabled={loading}
        onClick={() =>
          askAction(
            "returned",
            recovery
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

function RecoveryStatus({
  recovery,
}) {
  if (recovery.itemReturned) {
    return (
      <span className="whitespace-nowrap rounded-full bg-blue-100 px-2.5 py-1 text-xs font-bold text-blue-700">
        Returned
      </span>
    );
  }

  if (
    recovery.status === "approved"
  ) {
    return (
      <span className="whitespace-nowrap rounded-full bg-green-100 px-2.5 py-1 text-xs font-bold text-green-700">
        Approved
      </span>
    );
  }

  if (
    recovery.status === "rejected"
  ) {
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

export default ManageRecoveries;