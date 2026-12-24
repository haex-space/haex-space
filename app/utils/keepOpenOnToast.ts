/**
 * For `@interact-outside` of a dialog: a toast lies outside the dialog, but
 * using it must not close the dialog.
 */
export function keepOpenOnToast(event: Event): void {
  // The event is reka-ui's own; what was clicked is on the original one
  const original = (event as CustomEvent<{ originalEvent: Event }>).detail.originalEvent;
  const target = original.target as Element | null;
  if (target?.closest?.("[data-sonner-toaster]")) event.preventDefault();
}
