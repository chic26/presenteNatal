"""
natal_scene_exporter.py
Módulo Python estruturado com classes (class) e funções (def) para calcular
coordenadas paramétricas das flores e integrar com o front-end WebGL.
"""
import json
import math
from dataclasses import dataclass, asdict
from typing import List


@dataclass
class FlowerNode:
    x: float
    z: float
    height: float
    size: float
    variant: int


class RoseBouquetBuilder:
    """Constrói a disposição paramétrica das rosas 3D do buquê."""

    def __init__(self, center_x: float = 0.0, center_z: float = 4.0):
        self.center_x = center_x
        self.center_z = center_z
        self.roses: List[FlowerNode] = []

    def add_rose(self, x: float, z: float, height: float, size: float, variant: int) -> None:
        self.roses.append(FlowerNode(x=x, z=z, height=height, size=size, variant=variant))

    def build_default_bouquet(self) -> List[FlowerNode]:
        coords = [
            (-19, 1, 31, 8.2, 0),
            (-11, -5, 38, 8.8, 1),
            (0, 2, 43, 9.4, 2),
            (11, -4, 38, 8.8, 3),
            (19, 2, 30, 8.0, 1),
            (-5, 9, 35, 8.4, 2),
            (7, 9, 34, 8.5, 0),
            (-22, 8, 27, 7.4, 3),
            (23, 8, 27, 7.4, 2),
        ]
        for item in coords:
            self.add_rose(*item)
        return self.roses

    def to_json(self) -> str:
        return json.dumps([asdict(r) for r in self.roses], indent=2)


def generate_scene_manifest() -> dict:
    """Função utilitária que gera o manifesto completo da cena de Natal."""
    builder = RoseBouquetBuilder()
    builder.build_default_bouquet()
    return {
        "title": "Para você 🎄",
        "audio_track": "assets/audio/Christmas_Is_You_Make_My_Wish_Come_True.mp3",
        "roses_count": len(builder.roses),
        "family_photos": [
            "fotos/familia1.jpeg",
            "fotos/familia2.jpeg",
            "fotos/filhos.jpeg",
            "fotos/nessa.jpeg",
        ],
    }


if __name__ == "__main__":
    print(json.dumps(generate_scene_manifest(), indent=2, ensure_ascii=False))
