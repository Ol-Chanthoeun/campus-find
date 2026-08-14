import {
  CheckCircle2,
  ArrowRight,
} from "lucide-react";

function SuccessModal({
  open,
  title = "Success!",
  message,
  buttonText = "Continue",
  onContinue,
}) {
  if (!open) {
    return null;
  }

  return (
    <div className="fixed inset-0 z-[200] flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-sm">
      <div className="w-full max-w-md overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-2xl">
        {/* TOP */}
        <div className="px-6 pb-2 pt-8 text-center sm:px-8">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-green-100">
            <CheckCircle2
              size={34}
              className="text-green-600"
            />
          </div>

          <h2 className="mt-5 text-2xl font-bold text-slate-900">
            {title}
          </h2>

          <p className="mt-3 leading-7 text-slate-500">
            {message}
          </p>
        </div>

        {/* ACTION */}
        <div className="p-6 pt-5 sm:px-8 sm:pb-8">
          <button
            type="button"
            onClick={onContinue}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-green-600 px-5 py-3.5 font-semibold text-white transition hover:bg-green-700"
          >
            {buttonText}

            <ArrowRight size={18} />
          </button>
        </div>
      </div>
    </div>
  );
}

export default SuccessModal;