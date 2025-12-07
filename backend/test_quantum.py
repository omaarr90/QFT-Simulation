from quantum import simulate_period_finding
import unittest

class TestQuantum(unittest.TestCase):
    def test_modular_exponentiation_period(self):
        # Case a=7, N=15. Order r=4.
        # Peaks should be around multiples of 2^n / r = 16/4 = 4.
        # So peaks at 0, 4, 8, 12.
        
        # We need to mock backend or run simulation if qiskit is installed
        try:
            counts = simulate_period_finding(7, n_qubits=4, shots=100)
            print("Counts:", counts)
            # Check if majority of shots are in 0, 4, 8, 12
            valid_outcomes = [0, 4, 8, 12]
            hits = sum(counts.get(k, 0) for k in valid_outcomes)
            total = sum(counts.values())
            print(f"Hits on valid periods: {hits}/{total}")
            self.assertTrue(hits > 0.8 * total, "Most shots should be on the peaks")
        except Exception as e:
            print(f"Simulation failed (maybe dependencies not ready): {e}")
            raise e

if __name__ == '__main__':
    unittest.main()
