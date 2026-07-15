import { useEffect, useState } from "react";
import { useAppDispatch, useAppSelector } from "../store/hooks";
import { loadRegistry } from "../store/registrySlice";
import { addWidget } from "../store/dashboardSlice";
import type { ChartType } from "../types/chartSchemas";

interface Props {
  onClose: () => void;
}

export default function AddWidgetPanel({ onClose }: Props) {
  const dispatch = useAppDispatch();
  const { chartTypes, status } = useAppSelector((s) => s.registry);

  const [selectedType, setSelectedType] = useState<ChartType | null>(null);
  const [dataSourceId, setDataSourceId] = useState<string>("");
  const [title, setTitle] = useState("");

  useEffect(() => {
    if (status === "idle" && chartTypes.length === 0) {
      dispatch(loadRegistry());
    }
  }, [dispatch, status, chartTypes.length]);

  useEffect(() => {
    if (!selectedType && chartTypes.length > 0) {
      const first = chartTypes[0];
      setSelectedType(first.chartType);
      setDataSourceId(first.defaultDataSourceId);
      setTitle(first.label);
    }
  }, [chartTypes, selectedType]);

  const activeMeta = chartTypes.find((c) => c.chartType === selectedType);

  const handleSubmit = () => {
    if (!selectedType || !dataSourceId || !title.trim()) return;
    dispatch(addWidget({ chartType: selectedType, dataSourceId, title: title.trim() }));
    onClose();
  };

  return (
    <div className="panel-overlay" onClick={onClose}>
      <div className="panel" onClick={(e) => e.stopPropagation()}>
        <h3 className="panel__title">Add Widget</h3>

        {status === "loading" && <p>Loading chart types…</p>}
        {status === "error" && <p className="widget-status__detail">Couldn't load chart registry.</p>}

        {chartTypes.length > 0 && (
          <>
            <label className="panel__field">
              <span>Chart type</span>
              <select
                value={selectedType ?? ""}
                onChange={(e) => {
                  const meta = chartTypes.find((c) => c.chartType === e.target.value);
                  setSelectedType(e.target.value as ChartType);
                  if (meta) {
                    setDataSourceId(meta.defaultDataSourceId);
                    setTitle(meta.label);
                  }
                }}
              >
                {chartTypes.map((c) => (
                  <option key={c.chartType} value={c.chartType}>
                    {c.label}
                  </option>
                ))}
              </select>
            </label>

            {activeMeta && <p className="panel__description">{activeMeta.description}</p>}

            <label className="panel__field">
              <span>Data source</span>
              <select value={dataSourceId} onChange={(e) => setDataSourceId(e.target.value)}>
                {activeMeta?.availableDataSourceIds.map((id) => (
                  <option key={id} value={id}>
                    {id}
                  </option>
                ))}
              </select>
            </label>

            <label className="panel__field">
              <span>Widget title</span>
              <input value={title} onChange={(e) => setTitle(e.target.value)} />
            </label>

            <div className="panel__actions">
              <button className="btn btn--ghost" onClick={onClose}>
                Cancel
              </button>
              <button className="btn btn--primary" onClick={handleSubmit}>
                Add Widget
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
