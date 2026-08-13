// src/admin/ManageUsers.jsx

import { useEffect, useState } from "react";

import {
  collection,
  doc,
  getDocs,
  updateDoc,
} from "firebase/firestore";

import {
  Search,
  Shield,
  UserRound,
  UserCog,
  X,
  AlertTriangle,
  Loader2,
  GraduationCap,
  CalendarDays,
  Mail,
  BadgeCheck,
} from "lucide-react";

import { db } from "../firebase/firebase";
import { useAuth } from "../context/AuthContext";

function ManageUsers() {
  const { currentUser } = useAuth();

  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);

  const [updatingId, setUpdatingId] =
    useState(null);

  const [roleModal, setRoleModal] =
    useState(null);

  // =====================================================
  // FETCH USERS
  // =====================================================

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        setLoading(true);

        const snapshot = await getDocs(
          collection(db, "users")
        );

        const data = snapshot.docs.map(
          (userDoc) => ({
            id: userDoc.id,
            ...userDoc.data(),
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

        setUsers(data);
      } catch (error) {
        console.error(
          "Fetch users error:",
          error
        );
      } finally {
        setLoading(false);
      }
    };

    fetchUsers();
  }, []);

  // =====================================================
  // SEARCH
  // =====================================================

  const filteredUsers = users.filter(
    (user) => {
      const keyword =
        search.trim().toLowerCase();

      if (!keyword) return true;

      return (
        user.name
          ?.toLowerCase()
          .includes(keyword) ||
        user.email
          ?.toLowerCase()
          .includes(keyword) ||
        user.studentId
          ?.toLowerCase()
          .includes(keyword) ||
        user.role
          ?.toLowerCase()
          .includes(keyword)
      );
    }
  );

  // =====================================================
  // OPEN ROLE MODAL
  // =====================================================

  const requestRoleChange = (
    user,
    newRole
  ) => {
    const oldRole =
      user.role || "user";

    if (oldRole === newRole) {
      return;
    }

    setRoleModal({
      user,
      oldRole,
      newRole,
    });
  };

  // =====================================================
  // CONFIRM ROLE CHANGE
  // =====================================================

  const confirmRoleChange = async () => {
    if (!roleModal) return;

    const {
      user,
      newRole,
    } = roleModal;

    try {
      setUpdatingId(user.id);

      await updateDoc(
        doc(db, "users", user.id),
        {
          role: newRole,
        }
      );

      setUsers((previousUsers) =>
        previousUsers.map((item) =>
          item.id === user.id
            ? {
                ...item,
                role: newRole,
              }
            : item
        )
      );

      setRoleModal(null);
    } catch (error) {
      console.error(
        "Update role error:",
        error
      );

      alert(
        "Failed to update role. Please check Firestore rules."
      );
    } finally {
      setUpdatingId(null);
    }
  };

  // =====================================================
  // COUNTS
  // =====================================================

  const totalUsers =
    users.length;

  const totalAdmins =
    users.filter(
      (user) =>
        user.role === "admin"
    ).length;

  const totalStudents =
    users.filter(
      (user) =>
        user.role !== "admin"
    ).length;

  // =====================================================
  // LOADING
  // =====================================================

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="text-center">
          <Loader2
            size={32}
            className="mx-auto animate-spin text-blue-600"
          />

          <p className="mt-3 text-sm text-slate-500">
            Loading users...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-w-0">
      {/* =================================================
          HEADER
      ================================================= */}

      <div className="mb-6 sm:mb-8">
        <p className="text-sm font-semibold text-blue-600 sm:text-base">
          User Management
        </p>

        <h1 className="mt-1 text-2xl font-bold text-slate-900 sm:text-3xl">
          Manage Users
        </h1>

        <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500 sm:text-base">
          View and manage CampusFind user
          accounts.
        </p>
      </div>

      {/* =================================================
          SUMMARY
      ================================================= */}

      <div
        className="
          mb-6
          grid grid-cols-1
          gap-3

          min-[420px]:grid-cols-3

          sm:gap-4
        "
      >
        <SummaryCard
          title="Total Users"
          value={totalUsers}
          icon={
            <UserRound
              size={21}
            />
          }
        />

        <SummaryCard
          title="Students"
          value={totalStudents}
          icon={
            <GraduationCap
              size={21}
            />
          }
        />

        <SummaryCard
          title="Admins"
          value={totalAdmins}
          icon={
            <Shield
              size={21}
            />
          }
        />
      </div>

      {/* =================================================
          MAIN CARD
      ================================================= */}

      <div
        className="
          min-w-0
          overflow-hidden
          rounded-2xl
          border border-slate-200
          bg-white
          shadow-sm
        "
      >
        {/* =================================================
            SEARCH HEADER
        ================================================= */}

        <div
          className="
            flex flex-col
            gap-4
            border-b border-slate-200
            p-4

            sm:p-5

            md:flex-row
            md:items-center
            md:justify-between
          "
        >
          <div>
            <h2 className="font-bold text-slate-900">
              All Users
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              {filteredUsers.length}{" "}
              {filteredUsers.length === 1
                ? "user"
                : "users"}{" "}
              shown
            </p>
          </div>

          {/* SEARCH */}

          <div
            className="
              flex w-full
              items-center
              rounded-xl
              border border-slate-300
              bg-white
              px-3

              focus-within:border-blue-500
              focus-within:ring-2
              focus-within:ring-blue-100

              md:w-80
            "
          >
            <Search
              size={18}
              className="shrink-0 text-slate-400"
            />

            <input
              type="text"
              placeholder="Search users..."
              value={search}
              onChange={(e) =>
                setSearch(
                  e.target.value
                )
              }
              className="
                min-w-0
                w-full
                bg-transparent
                px-3 py-3
                text-sm
                outline-none
                sm:text-base
              "
            />
          </div>
        </div>

        {/* =================================================
            MOBILE USER CARDS
            < md
        ================================================= */}

        <div className="divide-y divide-slate-100 md:hidden">
          {filteredUsers.map((user) => {
            const isCurrentUser =
              currentUser?.uid ===
              user.id;

            const role =
              user.role || "user";

            return (
              <article
                key={user.id}
                className="p-4"
              >
                {/* ================================
                    USER TOP
                ================================ */}

                <div className="flex min-w-0 items-start gap-3">
                  <UserAvatar
                    user={user}
                  />

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="truncate font-bold text-slate-900">
                        {user.name ||
                          "User"}
                      </h3>

                      {isCurrentUser && (
                        <span
                          className="
                            rounded-full
                            bg-blue-50
                            px-2 py-0.5
                            text-[10px]
                            font-bold
                            text-blue-600
                          "
                        >
                          You
                        </span>
                      )}
                    </div>

                    <div className="mt-1 flex min-w-0 items-center gap-1.5 text-xs text-slate-400">
                      <Mail
                        size={13}
                        className="shrink-0"
                      />

                      <span className="truncate">
                        {user.email ||
                          "-"}
                      </span>
                    </div>
                  </div>

                  <RoleBadge
                    role={role}
                  />
                </div>

                {/* ================================
                    USER DETAILS
                ================================ */}

                <div
                  className="
                    mt-4
                    grid grid-cols-2
                    gap-3
                    rounded-xl
                    bg-slate-50
                    p-3
                  "
                >
                  {/* STUDENT ID */}

                  <MobileInfo
                    icon={
                      <GraduationCap
                        size={15}
                      />
                    }
                    label="Student ID"
                    value={
                      user.studentId ||
                      "-"
                    }
                  />

                  {/* JOINED */}

                  <MobileInfo
                    icon={
                      <CalendarDays
                        size={15}
                      />
                    }
                    label="Joined"
                    value={formatDate(
                      user.createdAt
                    )}
                  />
                </div>

                {/* ================================
                    ACTION
                ================================ */}

                <div className="mt-4">
                  <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-400">
                    Account Role
                  </p>

                  <div className="flex items-center gap-2">
                    <UserCog
                      size={18}
                      className="shrink-0 text-slate-400"
                    />

                    <select
                      value={role}
                      disabled={
                        updatingId ===
                          user.id ||
                        isCurrentUser
                      }
                      onChange={(e) =>
                        requestRoleChange(
                          user,
                          e.target.value
                        )
                      }
                      className="
                        min-w-0
                        flex-1
                        rounded-xl
                        border border-slate-300
                        bg-white
                        px-3 py-2.5
                        text-sm
                        font-semibold
                        text-slate-700
                        outline-none
                        transition

                        focus:border-blue-500
                        focus:ring-2
                        focus:ring-blue-100

                        disabled:cursor-not-allowed
                        disabled:bg-slate-100
                        disabled:text-slate-400
                      "
                    >
                      <option value="user">
                        User
                      </option>

                      <option value="admin">
                        Admin
                      </option>
                    </select>
                  </div>

                  {isCurrentUser && (
                    <p className="mt-2 text-xs text-slate-400">
                      You cannot change your
                      own role here.
                    </p>
                  )}
                </div>
              </article>
            );
          })}

          {filteredUsers.length === 0 && (
            <EmptyUsers />
          )}
        </div>

        {/* =================================================
            DESKTOP / TABLET TABLE
            >= md
        ================================================= */}

        <div className="hidden overflow-x-auto md:block">
          <table className="w-full min-w-[900px] text-left text-sm">
            <thead className="bg-slate-50 text-slate-500">
              <tr>
                <th className="px-5 py-4 font-semibold">
                  User
                </th>

                <th className="px-5 py-4 font-semibold">
                  Student ID
                </th>

                <th className="px-5 py-4 font-semibold">
                  Role
                </th>

                <th className="px-5 py-4 font-semibold">
                  Joined
                </th>

                <th className="px-5 py-4 text-right font-semibold">
                  Action
                </th>
              </tr>
            </thead>

            <tbody>
              {filteredUsers.map(
                (user) => {
                  const isCurrentUser =
                    currentUser?.uid ===
                    user.id;

                  const role =
                    user.role ||
                    "user";

                  return (
                    <tr
                      key={user.id}
                      className="
                        border-t
                        border-slate-100
                        transition
                        hover:bg-slate-50
                      "
                    >
                      {/* USER */}

                      <td className="px-5 py-4">
                        <div className="flex min-w-0 items-center gap-3">
                          <UserAvatar
                            user={user}
                          />

                          <div className="min-w-0">
                            <div className="flex items-center gap-2">
                              <p className="max-w-[180px] truncate font-semibold text-slate-800">
                                {user.name ||
                                  "User"}
                              </p>

                              {isCurrentUser && (
                                <span className="rounded-full bg-blue-50 px-2 py-0.5 text-[10px] font-bold text-blue-600">
                                  You
                                </span>
                              )}
                            </div>

                            <p className="mt-1 max-w-[220px] truncate text-xs text-slate-400">
                              {user.email ||
                                "-"}
                            </p>
                          </div>
                        </div>
                      </td>

                      {/* STUDENT ID */}

                      <td className="px-5 py-4 text-slate-500">
                        {user.studentId ||
                          "-"}
                      </td>

                      {/* ROLE */}

                      <td className="px-5 py-4">
                        <RoleBadge
                          role={role}
                        />
                      </td>

                      {/* JOINED */}

                      <td className="whitespace-nowrap px-5 py-4 text-slate-500">
                        {formatDate(
                          user.createdAt
                        )}
                      </td>

                      {/* ACTION */}

                      <td className="px-5 py-4">
                        <div className="flex justify-end">
                          <div className="flex items-center gap-2">
                            <UserCog
                              size={17}
                              className="text-slate-400"
                            />

                            <select
                              value={role}
                              disabled={
                                updatingId ===
                                  user.id ||
                                isCurrentUser
                              }
                              onChange={(
                                e
                              ) =>
                                requestRoleChange(
                                  user,
                                  e.target
                                    .value
                                )
                              }
                              className="
                                rounded-lg
                                border border-slate-300
                                bg-white
                                px-3 py-2
                                text-sm
                                font-medium
                                text-slate-600
                                outline-none

                                focus:border-blue-500

                                disabled:cursor-not-allowed
                                disabled:bg-slate-100
                                disabled:opacity-60
                              "
                            >
                              <option value="user">
                                User
                              </option>

                              <option value="admin">
                                Admin
                              </option>
                            </select>
                          </div>
                        </div>
                      </td>
                    </tr>
                  );
                }
              )}

              {filteredUsers.length ===
                0 && (
                <tr>
                  <td
                    colSpan="5"
                    className="px-5 py-14"
                  >
                    <EmptyUsers />
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* =================================================
          ROLE CONFIRMATION MODAL
      ================================================= */}

      {roleModal && (
        <RoleConfirmModal
          data={roleModal}
          loading={
            updatingId ===
            roleModal.user.id
          }
          onClose={() => {
            if (!updatingId) {
              setRoleModal(null);
            }
          }}
          onConfirm={
            confirmRoleChange
          }
        />
      )}
    </div>
  );
}

// =====================================================
// USER AVATAR
// =====================================================

function UserAvatar({
  user,
}) {
  if (user.photoURL) {
    return (
      <img
        src={user.photoURL}
        alt={
          user.name || "User"
        }
        className="
          h-11 w-11
          shrink-0
          rounded-full
          border border-slate-200
          object-cover
        "
      />
    );
  }

  return (
    <div
      className="
        flex h-11 w-11
        shrink-0
        items-center justify-center
        rounded-full
        bg-blue-100
        font-bold
        text-blue-600
      "
    >
      {(user.name || "U")
        .charAt(0)
        .toUpperCase()}
    </div>
  );
}

// =====================================================
// ROLE BADGE
// =====================================================

function RoleBadge({
  role,
}) {
  const isAdmin =
    role === "admin";

  return (
    <span
      className={`
        inline-flex
        shrink-0
        items-center
        gap-1
        rounded-full
        px-2.5 py-1
        text-[11px]
        font-bold
        sm:text-xs

        ${
          isAdmin
            ? "bg-purple-100 text-purple-600"
            : "bg-blue-100 text-blue-600"
        }
      `}
    >
      {isAdmin ? (
        <Shield size={12} />
      ) : (
        <UserRound
          size={12}
        />
      )}

      {isAdmin
        ? "Admin"
        : "User"}
    </span>
  );
}

// =====================================================
// MOBILE INFO
// =====================================================

function MobileInfo({
  icon,
  label,
  value,
}) {
  return (
    <div className="min-w-0">
      <div className="flex items-center gap-1.5 text-xs text-slate-400">
        {icon}

        <span>
          {label}
        </span>
      </div>

      <p className="mt-1 truncate text-sm font-semibold text-slate-700">
        {value}
      </p>
    </div>
  );
}

// =====================================================
// SUMMARY CARD
// =====================================================

function SummaryCard({
  title,
  value,
  icon,
}) {
  return (
    <div
      className="
        flex min-w-0
        items-center
        gap-3
        rounded-2xl
        border border-slate-200
        bg-white
        p-4
        shadow-sm

        sm:gap-4
        sm:p-5
      "
    >
      <div
        className="
          flex h-10 w-10
          shrink-0
          items-center justify-center
          rounded-xl
          bg-blue-50
          text-blue-600

          sm:h-12
          sm:w-12
        "
      >
        {icon}
      </div>

      <div className="min-w-0">
        <p className="text-xl font-bold text-slate-900 sm:text-2xl">
          {value}
        </p>

        <p className="truncate text-xs text-slate-500 sm:text-sm">
          {title}
        </p>
      </div>
    </div>
  );
}

// =====================================================
// EMPTY USERS
// =====================================================

function EmptyUsers() {
  return (
    <div className="px-5 py-14 text-center">
      <UserRound
        size={38}
        className="mx-auto text-slate-300"
      />

      <p className="mt-3 font-semibold text-slate-600">
        No users found
      </p>

      <p className="mt-1 text-sm text-slate-400">
        Try another search
        keyword.
      </p>
    </div>
  );
}

// =====================================================
// ROLE CONFIRM MODAL
// =====================================================

function RoleConfirmModal({
  data,
  loading,
  onClose,
  onConfirm,
}) {
  const {
    user,
    oldRole,
    newRole,
  } = data;

  const promoting =
    newRole === "admin";

  return (
    <div
      className="
        fixed inset-0 z-[100]
        flex items-center
        justify-center
        bg-slate-950/50
        p-4
        backdrop-blur-sm
      "
      onMouseDown={(e) => {
        if (
          e.target ===
            e.currentTarget &&
          !loading
        ) {
          onClose();
        }
      }}
    >
      <div
        className="
          w-full
          max-w-md
          rounded-3xl
          border border-slate-200
          bg-white
          p-5
          shadow-2xl
          sm:p-6
        "
      >
        {/* ICON + CLOSE */}

        <div className="flex items-start justify-between gap-4">
          <div
            className={`
              flex h-12 w-12
              items-center
              justify-center
              rounded-2xl

              ${
                promoting
                  ? "bg-purple-100 text-purple-600"
                  : "bg-amber-100 text-amber-600"
              }
            `}
          >
            {promoting ? (
              <BadgeCheck
                size={24}
              />
            ) : (
              <AlertTriangle
                size={24}
              />
            )}
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={loading}
            className="
              flex h-9 w-9
              items-center
              justify-center
              rounded-xl
              text-slate-400
              transition
              hover:bg-slate-100
              hover:text-slate-700
              disabled:opacity-50
            "
          >
            <X size={20} />
          </button>
        </div>

        {/* TITLE */}

        <h2 className="mt-5 text-xl font-bold text-slate-900 sm:text-2xl">
          Change User Role?
        </h2>

        <p className="mt-2 text-sm leading-6 text-slate-500">
          You are about to change{" "}
          <span className="font-semibold text-slate-800">
            {user.name ||
              "this user"}
          </span>{" "}
          from{" "}
          <span className="font-semibold capitalize text-slate-800">
            {oldRole}
          </span>{" "}
          to{" "}
          <span className="font-semibold capitalize text-slate-800">
            {newRole}
          </span>
          .
        </p>

        {/* USER INFO */}

        <div className="mt-5 flex items-center gap-3 rounded-2xl bg-slate-50 p-4">
          <UserAvatar
            user={user}
          />

          <div className="min-w-0">
            <p className="truncate font-bold text-slate-800">
              {user.name ||
                "User"}
            </p>

            <p className="mt-0.5 truncate text-xs text-slate-400">
              {user.email ||
                "-"}
            </p>
          </div>
        </div>

        {/* BUTTONS */}

        <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <button
            type="button"
            disabled={loading}
            onClick={onClose}
            className="
              w-full
              rounded-xl
              border border-slate-300
              px-5 py-3
              font-semibold
              text-slate-700
              transition
              hover:bg-slate-50
              disabled:opacity-50
              sm:w-auto
            "
          >
            Cancel
          </button>

          <button
            type="button"
            disabled={loading}
            onClick={onConfirm}
            className={`
              flex w-full
              items-center
              justify-center
              gap-2
              rounded-xl
              px-5 py-3
              font-semibold
              text-white
              transition
              disabled:cursor-not-allowed
              disabled:opacity-60
              sm:w-auto

              ${
                promoting
                  ? "bg-purple-600 hover:bg-purple-700"
                  : "bg-amber-500 hover:bg-amber-600"
              }
            `}
          >
            {loading ? (
              <>
                <Loader2
                  size={18}
                  className="animate-spin"
                />

                Updating...
              </>
            ) : (
              <>
                <UserCog
                  size={18}
                />

                Change Role
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}

// =====================================================
// FORMAT DATE
// =====================================================

function formatDate(timestamp) {
  if (!timestamp) {
    return "-";
  }

  try {
    const date =
      timestamp.toDate?.() ||
      new Date(timestamp);

    return date.toLocaleDateString(
      "en-US",
      {
        month: "short",
        day: "numeric",
        year: "numeric",
      }
    );
  } catch {
    return "-";
  }
}

export default ManageUsers;