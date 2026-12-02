import { AlertIcon, XIcon } from "@primer/octicons-react";
import { createPortal } from "react-dom";

export default function SelectionLimitToast({ visible, hiddenSelection, onDismiss }) {
  return createPortal(
    <div className={visible ? "runs-toast" : "runs-sr-only"}>
      {visible && <AlertIcon size={20} />}
      <div className="runs-toast-message" role="status" aria-atomic="true">
        {visible && (
          <>
            <strong>Two-run limit reached</strong>
            <span>
              Deselect a run to choose another.
              {hiddenSelection &&
                " Clear filters to show hidden selections."}
            </span>
          </>
        )}
      </div>
      {visible && (
        <button
          className="runs-toast-close"
          type="button"
          aria-label="Dismiss selection warning"
          onClick={onDismiss}
        >
          <XIcon size={16} />
        </button>
      )}
    </div>,
    document.body,
  );
}
