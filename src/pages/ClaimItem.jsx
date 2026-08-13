import { useEffect, useState } from "react";

import {
  Link,
  useNavigate,
  useParams,
} from "react-router-dom";

import {
  addDoc,
  collection,
  doc,
  getDoc,
  getDocs,
  query,
  serverTimestamp,
  where,
} from "firebase/firestore";

import {
  ArrowLeft,
  FileText,
  ShieldCheck,
  MapPin,
  CalendarDays,
  CheckCircle2,
} from "lucide-react";

import { db } from "../firebase/firebase";
import { useAuth } from "../context/AuthContext";

function ClaimItem() {
  const { id } = useParams();

  const navigate =
    useNavigate();

  const {
    currentUser,
    userProfile,
  } = useAuth();

  const [item, setItem] =
    useState(null);

  const [message, setMessage] =
    useState("");

  const [proof, setProof] =
    useState("");

  const [
    loadingItem,
    setLoadingItem,
  ] = useState(true);

  const [
    submitting,
    setSubmitting,
  ] = useState(false);

  const [error, setError] =
    useState("");

  // =====================================================
  // LOAD ITEM
  // =====================================================
  useEffect(() => {
    const fetchItem = async () => {
      if (
        !id ||
        !currentUser
      ) {
        setLoadingItem(false);
        return;
      }

      try {
        setLoadingItem(true);
        setError("");

        // =========================================
        // GET ITEM
        // =========================================
        const itemRef = doc(
          db,
          "items",
          id
        );

        const itemSnapshot =
          await getDoc(itemRef);

        // =========================================
        // ITEM DOES NOT EXIST
        // =========================================
        if (
          !itemSnapshot.exists()
        ) {
          setError(
            "Item not found."
          );

          return;
        }

        const itemData = {
          id:
            itemSnapshot.id,

          ...itemSnapshot.data(),
        };

        // =========================================
        // ONLY FOUND ITEMS CAN BE CLAIMED
        // =========================================
        if (
          itemData.type !==
          "found"
        ) {
          setError(
            "Only found items can be claimed."
          );

          return;
        }

        // =========================================
        // OWNER CANNOT CLAIM OWN ITEM
        // =========================================
        if (
          itemData.userId ===
          currentUser.uid
        ) {
          setError(
            "You cannot claim your own reported item."
          );

          return;
        }

        // =========================================
        // RETURNED ITEM CANNOT BE CLAIMED
        // =========================================
        if (
          itemData.status ===
          "returned"
        ) {
          setError(
            "This item has already been returned to its owner."
          );

          return;
        }

        // =========================================
        // CLAIMED ITEM CANNOT RECEIVE NEW CLAIM
        // =========================================
        if (
          itemData.status ===
          "claimed"
        ) {
          setError(
            "A claim for this item has already been approved."
          );

          return;
        }

        // =========================================
        // CHECK EXISTING CLAIM
        // =========================================
        const existingQuery =
          query(
            collection(
              db,
              "claims"
            ),

            where(
              "itemId",
              "==",
              itemData.id
            ),

            where(
              "claimantId",
              "==",
              currentUser.uid
            )
          );

        const existingSnapshot =
          await getDocs(
            existingQuery
          );

        if (
          !existingSnapshot.empty
        ) {
          setError(
            "You have already submitted a claim for this item."
          );

          return;
        }

        // =========================================
        // SAVE ITEM
        // =========================================
        setItem(itemData);
      } catch (err) {
        console.error(
          "Load claim item error:",
          err
        );

        setError(
          err?.message ||
            "Failed to load item."
        );
      } finally {
        setLoadingItem(false);
      }
    };

    fetchItem();
  }, [
    id,
    currentUser,
  ]);

  // =====================================================
  // SUBMIT CLAIM
  // =====================================================
  const handleSubmit =
    async (e) => {
      e.preventDefault();

      if (
        !currentUser ||
        !item
      ) {
        return;
      }

      setError("");

      // =========================================
      // VALIDATE MESSAGE
      // =========================================
      if (
        !message.trim()
      ) {
        setError(
          "Please explain why you believe this item belongs to you."
        );

        return;
      }

      // =========================================
      // VALIDATE PROOF
      // =========================================
      if (
        !proof.trim()
      ) {
        setError(
          "Please provide proof of ownership."
        );

        return;
      }

      try {
        setSubmitting(true);

        // =================================================
        // GET LATEST ITEM DATA
        // =================================================
        const latestItemSnapshot =
          await getDoc(
            doc(
              db,
              "items",
              item.id
            )
          );

        if (
          !latestItemSnapshot.exists()
        ) {
          setError(
            "This item no longer exists."
          );

          return;
        }

        const latestItem = {
          id:
            latestItemSnapshot.id,

          ...latestItemSnapshot.data(),
        };

        // =================================================
        // CHECK STATUS AGAIN
        // =================================================
        if (
          latestItem.status ===
          "returned"
        ) {
          setError(
            "This item has already been returned."
          );

          return;
        }

        if (
          latestItem.status ===
          "claimed"
        ) {
          setError(
            "A claim for this item has already been approved."
          );

          return;
        }

        // =================================================
        // CHECK DUPLICATE AGAIN
        // =================================================
        const existingQuery =
          query(
            collection(
              db,
              "claims"
            ),

            where(
              "itemId",
              "==",
              item.id
            ),

            where(
              "claimantId",
              "==",
              currentUser.uid
            )
          );

        const existingSnapshot =
          await getDocs(
            existingQuery
          );

        if (
          !existingSnapshot.empty
        ) {
          setError(
            "You have already submitted a claim for this item."
          );

          return;
        }

        // =================================================
        // CREATE CLAIM
        // =================================================
        await addDoc(
          collection(
            db,
            "claims"
          ),
          {
            // =====================================
            // ITEM
            // =====================================
            itemId:
              item.id,

            itemTitle:
              item.title ||
              "Item",

            itemImageUrl:
              item.imageUrl ||
              "",

            itemCategory:
              item.category ||
              "",

            itemLocation:
              item.location ||
              "",

            itemDate:
              item.date ||
              "",

            // =====================================
            // ITEM REPORTER
            // =====================================
            itemOwnerId:
              item.userId ||
              "",

            itemOwnerName:
              item.userName ||
              "User",

            itemOwnerEmail:
              item.userEmail ||
              "",

            // =====================================
            // CLAIMANT
            // =====================================
            claimantId:
              currentUser.uid,

            claimantName:
              userProfile?.name ||
              currentUser.displayName ||
              "User",

            claimantEmail:
              userProfile?.email ||
              currentUser.email ||
              "",

            // =====================================
            // CLAIM DATA
            // =====================================
            message:
              message.trim(),

            proof:
              proof.trim(),

            status:
              "pending",

            itemReturned:
              false,

            createdAt:
              serverTimestamp(),
          }
        );

        // =========================================
        // SUCCESS
        // =========================================
        alert(
          "Claim submitted successfully."
        );

        navigate(
          "/my-claims"
        );
      } catch (err) {
        console.error(
          "Submit claim error:",
          err
        );

        setError(
          err?.message ||
            "Failed to submit claim."
        );
      } finally {
        setSubmitting(false);
      }
    };

  // =====================================================
  // LOADING
  // =====================================================
  if (loadingItem) {
    return (
      <div className="min-h-screen bg-slate-50 px-5 py-32 text-center">
        <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-slate-200 border-t-blue-600" />

        <p className="mt-4 text-lg text-slate-500">
          Loading item...
        </p>
      </div>
    );
  }

  // =====================================================
  // CANNOT CLAIM
  // =====================================================
  if (
    error &&
    !item
  ) {
    return (
      <div className="min-h-screen bg-slate-50 px-5 py-32 text-center">
        <ShieldCheck
          size={52}
          className="mx-auto text-slate-300"
        />

        <h1 className="mt-5 text-3xl font-bold text-slate-900">
          Cannot Claim Item
        </h1>

        <p className="mx-auto mt-3 max-w-xl leading-7 text-slate-500">
          {error}
        </p>

        <div className="mt-7 flex flex-wrap justify-center gap-3">
          <Link
            to={`/item/${id}`}
            className="rounded-xl bg-blue-600 px-5 py-3 font-semibold text-white transition hover:bg-blue-700"
          >
            Back to Item
          </Link>

          <Link
            to="/my-claims"
            className="rounded-xl border border-slate-300 bg-white px-5 py-3 font-semibold text-slate-600 transition hover:bg-slate-100"
          >
            My Claims
          </Link>

          <Link
            to="/found"
            className="rounded-xl border border-slate-300 bg-white px-5 py-3 font-semibold text-slate-600 transition hover:bg-slate-100"
          >
            Found Items
          </Link>
        </div>
      </div>
    );
  }

  // =====================================================
  // UI
  // =====================================================
  return (
    <div className="min-h-screen bg-slate-50">
      {/* =================================================
          HEADER
      ================================================= */}
      <section className="border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-5xl px-5 py-12">
          <Link
            to={`/item/${id}`}
            className="inline-flex items-center gap-2 font-semibold text-slate-500 transition hover:text-blue-600"
          >
            <ArrowLeft
              size={18}
            />

            Back to Item
          </Link>

          <p className="mt-7 font-semibold text-green-600">
            Ownership Request
          </p>

          <h1 className="mt-2 text-4xl font-bold text-slate-900">
            Claim This Item
          </h1>

          <p className="mt-3 max-w-2xl leading-7 text-slate-500">
            Provide information that can help verify that this item belongs to you.
          </p>
        </div>
      </section>

      {/* =================================================
          BODY
      ================================================= */}
      <section className="mx-auto max-w-5xl px-5 py-12">
        <div className="grid gap-8 lg:grid-cols-[0.8fr_1.2fr]">
          {/* =================================================
              ITEM CARD
          ================================================= */}
          <div className="h-fit overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
            {/* IMAGE */}
            {item?.imageUrl ? (
              <img
                src={
                  item.imageUrl
                }
                alt={
                  item.title ||
                  "Found Item"
                }
                className="h-64 w-full object-cover"
              />
            ) : (
              <div className="flex h-64 items-center justify-center bg-slate-100 text-slate-400">
                No Image
              </div>
            )}

            {/* INFO */}
            <div className="p-6">
              <span className="inline-flex rounded-full bg-green-100 px-3 py-1 text-xs font-bold text-green-700">
                FOUND ITEM
              </span>

              <h2 className="mt-4 text-2xl font-bold text-slate-900">
                {item?.title}
              </h2>

              <p className="mt-2 text-sm font-semibold text-blue-600">
                {item?.category ||
                  "Other"}
              </p>

              <div className="mt-5 space-y-3">
                <div className="flex items-start gap-3 text-sm text-slate-500">
                  <MapPin
                    size={18}
                    className="mt-0.5 shrink-0"
                  />

                  <span>
                    {item?.location ||
                      "No location"}
                  </span>
                </div>

                <div className="flex items-start gap-3 text-sm text-slate-500">
                  <CalendarDays
                    size={18}
                    className="mt-0.5 shrink-0"
                  />

                  <span>
                    {item?.date ||
                      "No date"}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* =================================================
              CLAIM FORM
          ================================================= */}
          <form
            onSubmit={
              handleSubmit
            }
            className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8"
          >
            {/* NOTICE */}
            <div className="flex items-start gap-3 rounded-2xl border border-green-100 bg-green-50 p-5">
              <ShieldCheck
                size={23}
                className="mt-0.5 shrink-0 text-green-600"
              />

              <div>
                <h3 className="font-bold text-green-900">
                  Ownership Verification
                </h3>

                <p className="mt-1 text-sm leading-6 text-green-700">
                  Provide identifying details that only the real owner is likely to know.
                </p>
              </div>
            </div>

            {/* =================================================
                MESSAGE
            ================================================= */}
            <div className="mt-7">
              <label className="flex items-center gap-2 text-sm font-semibold text-slate-700">
                <FileText
                  size={18}
                  className="text-slate-400"
                />

                Why do you think this item is yours?
              </label>

              <textarea
                rows="5"
                value={message}
                onChange={(e) =>
                  setMessage(
                    e.target.value
                  )
                }
                placeholder="Example: I lost these earbuds near the library yesterday afternoon..."
                className="mt-2 w-full resize-none rounded-xl border border-slate-300 px-4 py-3.5 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              />
            </div>

            {/* =================================================
                PROOF
            ================================================= */}
            <div className="mt-6">
              <label className="flex items-center gap-2 text-sm font-semibold text-slate-700">
                <CheckCircle2
                  size={18}
                  className="text-slate-400"
                />

                Proof of Ownership
              </label>

              <textarea
                rows="5"
                value={proof}
                onChange={(e) =>
                  setProof(
                    e.target.value
                  )
                }
                placeholder="Example: The charging case has a small scratch on the back and the left earbud has a blue mark..."
                className="mt-2 w-full resize-none rounded-xl border border-slate-300 px-4 py-3.5 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              />

              <p className="mt-2 text-xs leading-5 text-slate-400">
                Do not enter passwords, PIN codes, banking information, or other sensitive information.
              </p>
            </div>

            {/* =================================================
                ERROR
            ================================================= */}
            {error && (
              <div className="mt-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-600">
                {error}
              </div>
            )}

            {/* =================================================
                SUBMIT
            ================================================= */}
            <button
              type="submit"
              disabled={
                submitting
              }
              className="mt-7 flex w-full items-center justify-center gap-2 rounded-xl bg-green-600 px-5 py-3.5 font-semibold text-white transition hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              <ShieldCheck
                size={19}
              />

              {submitting
                ? "Submitting Claim..."
                : "Submit Claim"}
            </button>

            {/* CANCEL */}
            <Link
              to={`/item/${id}`}
              className="mt-3 block w-full rounded-xl border border-slate-300 px-5 py-3.5 text-center font-semibold text-slate-600 transition hover:bg-slate-50"
            >
              Cancel
            </Link>
          </form>
        </div>
      </section>
    </div>
  );
}

export default ClaimItem;