import Modal from "./Modal";

export default function ConfirmDialog({
  open,
  title,
  message,
  onConfirm,
  onCancel,
  danger = true,
}: {
  open: boolean;
  title: string;
  message: string;
  onConfirm: () => void;
  onCancel: () => void;
  danger?: boolean;
}) {
  return (
    <Modal open={open} onClose={onCancel} title={title} width="max-w-sm">
      <p className="text-sm text-fog-300 mb-5">{message}</p>
      <div className="flex justify-end gap-2">
        <button
          onClick={onCancel}
          className="px-3.5 py-2 rounded-lg text-sm font-medium text-fog-300 hover:bg-hull-700 transition-colors"
        >
          Cancel
        </button>
        <button
          onClick={onConfirm}
          className={`px-3.5 py-2 rounded-lg text-sm font-medium transition-colors ${
            danger ? "bg-coral-600 hover:bg-coral-500 text-white" : "bg-brass-500 hover:bg-brass-400 text-hull-950"
          }`}
        >
          Confirm
        </button>
      </div>
    </Modal>
  );
}
