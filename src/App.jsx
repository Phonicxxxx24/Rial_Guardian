import { useEffect, useMemo, useRef, useState } from 'react';
import confetti from 'canvas-confetti';
import BlockVisualizer from './components/BlockVisualizer';
import EventLog from './components/EventLog';
import PriceChart from './components/PriceChart';

const INITIAL_STATE = {
  currentPrice: 85000,
  triggerPrice: 80000,
  isTriggered: false,
  reservedSlot: null,
  currentBlock: 48200,
  isCongested: false,
  isExecuted: false,
  executedBlock: null,
  logs: []
};

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

function App() {
  const [currentPrice, setCurrentPrice] = useState(INITIAL_STATE.currentPrice);
  const [triggerPrice, setTriggerPrice] = useState(INITIAL_STATE.triggerPrice);
  const [triggerDraft, setTriggerDraft] = useState(String(INITIAL_STATE.triggerPrice));
  const [currentBlock, setCurrentBlock] = useState(INITIAL_STATE.currentBlock);
  const [isCongested, setIsCongested] = useState(INITIAL_STATE.isCongested);
  const [isExecuted, setIsExecuted] = useState(INITIAL_STATE.isExecuted);
  const [executedBlock, setExecutedBlock] = useState(INITIAL_STATE.executedBlock);
  const [reservedSlot, setReservedSlot] = useState(INITIAL_STATE.reservedSlot);
  const [isTriggered, setIsTriggered] = useState(INITIAL_STATE.isTriggered);
  const [logs, setLogs] = useState(INITIAL_STATE.logs);
  const [demoPlaying, setDemoPlaying] = useState(false);
  const [currentScenario, setCurrentScenario] = useState(1);
  const [executionPulse, setExecutionPulse] = useState(0);
  const [showReserveManifest, setShowReserveManifest] = useState(false);
  const [reserveManifest, setReserveManifest] = useState(null);
  const triggerPriceRef = useRef(triggerPrice);
  const reservedSlotRef = useRef(reservedSlot);
  const isTriggeredRef = useRef(isTriggered);
  const isExecutedRef = useRef(isExecuted);
  const currentPriceRef = useRef(currentPrice);
  const currentBlockRef = useRef(currentBlock);
  const isCongestedRef = useRef(isCongested);

  useEffect(() => {
    triggerPriceRef.current = triggerPrice;
  }, [triggerPrice]);

  useEffect(() => {
    reservedSlotRef.current = reservedSlot;
  }, [reservedSlot]);

  useEffect(() => {
    isTriggeredRef.current = isTriggered;
  }, [isTriggered]);

  useEffect(() => {
    isExecutedRef.current = isExecuted;
  }, [isExecuted]);

  useEffect(() => {
    currentPriceRef.current = currentPrice;
  }, [currentPrice]);

  useEffect(() => {
    currentBlockRef.current = currentBlock;
  }, [currentBlock]);

  useEffect(() => {
    isCongestedRef.current = isCongested;
  }, [isCongested]);

  const buildSimulationId = () => {
    const rand = Math.random().toString(36).slice(2, 10);
    return `NODE_SIM_CONF_${rand}`;
  };

  const addLog = (message) => {
    const timestamp = new Date().toLocaleTimeString('en-US', {
      hour12: false,
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit'
    });

    setLogs((prev) => [`[${timestamp}] ${message}`, ...prev]);
  };

  const launchConfetti = () => {
    confetti({
      particleCount: 110,
      spread: 80,
      origin: { y: 0.55 },
      colors: ['#00FFAA', '#FFD700', '#FFFFFF', '#FF4444']
    });
  };

  const clearToInitial = (withLog = false, congested = INITIAL_STATE.isCongested) => {
    setCurrentPrice(INITIAL_STATE.currentPrice);
    setTriggerPrice(INITIAL_STATE.triggerPrice);
    setTriggerDraft(String(INITIAL_STATE.triggerPrice));
    setCurrentBlock(INITIAL_STATE.currentBlock);
    setIsCongested(congested);
    setIsExecuted(INITIAL_STATE.isExecuted);
    setExecutedBlock(INITIAL_STATE.executedBlock);
    setReservedSlot(INITIAL_STATE.reservedSlot);
    setIsTriggered(INITIAL_STATE.isTriggered);
    setLogs([]);
    setShowReserveManifest(false);
    setReserveManifest(null);

    if (withLog) {
      addLog('Demo state reset.');
    }
  };
  const applyTrigger = () => {
    const parsed = Number(triggerDraft);
    if (Number.isNaN(parsed) || parsed < 70000 || parsed > 90000) {
      addLog('Trigger price must be between $70,000 and $90,000.');
      return;
    }

    setTriggerPrice(parsed);
    addLog(`Trigger price set to $${parsed.toLocaleString()}.`);
  };

  const setPrice = (newPrice) => {
    const safeNewPrice = Number(newPrice);
    const prevPrice = currentPriceRef.current;
    const activeTriggerPrice = triggerPriceRef.current;
    const crossedTrigger =
      (prevPrice > activeTriggerPrice && safeNewPrice <= activeTriggerPrice) ||
      (prevPrice < activeTriggerPrice && safeNewPrice >= activeTriggerPrice);

    currentPriceRef.current = safeNewPrice;
    setCurrentPrice(safeNewPrice);

    if (reservedSlotRef.current && !isTriggeredRef.current && !isExecutedRef.current && crossedTrigger) {
      setIsTriggered(true);
      addLog(`Price trigger hit at $${safeNewPrice.toLocaleString()}. Executing reserved slot...`);
      runExecution(reservedSlotRef.current);
      return;
    }

    if (!isCongestedRef.current && !isTriggeredRef.current && !isExecutedRef.current && crossedTrigger) {
      const normalSlot = currentBlockRef.current + 1;
      setIsTriggered(true);
      addLog(`Price trigger hit at $${safeNewPrice.toLocaleString()}. Executing through normal path...`);
      runExecution(normalSlot);
    }
  };

  const reserveSlot = (openManifest = true) => {
    if (currentScenario !== 3) {
      return;
    }

    if (reservedSlot || isExecuted) {
      return;
    }

    const slot = currentBlock + 5;
    const manifest = {
      slot,
      simulationId: buildSimulationId(),
      mode: 'PRECEDENCE',
      scenarioText: 'High congestion routing with deterministic reserve slot execution.'
    };

    setReservedSlot(slot);
    setReserveManifest(manifest);
    if (openManifest) {
      setShowReserveManifest(true);
    }
    addLog(`✓ Slot #${slot} reserved for guaranteed execution.`);
  };

  const runExecution = async (slot) => {
    await wait(2000);
    setCurrentBlock(slot);
    setIsExecuted(true);
    setExecutedBlock(slot);
    addLog(`Execution guaranteed and completed in block #${slot}.`);
    launchConfetti();
  };

  const demoNormalExecution = async () => {
    setDemoPlaying(true);
    setExecutionPulse((prev) => prev + 1);

    try {
      clearToInitial();
      await wait(200);
      addLog('=== NORMAL STATE EXECUTION ===');
      addLog('Setting trigger price at $80,000...');
      setTriggerDraft('80000');
      setTriggerPrice(80000);
      addLog('✓ Trigger set to $80,000');
      await wait(800);

      setIsCongested(false);
      addLog('Network Mode: NORMAL (100% success rate)');
      await wait(800);

      addLog('Simulating price movement from $85,000 to $79,000...');
      const from = 85000;
      const to = 79000;
      const frames = 30;

      for (let i = 1; i <= frames; i += 1) {
        const nextPrice = Math.round(from + ((to - from) * i) / frames);
        setPrice(nextPrice);
        await wait(100);
      }

      await wait(1500);
      addLog('✅ Execution completed without any delays.');
      addLog('Typical latency: ~24ms | Success rate: 100%');
      launchConfetti();
    } finally {
      setDemoPlaying(false);
    }
  };

  const demoCongestionExecution = async () => {
    setDemoPlaying(true);
    setExecutionPulse((prev) => prev + 1);

    try {
      clearToInitial(false, true);
      await wait(200);
      addLog('=== CONGESTION STATE EXECUTION ===');
      addLog('Setting trigger price at $80,000...');
      setTriggerDraft('80000');
      setTriggerPrice(80000);
      addLog('✓ Trigger set to $80,000');
      await wait(600);

      setIsCongested(true);
      addLog('Network Mode: CONGESTION (25% success rate)');
      await wait(800);

      addLog('Simulating price movement from $85,000 to $79,000...');
      const from = 85000;
      const to = 79000;
      const frames = 30;

      for (let i = 1; i <= frames; i += 1) {
        const nextPrice = Math.round(from + ((to - from) * i) / frames);
        setPrice(nextPrice);
        await wait(100);
      }

      await wait(800);
      addLog('⚠️ Without slot reservation: execution unreliable.');
      addLog('75% of transactions fail on congested network.');
      addLog('Typical latency: >500ms | Success rate: 25%');
      addLog('❌ Price trigger hit but no reserved slot = execution failure risk.');
    } finally {
      setDemoPlaying(false);
    }
  };

  const demoCongestionWithReserve = async () => {
    setDemoPlaying(true);
    setExecutionPulse((prev) => prev + 1);

    try {
      clearToInitial(false, true);
      await wait(200);
      addLog('=== CONGESTION + RESERVE SLOT PROTECTION ===');
      addLog('Setting trigger price at $80,000...');
      setTriggerDraft('80000');
      setTriggerPrice(80000);
      addLog('✓ Trigger set to $80,000');
      await wait(600);

      const reservedSlotNum = INITIAL_STATE.currentBlock + 5;
      setReservedSlot(reservedSlotNum);
      setReserveManifest({
        slot: reservedSlotNum,
        simulationId: buildSimulationId(),
        mode: 'PRECEDENCE',
        scenarioText: 'High congestion routing with deterministic reserve slot execution.'
      });
      addLog(`✓ Slot #${reservedSlotNum} pre-booked and locked in.`);
      await wait(700);

      setIsCongested(true);
      addLog('Network Mode: CONGESTION (normally 75% fail)');
      await wait(600);

      addLog('Simulating price movement from $85,000 to $79,000...');
      const from = 85000;
      const to = 79000;
      const frames = 30;

      for (let i = 1; i <= frames; i += 1) {
        const nextPrice = Math.round(from + ((to - from) * i) / frames);
        setPrice(nextPrice);
        await wait(100);
      }

      await wait(900);
      addLog(`✅ GUARANTEED EXECUTION in block #${reservedSlotNum}.`);
      addLog('Reserve slot bypasses congestion. 100% execution certainty.');
      addLog('Zero slippage. Deterministic outcome.');
      launchConfetti();
    } finally {
      setDemoPlaying(false);
    }
  };

  const switchScenario = (scenario) => {
    setCurrentScenario(scenario);
    clearToInitial(false, scenario !== 1);
  };

  const controlsDisabled = demoPlaying;

  const scenarioDescriptions = {
    1: {
      title: 'Normal Execution',
      subtitle: 'Healthy network, 100% success rate',
      buttonColor: 'rialo-accent'
    },
    2: {
      title: 'Congestion Failure',
      subtitle: 'Network under stress, 25% success rate',
      buttonColor: 'rialo-danger'
    },
    3: {
      title: 'Congestion + Reserve',
      subtitle: 'Network stressed, but slot guarantees execution',
      buttonColor: 'rialo-gold'
    }
  };

  const scenario = scenarioDescriptions[currentScenario];

  return (
    <main className="min-h-screen bg-rialo-bg px-4 py-6 sm:px-6 lg:px-8">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-6">
        <header className="glass-card animate-slideUp rounded-2xl bg-rialo-card p-5 sm:p-6">
          <div className="mb-4">
            <h1 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">Rial Guardian</h1>
            <p className="mt-1 text-sm text-slate-400">
              Visual demo of reserve-slot execution under high congestion.
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            {[1, 2, 3].map((num) => (
              <button
                key={num}
                type="button"
                onClick={() => switchScenario(num)}
                disabled={controlsDisabled}
                className={`rounded-lg px-4 py-2.5 font-semibold transition ${
                  currentScenario === num
                    ? `bg-${scenarioDescriptions[num].buttonColor} text-rialo-bg border border-${scenarioDescriptions[num].buttonColor}`
                    : 'border border-white/20 bg-white/5 text-white hover:border-white/40'
                } disabled:cursor-not-allowed disabled:opacity-50`}
              >
                Scenario {num}
              </button>
            ))}
          </div>
        </header>

        <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-white/10 bg-black/20 px-4 py-3 sm:px-5">
          <div>
            <p className={`text-lg font-semibold text-${scenario.buttonColor}`}>{scenario.title}</p>
            <p className="text-sm text-slate-400">{scenario.subtitle}</p>
          </div>

          <div className="flex gap-3">
            <div className="rounded-lg border border-white/10 px-3 py-2 text-sm">
              <span className="mr-2 text-slate-400">Network</span>
              <span
                className={`inline-block h-3 w-3 rounded-full ${
                  isCongested ? 'bg-rialo-danger shadow-[0_0_10px_#E8E3D5]' : 'bg-rialo-accent shadow-[0_0_10px_#A9DDD3]'
                }`}
              />
            </div>
            <div className="rounded-lg border border-white/10 px-3 py-2 text-sm">
              <span className="mr-2 text-slate-400">Block</span>
              <span className="font-semibold text-rialo-accent">#{currentBlock}</span>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          <div className="lg:col-span-2">
            <BlockVisualizer
              startBlock={48200}
              count={31}
              currentBlock={currentBlock}
              reservedSlot={reservedSlot}
              isCongested={isCongested}
              executedBlock={executedBlock}
              simulationMode={isCongested ? 'congested' : 'normal'}
              currentScenario={currentScenario}
              executionPulse={executionPulse}
            />
          </div>

          <div className="space-y-4">
            <PriceChart
              currentPrice={currentPrice}
              triggerPrice={triggerPrice}
              isTriggered={isTriggered}
              executedPrice={executedBlock}
            />

            <div className="glass-card rounded-2xl bg-rialo-card p-4 sm:p-5">
              <h3 className="text-lg font-semibold">Execution Status</h3>
              <p className="mt-1 text-xs text-slate-400">Final outcome</p>

              <div className="mt-4 rounded-xl border border-white/10 bg-black/30 p-4">
                <p className="text-sm font-semibold text-slate-200">
                  {isExecuted && executedBlock ? (
                    <span className="text-rialo-accent">✅ Executed in block #{executedBlock}</span>
                  ) : isTriggered && reservedSlot ? (
                    <span className="text-yellow-400">⏳ Trigger crossed, waiting...</span>
                  ) : (
                    <span>Waiting for trigger...</span>
                  )}
                </p>
              </div>

              <div className="mt-4 space-y-2 rounded-lg border border-white/10 bg-black/20 p-3 text-xs text-slate-300">
                <p>
                  <span className="text-slate-400">Mode:</span>
                  <span className="ml-2 font-semibold">{isCongested ? '🔴 CONGESTED' : '🟢 NORMAL'}</span>
                </p>
                <p>
                  <span className="text-slate-400">Reserved:</span>
                  <span className="ml-2 font-semibold">{reservedSlot ? `#${reservedSlot}` : 'None'}</span>
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="glass-card rounded-2xl bg-rialo-card p-4 sm:p-5">
          <h2 className="text-lg font-semibold">Price Monitor & Trigger</h2>
          <p className="mt-1 text-sm text-slate-400">Set trigger price and watch price movement execute your reserved slot when triggered.</p>

          <div className="mt-4 rounded-xl border border-rialo-accent/25 bg-black/25 p-4">
            <p className="text-xs uppercase tracking-widest text-slate-400">Current BTC Price</p>
            <p className="mt-2 text-4xl font-black text-rialo-accent sm:text-5xl">
              ${currentPrice.toLocaleString()}
            </p>
          </div>

          <div className="mt-5">
            <input
              type="range"
              min="70000"
              max="90000"
              value={currentPrice}
              disabled={controlsDisabled}
              onChange={(event) => setPrice(Number(event.target.value))}
              className="w-full"
            />
            <div className="mt-1 flex justify-between text-xs text-slate-500">
              <span>$70K</span>
              <span>$90K</span>
            </div>
          </div>

          <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-[1fr_auto]">
            <input
              type="number"
              min="70000"
              max="90000"
              value={triggerDraft}
              disabled={controlsDisabled}
              onChange={(event) => setTriggerDraft(event.target.value)}
              className="rounded-lg border border-white/15 bg-rialo-bg px-3 py-2 text-white outline-none transition focus:border-rialo-accent focus:ring-1 focus:ring-rialo-accent"
              aria-label="Trigger price"
            />
            <button
              type="button"
              disabled={controlsDisabled}
              onClick={applyTrigger}
              className="rounded-lg bg-rialo-accent px-4 py-2 font-semibold text-rialo-bg transition hover:brightness-105 disabled:cursor-not-allowed disabled:opacity-50"
            >
              Set Trigger
            </button>
          </div>

          <div className="mt-3 flex flex-wrap gap-2">
            {[75000, 80000, 85000].map((preset) => (
              <button
                key={preset}
                type="button"
                disabled={controlsDisabled}
                onClick={() => {
                  setTriggerDraft(String(preset));
                  setTriggerPrice(preset);
                  addLog(`Trigger price set to $${preset.toLocaleString()} via preset.`);
                }}
                className="rounded-lg border border-white/15 bg-white/5 px-3 py-1.5 text-sm text-white transition hover:border-rialo-accent hover:text-rialo-accent disabled:cursor-not-allowed disabled:opacity-50"
              >
                ${Math.round(preset / 1000)}K
              </button>
            ))}
          </div>

          {currentScenario === 3 ? (
            <button
              type="button"
              onClick={reserveSlot}
              disabled={controlsDisabled || Boolean(reservedSlot) || isExecuted}
              className="mt-4 w-full rounded-lg border border-rialo-gold/50 bg-rialo-gold/10 px-4 py-2 font-semibold text-rialo-gold transition hover:bg-rialo-gold/20 disabled:cursor-not-allowed disabled:opacity-40"
            >
              Reserve Execution Slot
            </button>
          ) : (
            <p className="mt-3 rounded-lg border border-white/10 bg-black/20 px-3 py-2 text-xs text-slate-400">
              Reserve slot is available only in Scenario 3.
            </p>
          )}
        </div>

        <div className="glass-card rounded-2xl bg-rialo-card p-4 sm:p-5">
          <div className="mb-3 flex items-center justify-between">
            <h3 className="text-lg font-semibold">Run Demo</h3>
            <span className="text-xs text-slate-400">Auto-runs scenario visualization</span>
          </div>

          <button
            type="button"
            onClick={
              currentScenario === 1
                ? demoNormalExecution
                : currentScenario === 2
                  ? demoCongestionExecution
                  : demoCongestionWithReserve
            }
            disabled={controlsDisabled}
            className={`w-full rounded-lg px-4 py-3 font-semibold transition ${
              currentScenario === 1
                ? 'border border-rialo-accent/40 bg-rialo-accent/20 text-rialo-accent hover:bg-rialo-accent/30'
                : currentScenario === 2
                  ? 'border border-rialo-danger/40 bg-rialo-danger/20 text-rialo-danger hover:bg-rialo-danger/30'
                  : 'border border-rialo-gold/40 bg-rialo-gold/20 text-rialo-gold hover:bg-rialo-gold/30'
            } disabled:cursor-not-allowed disabled:opacity-50`}
          >
            {demoPlaying ? (
              <>
                <span className="inline-block animate-spin mr-2">⟳</span>
                Demo Running...
              </>
            ) : (
              'Start Scenario Demo'
            )}
          </button>

          <button
            type="button"
            onClick={() => clearToInitial(true, currentScenario !== 1)}
            disabled={controlsDisabled}
            className="mt-2 w-full rounded-lg border border-white/20 bg-white/5 px-4 py-2 font-semibold text-white transition hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-50"
          >
            Reset
          </button>
        </div>

        {showReserveManifest && reserveManifest ? (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
            <div className="relative w-full max-w-4xl rounded-3xl border border-rialo-accent/35 bg-rialo-bg p-6 shadow-[0_0_0_1px_rgba(169,221,211,0.10),0_24px_70px_rgba(0,0,0,0.7)] sm:p-10">
              <button
                type="button"
                onClick={() => setShowReserveManifest(false)}
                className="absolute right-5 top-5 text-3xl leading-none text-slate-500 transition hover:text-slate-200"
                aria-label="Close reserve manifest"
              >
                ×
              </button>

              <p className="text-4xl font-black uppercase italic tracking-tight text-white sm:text-5xl">Execution Manifest</p>
              <p className="mt-2 font-mono text-xl uppercase tracking-[0.12em] text-rialo-accent">Simulation Slot Lock Verified</p>

              <div className="mt-8 grid gap-5 lg:grid-cols-[1.1fr_1fr]">
                <div className="rounded-3xl border border-white/10 bg-white/[0.02] p-6">
                  <p className="text-xs font-semibold uppercase tracking-[0.12em] text-slate-500">Relatable Impact</p>
                  <div className="mt-4 flex items-center gap-4">
                    <div className="flex h-14 w-14 items-center justify-center rounded-full bg-rialo-accent/15 text-2xl text-rialo-accent">⚡</div>
                    <div>
                      <p className="text-2xl font-bold text-white">Priority Execution Lane</p>
                      <p className="text-sm italic text-slate-400">Rial Guardian Engine</p>
                    </div>
                  </div>

                  <p className="mt-5 text-lg text-slate-300">
                    <span className="font-semibold text-rialo-accent">Scenario:</span> {reserveManifest.scenarioText}
                  </p>
                  <p className="mt-4 text-lg text-slate-300">
                    <span className="font-semibold text-rialo-accent">Result:</span> Decision gate allocates reserved passage at block #{reserveManifest.slot}.
                  </p>
                </div>

                <div className="space-y-4">
                  <div className="rounded-3xl border border-rialo-accent/25 bg-rialo-accent/5 p-6">
                    <p className="text-xl font-bold uppercase tracking-wide text-rialo-accent">SDK Integration</p>
                    <pre className="mt-3 overflow-x-auto text-base text-slate-300">
{`rialo.secure({
  slot: ${reserveManifest.slot},
  mode: "${reserveManifest.mode}"
});`}
                    </pre>
                  </div>

                  <div className="rounded-2xl border border-white/10 bg-white/[0.04] px-5 py-4 font-mono text-sm text-slate-400">
                    SIM_ID: {reserveManifest.simulationId}
                  </div>

                  <button
                    type="button"
                    onClick={() => setShowReserveManifest(false)}
                    className="w-full rounded-2xl bg-rialo-accent px-6 py-4 text-lg font-black uppercase tracking-[0.08em] text-rialo-bg transition hover:brightness-95"
                  >
                    Continue Exploring
                  </button>
                </div>
              </div>
            </div>
          </div>
        ) : null}

        <EventLog logs={logs} />
      </div>
    </main>
  );
}

export default App;
