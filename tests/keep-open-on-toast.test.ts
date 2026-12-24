import { test } from "node:test";
import assert from "node:assert/strict";
import { keepOpenOnToast } from "../app/utils/keepOpenOnToast.ts";

function outside(insideToaster: boolean): Event {
  const target = { closest: (selector: string) => (insideToaster && selector === "[data-sonner-toaster]" ? {} : null) };
  return Object.assign(new Event("interactOutside", { cancelable: true }), {
    detail: { originalEvent: { target } },
  });
}

test("keeps the dialog open for a click on a toast", () => {
  const event = outside(true);
  keepOpenOnToast(event);
  assert.equal(event.defaultPrevented, true);
});

test("leaves every other outside click alone", () => {
  const event = outside(false);
  keepOpenOnToast(event);
  assert.equal(event.defaultPrevented, false);
});
