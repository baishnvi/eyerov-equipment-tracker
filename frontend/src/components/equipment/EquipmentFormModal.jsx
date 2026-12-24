import { AlertCircle, ChevronDown, Pencil, Plus, PackagePlus, X } from 'lucide-react';
import { useState } from 'react';
import { EQUIPMENT_TYPES } from '../../constants/equipment.js';
import { getApiErrorMessage, getApiFieldErrors } from '../../lib/errors.js';
import {
  hasErrors,
  validateEquipmentForm,
} from '../../lib/validation.js';
import { Button } from '../ui/Button.jsx';
import { FormField } from '../ui/FormField.jsx';
import { inputClassName, selectClassName } from '../ui/fieldStyles.js';
import { Modal } from '../ui/Modal.jsx';
import { StatusSelector } from './StatusSelector.jsx';

const EMPTY_FORM = { name: '', type: '', status: 'Available' };

/**
 * Add / edit equipment modal. Client-side validation mirrors the API rules,
 * and field errors returned by the server are mapped back onto each input.
 */
export function EquipmentFormModal({
  open,
  mode = 'create',
  equipment = null,
  defaultStatus = 'Available',
  onClose,
  onSubmit,
}) {
  const isEdit = mode === 'edit' && Boolean(equipment);
  // The dialog provider mounts this component fresh each time it opens, so
  // initial values are read once from props.
  const [values, setValues] = useState(() => {
    if (mode === 'edit' && equipment) {
      return { name: equipment.name, type: equipment.type, status: equipment.status };
    }

    return { ...EMPTY_FORM, status: defaultStatus || 'Available' };
  });
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const updateField = (field) => (value) => {
    setValues((current) => ({ ...current, [field]: value }));
    setErrors((current) => {
      if (!current[field]) {
        return current;
      }

      const next = { ...current };
      delete next[field];
      return next;
    });

    if (formError) {
      setFormError(null);
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (submitting) {
      return;
    }

    const nextErrors = validateEquipmentForm(values);

    if (hasErrors(nextErrors)) {
      setErrors(nextErrors);
      return;
    }

    setSubmitting(true);
    setFormError(null);

    try {
      await onSubmit({
        name: values.name.trim(),
        type: values.type,
        status: values.status,
      });
      // The dialog provider closes the modal after a successful save.
    } catch (error) {
      setErrors(getApiFieldErrors(error));
      setFormError(
        getApiErrorMessage(
          error,
          isEdit
            ? 'We could not save these changes. Please try again.'
            : 'We could not add this equipment. Please try again.',
        ),
      );
      setSubmitting(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      titleId="equipment-form-title"
      dismissible={!submitting}
      className="sm:max-w-[560px]"
    >
      <form onSubmit={handleSubmit} noValidate>
        <div className="flex items-start justify-between gap-4 border-b border-slate-100 px-5 pb-5 pt-5 sm:px-6 sm:pt-6">
          <div className="flex items-start gap-3.5">
            <span
              className={
                isEdit
                  ? 'flex h-11 w-11 shrink-0 items-center justify-center rounded-[14px] bg-brand-50 text-brand-700 ring-1 ring-inset ring-brand-600/10'
                  : 'flex h-11 w-11 shrink-0 items-center justify-center rounded-[14px] bg-ink-900 text-brand-200 shadow-[0_10px_20px_-12px_rgba(10,28,38,0.8)]'
              }
            >
              {isEdit ? (
                <Pencil size={18} strokeWidth={2} aria-hidden="true" />
              ) : (
                <PackagePlus size={20} strokeWidth={2} aria-hidden="true" />
              )}
            </span>

            <div className="min-w-0">
              <p className="font-mono text-[10px] font-medium uppercase tracking-[0.18em] text-slate-400">
                {isEdit ? 'Edit record' : 'New record'}
              </p>
              <h2
                id="equipment-form-title"
                className="mt-1 text-[19px] font-bold tracking-[-0.025em] text-ink-950"
              >
                {isEdit ? 'Edit equipment' : 'Add equipment'}
              </h2>
              <p className="mt-1 text-[13px] leading-5 text-slate-500">
                {isEdit
                  ? 'Update the details below. Changes are synced to every open tab.'
                  : 'Register a new asset so the whole team can see its status live.'}
              </p>
            </div>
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

        <div className="space-y-5 px-5 py-5 sm:px-6 sm:py-6">
          {formError ? (
            <div
              role="alert"
              className="flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-3 text-[13px] leading-5 text-rose-700"
            >
              <AlertCircle size={16} className="mt-0.5 shrink-0" aria-hidden="true" />
              <p>{formError}</p>
            </div>
          ) : null}

          <FormField
            id="equipment-name"
            label="Equipment name"
            error={errors.name}
            hint={
              errors.name
                ? undefined
                : 'Use a clear, recognisable name — for example “Falcon ROV Unit 01”.'
            }
          >
            <input
              id="equipment-name"
              name="name"
              type="text"
              autoComplete="off"
              maxLength={80}
              placeholder="e.g. Falcon ROV Unit 01"
              value={values.name}
              onChange={(event) => updateField('name')(event.target.value)}
              aria-invalid={Boolean(errors.name)}
              aria-describedby={errors.name ? 'equipment-name-error' : 'equipment-name-hint'}
              className={inputClassName(Boolean(errors.name))}
              data-autofocus
              disabled={submitting}
            />
          </FormField>

          <FormField id="equipment-type" label="Equipment type" error={errors.type}>
            <div className="relative">
              <select
                id="equipment-type"
                name="type"
                value={values.type}
                onChange={(event) => updateField('type')(event.target.value)}
                aria-invalid={Boolean(errors.type)}
                aria-describedby={errors.type ? 'equipment-type-error' : undefined}
                className={selectClassName(Boolean(errors.type), !values.type ? 'text-slate-400' : '')}
                disabled={submitting}
              >
                <option value="" disabled>
                  Select an equipment type
                </option>
                {EQUIPMENT_TYPES.map((type) => (
                  <option key={type} value={type}>
                    {type}
                  </option>
                ))}
              </select>
              <ChevronDown
                size={16}
                aria-hidden="true"
                className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400"
              />
            </div>
          </FormField>

          <fieldset>
            <legend className="mb-2 text-[13px] font-semibold text-slate-700">Status</legend>
            <StatusSelector
              name="status"
              value={values.status}
              onChange={updateField('status')}
              disabled={submitting}
              error={errors.status}
            />
            {!errors.status ? (
              <p className="mt-2 text-xs leading-5 text-slate-500">
                This controls how the asset appears across the dashboard. You can change it at any
                time.
              </p>
            ) : null}
          </fieldset>
        </div>

        <div className="flex flex-col-reverse gap-2.5 border-t border-slate-100 bg-slate-50/70 px-5 py-4 sm:flex-row sm:items-center sm:justify-end sm:px-6">
          <Button variant="secondary" onClick={onClose} disabled={submitting} className="w-full sm:w-auto">
            Cancel
          </Button>
          <Button
            type="submit"
            loading={submitting}
            loadingLabel={isEdit ? 'Saving changes…' : 'Adding equipment…'}
            className="w-full sm:w-auto"
          >
            {isEdit ? (
              <Pencil size={15} strokeWidth={2.1} aria-hidden="true" />
            ) : (
              <Plus size={16} strokeWidth={2.4} aria-hidden="true" />
            )}
            {isEdit ? 'Save changes' : 'Add equipment'}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
