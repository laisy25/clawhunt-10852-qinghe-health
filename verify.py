# -*- coding: utf-8 -*-
"""一键复核（干净环境）：数据一致 → 清单一致 → 独立复算一致 → 44 项离线 E2E。

用法（包根）：
    python verify.py              # 全部四步（需要 pytest / Playwright / Chromium）
    python verify.py --skip-tests # 只跑前三步（不需要浏览器）
"""
from __future__ import annotations

import os
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent


def spawn_kwargs() -> dict:
    if os.name == "nt":
        kw = {"creationflags": 0x08000000}  # CREATE_NO_WINDOW
        si = subprocess.STARTUPINFO()
        si.dwFlags |= subprocess.STARTF_USESHOWWINDOW
        si.wShowWindow = 0
        kw["startupinfo"] = si
        return kw
    return {}


def main() -> int:
    skip_tests = "--skip-tests" in sys.argv
    steps = [
        ("1/4 数据与生成器一致", [sys.executable, "input/generate.py", "--check"]),
        ("2/4 文件清单一致", [sys.executable, "tests/manifest.py", "--check"]),
        ("3/4 独立复算一致", [sys.executable, "tests/dump_oracle.py", "--check"]),
    ]
    if not skip_tests:
        steps.append(("4/4 44 项离线 E2E", [sys.executable, "-m", "pytest", "-q"]))
    failed = []
    for title, args in steps:
        print(f"\n=== {title} ===")
        r = subprocess.run(args, cwd=str(ROOT), capture_output=True, text=True, encoding="utf-8", errors="replace", **spawn_kwargs())
        out = (r.stdout or "") + (r.stderr or "")
        tail = [ln for ln in out.strip().splitlines() if ln.strip()][-3:]
        for ln in tail:
            print("  " + ln)
        if r.returncode != 0:
            failed.append(title)
    if failed:
        print("\n[FAIL] 未通过：" + "；".join(failed))
        return 1
    print("\n[ok] 全部复核通过" + ("（已跳过 E2E）" if skip_tests else "（44 passed）"))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
