import { AlertCircle, Trash2, X } from 'lucide-react';
import { useState } from 'react';
import { getApiErrorMessage } from '../../lib/errors.js';
import { getEquipmentCode } from '../../lib/formatters.js';
import { Button } from '../ui/Button.jsx';
import { Modal } from '../ui/Modal.jsx';
import { StatusBadge } from '../ui/StatusBadge.jsx';
import { TypeIcon } from '../ui/TypeIcon.jsx';

export function DeleteEquipmentDialog({ open, equipment, onClose, onConfirm }) {
  // Mounted fresh by the dialog provider for each deletion request.
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);

  const handleConfirm = async () => {
    if (submitting) {
      return;
    }

    setSubmitting(true);
    setError(null);

    try {
      await onConfirm();
      // The dialog provider closes this dialog after a successful delete.
    } catch (err) {
      setError(
        getApiErrorMessage(err, 'We could not delete this equipment. Please try again.'),
      );
      setSubmitting(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      titleId="delete-equipment-title"
      dismissible={!submitting}
      className="sm:max-w-[460px]"
    >
      <div className="px-5 pb-5 pt-6 sm:px-6 sm:pb-6">
        <div className="flex items-start gap-4">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[14px] bg-rose-50 text-rose-600 ring-1 ring-inset ring-rose-600/10">
            <Trash2 size={19} strokeWidth={2} aria-hidden="true" />
          </span>

          <div className="min-w-0 flex-1">
            <p className="font-mono text-[10px] font-medium uppercase tracking-[0.18em] text-rose-500">
              Permanent action
            </p>
            <h2
              id="delete-equipment-title"
              className="mt-1 text-[19px] font-bold tracking-[-0.025em] text-ink-950"
            >
              Delete equipment?
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={submitting}
            aria-label="Close dialog"
            className="-mr-1 -mt-1 inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-slate-400 transition hover:bg-slate-100 hover:text-slate-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500/40 disabled:opacity-50"
          >
            <X size={18} aria-hidden="true" />
          </button>
        </div>

        <p className="mt-4 text-sm leading-6 text-slate-600">
          You&apos;re about to remove{' '}
          <span className="font-semibold text-ink-950">“{equipment?.name}”</span> from the
          equipment register. This can&apos;t be undone, and every open tab will update
          immediately.
        </p>

        {equipment ? (
          <div className="mt-4 flex items-center gap-3 rounded-xl border border-slate-200 bg-slate-50/70 p-3">
            <TypeIcon type={equipment.type} size="sm" />
            <div className="min-w-0 flex-1">
              <p className="truncate text-[13px] font-semibold text-slate-800">{equipment.name}</p>
              <p className="mt-0.5 truncate text-xs text-slate-500">
                {equipment.type} · <span className="font-mono text-[11px]">{getEquipmentCode(equipment.id)}</span>
              </p>
            </div>
            <StatusBadge status={equipment.status} size="sm" className="hidden min-[400px]:inline-flex" />
          </div>
        ) : null}

        {error ? (
          <div
            role="alert"
            className="mt-4 flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-3 text-[13px] leading-5 text-rose-700"
          >
            <AlertCircle size={16} className="mt-0.5 shrink-0" aria-hidden="true" />
            <p>{error}</p>
          </div>
        ) : null}

        <div className="mt-6 flex flex-col-reverse gap-2.5 sm:flex-row sm:justify-end">
          <Button
            variant="secondary"
            onClick={onClose}
            disabled={submitting}
            data-autofocus
            className="w-full sm:w-auto"
          >
            Keep equipment
          </Button>
          <Button
            variant="danger"
            onClick={handleConfirm}
            loading={submitting}
            loadingLabel="Deleting…"
            className="w-full sm:w-auto"
          >
            <Trash2 size={15} strokeWidth={2.1} aria-hidden="true" />
            Delete equipment
          </Button>
        </div>
      </div>
    </Modal>
  );
}
