"""
bloom_rose_particles.py
Referência matemática da rosa paramétrica em espiral (Nylander / Bloom)
utilizada como inspiração para a aura de partículas e hélice verde no WebGL.
"""
import math
import numpy as np


def generate_parametric_rose(n_petals: int = 52000):
    """Gera nuvem de pontos 3D da rosa paramétrica em 10 voltas de espiral."""
    rng = np.random.default_rng(42)
    th = rng.uniform(0.0, 20.0 * np.pi, n_petals)
    r = np.sqrt(rng.random(n_petals))
    phi = (np.pi / 2.0) * np.exp(-th / (8.0 * np.pi))

    mod_term = ((3.6 * th) % (2.0 * np.pi)) / np.pi
    petal_wave = 1.0 - 0.5 * (1.25 * (1.0 - mod_term) ** 2 - 0.25) ** 2

    radius = petal_wave * r
    x = radius * np.sin(phi) * np.cos(th)
    y = radius * np.cos(phi)
    z = radius * np.sin(phi) * np.sin(th)
    return np.column_stack((x, y, z))


def ease_out_cubic(t: float) -> float:
    t = max(0.0, min(1.0, t))
    return 1.0 - (1.0 - t) ** 3


if __name__ == "__main__":
    pts = generate_parametric_rose(1000)
    print(f"Pontos gerados para a rosa paramétrica: {pts.shape}")
