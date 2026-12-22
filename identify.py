# -*- coding: utf-8 -*-
"""题包指纹：对 brief.md 与 input/health.json 取 SHA-256，供去重核对。

用法：
    python identify.py                 # 输出本包 brief / data / key 三列哈希
    python identify.py ../另一题包     # 若 brief 或输入 JSON 与本包逐字节相同，打印「匹配」并退出 1
"""
from __future__ import annotations

import json
import sys
from hashlib import sha256
from pathlib import Path


def fingerprint(root) -> dict:
    root = Path(root)
    brief_path = root / "brief.md"
    data_path = root / "input" / "health.json"
    if not brief_path.is_file() or not data_path.is_file():
        raise FileNotFoundError(f"{root} 不是同结构题包：需要 brief.md 与 input/health.json")
    brief = sha256(brief_path.read_bytes()).hexdigest()
    data = sha256(data_path.read_bytes()).hexdigest()
    return {"brief": brief, "data": data, "key": sha256((brief + data).encode("ascii")).hexdigest()}


def main() -> int:
    here = Path(__file__).resolve().parent
    current = fingerprint(here)
    print(json.dumps(current, indent=2))
    matched = False
    for other in sys.argv[1:]:
        try:
            found = fingerprint(other)
        except FileNotFoundError as exc:
            print(f"{other} 跳过：{exc}")
            continue
        same = [k for k in ("brief", "data", "key") if current[k] == found[k]]
        if same:
            print(f"{other} 匹配 {', '.join(same)}")
            matched = True
        else:
            print(f"{other} 原始文件没有相同指纹")
    return 1 if matched else 0


if __name__ == "__main__":
    sys.exit(main())
