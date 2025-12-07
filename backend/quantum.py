import numpy as np
from qiskit import QuantumCircuit, transpile
from qiskit_aer import Aer
from math import gcd

def qft_rotations(circuit, n):
    """Performs qft on the first n qubits in circuit (without swaps)"""
    if n == 0:
        return circuit
    n -= 1
    circuit.h(n)
    for qubit in range(n):
        circuit.cp(np.pi/2**(n-qubit), qubit, n)
    qft_rotations(circuit, n)

def swap_registers(circuit, n):
    for qubit in range(n//2):
        circuit.swap(qubit, n-qubit-1)

def make_qft(n):
    """General QFT circuit"""
    circuit = QuantumCircuit(n)
    qft_rotations(circuit, n)
    swap_registers(circuit, n)
    return circuit

from math import ceil, log2, gcd
from qiskit.circuit.library import UnitaryGate

def generic_period_finding(a: int, N: int, n_count: int = None):
    """
    Creates a generic period finding circuit for f(x) = a^x mod N.
    Uses classical matrix construction for the unitary operators (efficient for small N).
    """
    if gcd(a, N) != 1:
        raise ValueError(f"Base {a} must be coprime to modulus {N}")
        
    n_target = ceil(log2(N))
    # Ensure optimal counting qubits (2*n is standard, but we cap it to 10-12 for performance if needed)
    if n_count is None:
        n_count = 2 * n_target
        
    qc = QuantumCircuit(n_count + n_target, n_count)
    
    # 1. Initialize Counting Qubits to |+>
    for q in range(n_count):
        qc.h(q)
        
    # 2. Initialize Target Register to |1>
    # In Qiskit (Little Endian), the first qubit of the register represents 2^0 = 1.
    qc.x(n_count)
    
    # 3. Apply Controlled-Unitaries
    # We apply C-U^(2^j) where U|y> = |y*a mod N>
    target_qubits = list(range(n_count, n_count + n_target))
    
    dim = 2 ** n_target
    
    for q_ctrl in range(n_count):
        power = 2 ** q_ctrl
        multiplier = pow(a, power, N)
        
        # Construct the Permutation Matrix for Multiply-by-a^power mod N
        matrix = np.zeros((dim, dim), dtype=complex)
        for y in range(dim):
            if y < N:
                val = (y * multiplier) % N
                matrix[val, y] = 1
            else:
                # Identity for invalid states >= N
                matrix[y, y] = 1
                
        # Create Controlled Gate
        # label helps visualization
        # Note: 'control(1)' creates a controlled version of this unitary
        c_u = UnitaryGate(matrix, label=f"*{a}^{power}").control(1)
        
        qc.append(c_u, [q_ctrl] + target_qubits)
        
    # 4. Inverse QFT on Counting Register
    qft_dagger = make_qft(n_count).inverse().to_gate()
    qft_dagger.name = "QFT†"
    qc.append(qft_dagger, range(n_count))
    
    # 5. Measure Counting Register
    qc.measure(range(n_count), range(n_count))
    
    return qc

def simulate_period_finding(a: int, N: int = 15, n_qubits: int = None, shots: int = 1000):
    # n_qubits argument now is technically n_count, or we just ignore it to rely on auto-calc
    qc = generic_period_finding(a, N, n_count=n_qubits)
    backend = Aer.get_backend('qasm_simulator')
    qc = transpile(qc, backend)
    job = backend.run(qc, shots=shots)
    result = job.result()
    
    # Parse results
    counts = result.get_counts()
    int_counts = {}
    for bitstring, count in counts.items():
        integer_val = int(bitstring, 2)
        int_counts[integer_val] = count
        
    return int_counts
