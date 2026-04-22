const EventLog = ({ logs }) => {
  return (
    <div className="glass-card rounded-2xl bg-rialo-card p-4 sm:p-5">
      <div className="mb-3 flex items-center justify-between">
        <h3 className="text-lg font-semibold">Event Log</h3>
        <span className="text-xs text-slate-400">Newest entries first</span>
      </div>

      <p className="mb-3 text-sm text-slate-400">
        This feed captures every simulated action, including reservation, congestion, and final execution.
      </p>

      <div className="max-h-64 overflow-auto rounded-xl border border-white/10 bg-black/20 p-3 font-mono text-xs sm:max-h-80">
        {logs.length === 0 ? (
          <p className="text-slate-400">No events yet.</p>
        ) : (
          <ul className="space-y-2">
            {logs.map((entry, index) => (
              <li key={`${entry}-${index}`} className="text-slate-200">
                {entry}
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
};

export default EventLog;
