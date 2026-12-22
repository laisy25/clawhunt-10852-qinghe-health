# -*- coding: utf-8 -*-
"""生成 / 校验 evidence/MANIFEST.sha256：包内文件逐项 SHA-256（排除 .git、缓存与清单自身）。

用法（包根）：
    python tests/manifest.py            # 重写 evidence/MANIFEST.sha256
    python tests/manifest.py --check    # 校验现有清单与磁盘一致
"""
from __future__ import annotations

import hashlib
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
MANIFEST = ROOT / "evidence" / "MANIFEST.sha256"
SKIP_PARTS = {".git", "__pycache__", ".pytest_cache", "node_modules", ".venv", "tmp"}
MANIFEST_REL = "evidence/MANIFEST.sha256"


def sha256_file(path: Path) -> str:
    h = hashlib.sha256()
    with path.open("rb") as fh:
        for chunk in iter(lambda: fh.read(1 << 16), b""):
            h.update(chunk)
    return h.hexdigest()


def collect() -> list[tuple[str, str]]:
    rows = []
    for p in sorted(ROOT.rglob("*")):
        if not p.is_file():
            continue
        rel = p.relative_to(ROOT).as_posix()
        if any(part in SKIP_PARTS for part in p.relative_to(ROOT).parts):
            continue
        if rel == MANIFEST_REL:
            continue
        rows.append((rel, sha256_file(p)))
    return rows


def main() -> int:
    rows = collect()
    text = "".join(f"{digest}  {rel}\n" for rel, digest in rows)
    if "--check" in sys.argv:
        if not MANIFEST.exists():
            print("[fail] evidence/MANIFEST.sha256 不存在")
            return 1
        if MANIFEST.read_bytes() != text.encode("utf-8"):
            print("[fail] MANIFEST.sha256 与磁盘不一致，请重新运行 python tests/manifest.py")
            return 1
        print(f"[ok] MANIFEST.sha256 与磁盘一致（{len(rows)} 个文件）")
        return 0
    MANIFEST.parent.mkdir(parents=True, exist_ok=True)
    MANIFEST.write_bytes(text.encode("utf-8"))
    print(f"[ok] 已写入 evidence/MANIFEST.sha256（{len(rows)} 个文件）")
    return 0


if __name__ == "__main__":
    sys.exit(main())
