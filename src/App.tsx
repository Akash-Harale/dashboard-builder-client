import { useEffect, useState } from "react";
import { useAppDispatch } from "./store/hooks";
import { loadInitialDashboard } from "./store/dashboardSlice";
import Toolbar from "./components/Toolbar";
import DashboardShell from "./components/DashboardShell";
import AddWidgetPanel from "./components/AddWidgetPanel";
import AppErrorBoundary from "./components/AppErrorBoundary";
import "react-grid-layout/css/styles.css";
import "react-resizable/css/styles.css";
import "./App.css";

function App() {
  const dispatch = useAppDispatch();
  const [showAddPanel, setShowAddPanel] = useState(false);

  useEffect(() => {
    dispatch(loadInitialDashboard());
  }, [dispatch]);

  return (
    <AppErrorBoundary>
      <div className="app-shell">
        <Toolbar onAddWidgetClick={() => setShowAddPanel(true)} />
        <main className="app-main">
          <DashboardShell />
        </main>
        {showAddPanel && <AddWidgetPanel onClose={() => setShowAddPanel(false)} />}
      </div>
    </AppErrorBoundary>
  );
}

export default App;
