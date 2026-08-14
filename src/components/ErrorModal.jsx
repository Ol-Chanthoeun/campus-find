import {
  AlertCircle,
  X,
} from "lucide-react";

function ErrorModal({
  open,
  title = "Something went wrong",
  message,
  onClose,
}) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[220] flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-sm">
      <div className="w-full max-w-md overflow-hidden rounded-3xl border border-red-100 bg-white shadow-2xl">
        <div className="relative px-6 pb-2 pt-8 text-center sm:px-8">
          <button
            type="button"
            onClick={onClose}
            className="absolute right-4 top-4 flex h-9 w-9 items-center justify-center rounded-xl text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
          >
            <X size={18} />
          </button>

          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-red-100">
            <AlertCircle
              size={34}
              className="text-red-600"
            />
          </div>

          <h2 className="mt-5 text-2xl font-bold text-slate-900">
            {title}
          </h2>

          <p className="mt-3 leading-7 text-slate-500">
            {message}
          </p>
        </div>

        <div className="p-6 pt-5 sm:px-8 sm:pb-8">
          <button
            type="button"
            onClick={onClose}
            className="w-full rounded-xl bg-red-500 px-5 py-3.5 font-semibold text-white transition hover:bg-red-600"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}

export default ErrorModal;