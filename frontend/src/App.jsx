import React, { useState } from 'react';
import Histogram from './components/Histogram';
import ErrorBoundary from './components/ErrorBoundary';

function App() {
  const [N, setN] = useState(15);
  const [a, setA] = useState(7);
  const [coprimes, setCoprimes] = useState([2, 4, 7, 8, 11, 13, 14]); // Initial for 15
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);

  // Math helper
  const gcd = (a, b) => b === 0 ? a : gcd(b, a % b);

  React.useEffect(() => {
    // Recalculate coprimes when N changes
    if (N < 3 || N > 63) return; // Simple validation constraint
    const valid = [];
    for (let i = 2; i < N; i++) {
      if (gcd(i, N) === 1) valid.push(i);
    }
    setCoprimes(valid);
    if (!valid.includes(parseInt(a))) setA(valid[0]); // Reset a if invalid
  }, [N]);

  const handleSimulate = async () => {
    setLoading(true);
    setError(null);
    try {
      // Use localhost explicitly to avoid ambiguity
      const response = await fetch('http://127.0.0.1:8000/simulate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ a: parseInt(a), N: parseInt(N) })
      });
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      const data = await response.json();
      console.log("Backend response:", data);
      if (data.status === 'success') {
        setResult(data.counts);
      } else {
        setError(data.message);
      }
    } catch (err) {
      console.error("Simulation error:", err);
      setError("Failed to connect to backend: " + err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <ErrorBoundary>
      <div className="min-h-screen p-8 flex flex-col items-center max-w-4xl mx-auto">
        <header className="mb-12 text-center">
          <h1 className="text-5xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-purple-500 mb-4">
            Quantum Period Finding
          </h1>
          <p className="text-slate-400 max-w-xl mx-auto">
            Visualize Shor's Algorithm Step: The Quantum Fourier Transform (QFT).
            Finding the period <em>r</em> of the function <code>f(x) = a^x mod N</code>.
          </p>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 w-full">
          <div className="bg-slate-800 p-6 rounded-2xl border border-slate-700 shadow-xl">
            <h2 className="text-2xl font-bold text-white mb-6">Configuration</h2>

            <div className="space-y-6">
              <div>
                <label className="block text-slate-400 mb-2">Modulus (N)</label>
                <input
                  type="number"
                  value={N}
                  onChange={(e) => setN(parseInt(e.target.value) || 0)}
                  className="w-full bg-slate-900 border border-slate-600 rounded-lg p-3 text-white focus:ring-2 focus:ring-cyan-500 outline-none"
                  min="3" max="63"
                />
                <p className="text-xs text-slate-500 mt-1">Integers &lt; 64 supported.</p>
              </div>

              <div>
                <label className="block text-slate-400 mb-2">Base (a)</label>
                <select
                  value={a}
                  onChange={(e) => setA(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-600 rounded-lg p-3 text-white focus:ring-2 focus:ring-cyan-500 outline-none"
                >
                  {coprimes.map(val => (
                    <option key={val} value={val}>{val} (Coprime to {N})</option>
                  ))}
                </select>
                <p className="text-sm text-slate-500 mt-2">
                  We are solving for <code>r</code> in <code>{a}^r = 1 (mod {N})</code>.
                </p>
              </div>

              <button
                onClick={handleSimulate}
                disabled={loading}
                className={`w-full py-3 rounded-lg font-bold text-lg transition-all
                    ${loading
                    ? 'bg-slate-600 cursor-not-allowed'
                    : 'bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 shadow-lg shadow-cyan-500/20'
                  }`}
              >
                {loading ? 'Simulating Quantum Circuit...' : 'Run Simulation'}
              </button>
            </div>

            {error && (
              <div className="mt-4 p-4 bg-red-900/50 border border-red-500/50 rounded-lg text-red-200">
                {error}
              </div>
            )}
          </div>

          <div className="space-y-6">
            <div className="bg-slate-800 p-6 rounded-2xl border border-slate-700 shadow-xl min-h-[300px] flex flex-col justify-center">
              {!result && !loading && (
                <div className="text-center text-slate-500">
                  Run the simulation to see quantum measurement results.
                </div>
              )}
              {result && (
                <ErrorBoundary>
                  <Histogram data={result} />
                </ErrorBoundary>
              )}
            </div>

            {result && (
              <div className="bg-slate-900/50 p-4 rounded-xl border border-slate-800">
                <h4 className="text-cyan-400 font-semibold mb-2">Analysis</h4>
                <p className="text-slate-300 text-sm">
                  The peaks in the histogram correspond to states |y⟩ such that y/2^n ≈ k/r.
                  Observe the spacing between peaks to deduce r.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </ErrorBoundary>
  );
}

export default App;
