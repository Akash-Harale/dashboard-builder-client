import { useAppDispatch, useAppSelector } from "../store/hooks";
import { persistDashboard, renameDashboard } from "../store/dashboardSlice";
interface Props {
  onAddWidgetClick: () => void;
}

export default function Toolbar({ onAddWidgetClick }: Props) {
  const dispatch = useAppDispatch();
  const { name, status, lastSavedAt, widgetOrder } = useAppSelector((s) => s.dashboard);

  const savingLabel =
    status === "saving"
      ? "Saving…"
      : lastSavedAt
      ? `Saved ${new Date(lastSavedAt).toLocaleTimeString()}`
      : "Not saved yet";

  return (
    <header className="toolbar">
      <div className="toolbar__brand">
        <span className="toolbar__logo">◧</span>
        <input
          className="toolbar__name-input"
          value={name}
          onChange={(e) => dispatch(renameDashboard(e.target.value))}
          aria-label="Dashboard name"
        />
      </div>

      <div className="toolbar__actions">
        <span className="toolbar__status">{savingLabel}</span>
        <button className="btn btn--ghost" onClick={onAddWidgetClick}>
          + Add Widget
        </button>
        <button
          className="btn btn--primary"
          disabled={status === "saving" || widgetOrder.length === 0}
          onClick={() => dispatch(persistDashboard())}
        >
          Save Dashboard
        </button>
      </div>
    </header>
  );
}
