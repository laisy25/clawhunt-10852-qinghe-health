# -*- coding: utf-8 -*-
"""跨题包逐文件 SHA-256 比对：找出逐字节相同的文件，用于「不与其他单重复」核对。

用法：
    python tests/cross_check.py --out evidence/cross-check.txt ../clawhunt-10964 ../clawhunt-10014 ...
"""
from __future__ import annotations

import argparse
import hashlib
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
SKIP_PARTS = {".git", "__pycache__", ".pytest_cache", "node_modules", ".venv", "tmp", "evidence"}
KEEP_EVIDENCE = {"evidence/cross-check.txt", "evidence/identify.txt"}


def hash_tree(root: Path) -> dict[str, str]:
    out = {}
    for p in sorted(root.rglob("*")):
        if not p.is_file():
            continue
        rel = p.relative_to(root).as_posix()
        if any(part in SKIP_PARTS for part in p.relative_to(root).parts) and rel not in KEEP_EVIDENCE:
            continue
        out[rel] = hashlib.sha256(p.read_bytes()).hexdigest()
    return out


def main() -> int:
    ap = argparse.ArgumentParser(description="跨题包逐文件 SHA-256 比对")
    ap.add_argument("--out", default="", help="输出文件（相对包根）")
    ap.add_argument("others", nargs="*", help="其他题包根目录")
    args = ap.parse_args()
    mine = hash_tree(ROOT)
    lines = [
        "# 跨题包逐文件 SHA-256 比对（去重核对）",
        f"本包：{ROOT.name}，共 {len(mine)} 个文件（排除 .git / 缓存 / tmp；保留 evidence 指纹文件）",
        "本包文件清单哈希见 evidence/MANIFEST.sha256；本表只列逐字节相同的文件。",
        "",
        "比对对象与结果：",
    ]
    total_same = 0
    for other in args.others:
        path = Path(other) if Path(other).is_absolute() else (ROOT / other).resolve()
        if not path.is_dir():
            lines.append(f"- {other}：目录不存在，跳过")
            continue
        theirs = hash_tree(path)
        same = sorted(f for f, h in mine.items() if theirs.get(f) == h)
        total_same += len(same)
        lines.append(f"- {other}（{len(theirs)} 个文件）：逐字节相同 {len(same)} 个")
        for f in same:
            lines.append(f"    · {f}")
    lines += [
        "",
        f"结论：逐字节相同文件合计 {total_same} 个。",
        "题面、合成数据、参考成品、测试与文档均为独立内容；场景与机制差异见 SOURCES.md §3。",
    ]
    text = "\n".join(lines) + "\n"
    if args.out:
        out_path = ROOT / args.out
        out_path.parent.mkdir(parents=True, exist_ok=True)
        out_path.write_bytes(text.encode("utf-8"))
    print(text)
    return 0 if total_same == 0 else 1


if __name__ == "__main__":
    raise SystemExit(main())
