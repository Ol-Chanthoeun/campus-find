// src/admin/AdminDashboard.jsx

import { useEffect, useState } from "react";

import {
  collection,
  getDocs,
} from "firebase/firestore";

import {
  Users,
  PackageSearch,
  SearchCheck,
  Handshake,
  RotateCcw,
} from "lucide-react";

import { db } from "../firebase/firebase";

function AdminDashboard() {
  const [stats, setStats] = useState({
    totalUsers: 0,
    lostItems: 0,
    foundItems: 0,
    pendingClaims: 0,
    returnedItems: 0,
  });

  const [recentItems, setRecentItems] = useState([]);
  const [recentClaims, setRecentClaims] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setLoading(true);
        setError("");

        // ================= USERS =================
        const usersSnapshot = await getDocs(
          collection(db, "users")
        );

        const users = usersSnapshot.docs.map((userDoc) => ({
          id: userDoc.id,
          ...userDoc.data(),
        }));

        // ================= ITEMS =================
        const itemsSnapshot = await getDocs(
          collection(db, "items")
        );

        const items = itemsSnapshot.docs.map((itemDoc) => ({
          id: itemDoc.id,
          ...itemDoc.data(),
        }));

        // ================= CLAIMS =================
        const claimsSnapshot = await getDocs(
          collection(db, "claims")
        );

        const claims = claimsSnapshot.docs.map((claimDoc) => ({
          id: claimDoc.id,
          ...claimDoc.data(),
        }));

        // ================= COUNTS =================
        const lostItems = items.filter(
          (item) => item.type === "lost"
        );

        const foundItems = items.filter(
          (item) => item.type === "found"
        );

        const pendingClaims = claims.filter(
          (claim) => claim.status === "pending"
        );

        const returnedItems = items.filter(
          (item) => item.status === "returned"
        );

        setStats({
          totalUsers: users.length,
          lostItems: lostItems.length,
          foundItems: foundItems.length,
          pendingClaims: pendingClaims.length,
          returnedItems: returnedItems.length,
        });

        // ================= RECENT ITEMS =================
        const sortedItems = [...items].sort((a, b) => {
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

        setRecentItems(
          sortedItems.slice(0, 5)
        );

        // ================= RECENT CLAIMS =================
        const sortedClaims = [...claims].sort((a, b) => {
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

        setRecentClaims(
          sortedClaims.slice(0, 5)
        );
      } catch (err) {
        console.error(
          "Admin dashboard error:",
          err
        );

        setError(
          "Failed to load dashboard data."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  if (loading) {
    return (
      <div className="py-20 text-center text-slate-500">
        Loading dashboard...
      </div>
    );
  }

  const statCards = [
    {
      title: "Total Users",
      value: stats.totalUsers,
      icon: <Users size={24} />,
    },
    {
      title: "Lost Items",
      value: stats.lostItems,
      icon: <PackageSearch size={24} />,
    },
    {
      title: "Found Items",
      value: stats.foundItems,
      icon: <SearchCheck size={24} />,
    },
    {
      title: "Pending Claims",
      value: stats.pendingClaims,
      icon: <Handshake size={24} />,
    },
    {
      title: "Returned Items",
      value: stats.returnedItems,
      icon: <RotateCcw size={24} />,
    },
  ];

  return (
    <div>
      {/* ================= HEADER ================= */}
      <div className="mb-8">
        <p className="font-semibold text-blue-600">
          Overview
        </p>

        <h1 className="mt-1 text-3xl font-bold text-slate-900">
          Admin Dashboard
        </h1>

        <p className="mt-2 text-slate-500">
          Monitor CampusFind users, reports,
          claims, and returned items.
        </p>
      </div>

      {/* ================= ERROR ================= */}
      {error && (
        <div className="mb-6 rounded-xl border border-red-200 bg-red-50 p-4 text-red-600">
          {error}
        </div>
      )}

      {/* ================= STATS ================= */}
      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-5">
        {statCards.map((stat) => (
          <div
            key={stat.title}
            className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
          >
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
              {stat.icon}
            </div>

            <p className="mt-5 text-3xl font-bold text-slate-900">
              {stat.value}
            </p>

            <p className="mt-1 text-sm font-medium text-slate-500">
              {stat.title}
            </p>
          </div>
        ))}
      </div>

      {/* ================= MAIN GRID ================= */}
      <div className="mt-8 grid gap-6 xl:grid-cols-2">
        {/* ================= RECENT ITEMS ================= */}
        <div className="rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="border-b border-slate-200 p-5">
            <h2 className="text-lg font-bold text-slate-900">
              Recent Item Reports
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Latest lost and found reports.
            </p>
          </div>

          {recentItems.length === 0 ? (
            <div className="p-10 text-center text-slate-400">
              No item reports yet.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 text-slate-500">
                  <tr>
                    <th className="px-5 py-3 font-semibold">
                      Item
                    </th>

                    <th className="px-5 py-3 font-semibold">
                      Type
                    </th>

                    <th className="px-5 py-3 font-semibold">
                      User
                    </th>

                    <th className="px-5 py-3 font-semibold">
                      Date
                    </th>
                  </tr>
                </thead>

                <tbody>
                  {recentItems.map((item) => (
                    <tr
                      key={item.id}
                      className="border-t border-slate-100"
                    >
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          {item.imageUrl ? (
                            <img
                              src={item.imageUrl}
                              alt={item.title}
                              className="h-10 w-10 rounded-lg object-cover"
                            />
                          ) : (
                            <div className="h-10 w-10 rounded-lg bg-slate-100" />
                          )}

                          <div>
                            <p className="font-semibold text-slate-800">
                              {item.title || "Item"}
                            </p>

                            <p className="text-xs text-slate-400">
                              {item.category || "-"}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="px-5 py-4">
                        <span
                          className={`rounded-full px-2.5 py-1 text-xs font-bold ${
                            item.type === "lost"
                              ? "bg-red-100 text-red-600"
                              : "bg-green-100 text-green-600"
                          }`}
                        >
                          {item.type === "lost"
                            ? "Lost"
                            : "Found"}
                        </span>
                      </td>

                      <td className="px-5 py-4 text-slate-500">
                        {item.userName || "User"}
                      </td>

                      <td className="px-5 py-4 text-slate-500">
                        {item.date || "-"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* ================= RECENT CLAIMS ================= */}
        <div className="rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="border-b border-slate-200 p-5">
            <h2 className="text-lg font-bold text-slate-900">
              Recent Claims
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Latest ownership claim requests.
            </p>
          </div>

          {recentClaims.length === 0 ? (
            <div className="p-10 text-center text-slate-400">
              No claims yet.
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {recentClaims.map((claim) => (
                <div
                  key={claim.id}
                  className="flex items-center justify-between gap-4 p-5"
                >
                  <div className="min-w-0">
                    <p className="truncate font-semibold text-slate-800">
                      {claim.itemTitle || "Item"}
                    </p>

                    <p className="mt-1 truncate text-sm text-slate-500">
                      Claimed by{" "}
                      {claim.claimantName || "User"}
                    </p>
                  </div>

                  <ClaimStatus
                    status={claim.status}
                  />
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function ClaimStatus({ status }) {
  if (status === "approved") {
    return (
      <span className="shrink-0 rounded-full bg-green-100 px-3 py-1 text-xs font-bold text-green-700">
        Approved
      </span>
    );
  }

  if (status === "rejected") {
    return (
      <span className="shrink-0 rounded-full bg-red-100 px-3 py-1 text-xs font-bold text-red-600">
        Rejected
      </span>
    );
  }

  return (
    <span className="shrink-0 rounded-full bg-amber-100 px-3 py-1 text-xs font-bold text-amber-700">
      Pending
    </span>
  );
}

export default AdminDashboard;