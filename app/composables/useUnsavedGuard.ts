import {
  inject,
  nextTick,
  onBeforeUnmount,
  onMounted,
  provide,
  ref,
  watch,
  type InjectionKey,
  type Ref,
  type WatchSource,
} from "vue";

/**
 * Warns before unsaved work is lost: when leaving the page, closing the tab,
 * or moving to another step of the plan editor.
 *
 * What counts as a change is decided by comparing the form with how it looked
 * when it was last saved, so opening a page, adding an empty row, or typing
 * something and putting it back does not raise a warning.
 */
export interface UnsavedGuard {
  /** True while the warning is on screen. */
  asking: Ref<boolean>;
  isDirty: () => boolean;
  /** Call after a save: the form as it stands becomes the saved version. */
  saved: () => void;
  /** Resolves true when it is fine to leave. Asks first if there are changes. */
  confirmLeave: () => Promise<boolean>;
  /** The answer from the warning. */
  reply: (leave: boolean) => void;
  /** For a part of the page that holds its own form. Returns its removal. */
  track: (state: () => unknown) => () => void;
}

const guardKey: InjectionKey<UnsavedGuard> = Symbol("unsaved-guard");

const isEmpty = (v: unknown): boolean =>
  v === "" ||
  v === "0" ||
  (Array.isArray(v) && v.every(isEmpty)) ||
  (typeof v === "object" && v !== null && Object.values(v).every(isEmpty));

/** A form's content without row keys, blank rows or the editor's markup. */
function content(value: unknown): unknown {
  if (value === null || value === undefined) return "";
  if (Array.isArray(value)) return value.map(content).filter((v) => !isEmpty(v));
  if (typeof value === "object") {
    return Object.fromEntries(
      Object.entries(value as Record<string, unknown>)
        .filter(([key]) => !key.startsWith("_"))
        .map(([key, v]) => [key, content(v)] as const)
        .filter(([, v]) => v !== "")
    );
  }
  // The title editor wraps plain text in a paragraph as soon as it loads.
  return String(value).replace(/<\/?p>|<br\s*\/?>/g, "").trim();
}
const fingerprint = (value: unknown) => JSON.stringify(content(value));

export function useUnsavedGuard(state?: () => unknown): UnsavedGuard {
  let source: (() => unknown) | null = state ?? null;
  let lastSaved: string | null = null;
  let answer: ((leave: boolean) => void) | null = null;
  const asking = ref(false);

  const isDirty = () =>
    !!source && lastSaved !== null && fingerprint(source()) !== lastSaved;
  const saved = () => {
    lastSaved = source ? fingerprint(source()) : null;
  };

  function reply(leave: boolean) {
    asking.value = false;
    if (leave) saved();
    answer?.(leave);
    answer = null;
  }
  function confirmLeave() {
    if (!isDirty()) return Promise.resolve(true);
    answer?.(false);
    asking.value = true;
    return new Promise<boolean>((resolve) => (answer = resolve));
  }
  function track(next: () => unknown) {
    source = next;
    lastSaved = null;
    return () => {
      if (source !== next) return;
      source = null;
      lastSaved = null;
    };
  }

  const onUnload = (event: BeforeUnloadEvent) => {
    if (isDirty()) event.preventDefault();
  };
  onMounted(() => {
    saved();
    window.addEventListener("beforeunload", onUnload);
  });
  onBeforeUnmount(() => window.removeEventListener("beforeunload", onUnload));
  onBeforeRouteLeave(() => confirmLeave());

  const guard = { asking, isDirty, saved, confirmLeave, reply, track };
  provide(guardKey, guard);
  return guard;
}

/**
 * Hands a step's own form to the page's guard.
 *
 * `savedWhen` is anything whose change means the server has already stored
 * what the form now shows, such as a survey that has just been uploaded.
 */
export function useUnsavedForm(state: () => unknown, savedWhen?: WatchSource) {
  const guard = inject(guardKey, null);
  if (!guard) return { saved: () => {} };

  const stop = guard.track(state);
  onMounted(guard.saved);
  onBeforeUnmount(stop);
  if (savedWhen) {
    watch(savedWhen, async () => {
      await nextTick();
      guard.saved();
    });
  }
  return { saved: guard.saved };
}
