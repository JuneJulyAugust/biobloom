# Campbell OCR Run Runbook

## 1. One-time setup
```bash
source .venv/bin/activate
pip install -e ".[ocr]"          # installs mlx-vlm (Apple Silicon)
campbell-ocr --status --all      # sanity: prints 0/1443 done, complete=False
```

## 2. Pilot (chapters 1 + 2) — do this before the full run
```bash
campbell-ocr --chapters 1,2 --keep-page-images 2>&1 | tee raw/campbell-12e/pilot.log
campbell-ocr --status --chapters 1,2
```
Inspect `raw/campbell-12e/pages/ch01_*/` and `ch02_*/` for reading order, figure
crops, and captions. Re-tune parsing then `campbell-ocr --chapters 1,2 --reparse`
(seconds, no model).

## 3. Full detached run (survives terminal close + Claude limit)
```bash
nohup campbell-ocr --all >> raw/campbell-12e/run.log 2>&1 &
echo $! > raw/campbell-12e/run.pid
```
The process is independent of any Claude session. Progress at any time:
```bash
campbell-ocr --status --all
tail -n 5 raw/campbell-12e/run.log
```
Restart after a crash/reboot (idempotent — skips done pages):
```bash
nohup campbell-ocr --all >> raw/campbell-12e/run.log 2>&1 &
echo $! > raw/campbell-12e/run.pid
```

## 4. Claude supervisor kickstart prompt (paste into Claude Code)

> Supervise the Campbell OCR run to completion across usage-limit resets.
> Loop:
> 1. Run `campbell-ocr --status --all`. If `complete=True`, stop and report.
> 2. Check the process: `kill -0 $(cat raw/campbell-12e/run.pid) 2>/dev/null`.
>    If dead and not complete, relaunch:
>    `nohup campbell-ocr --all >> raw/campbell-12e/run.log 2>&1 & echo $! > raw/campbell-12e/run.pid`.
> 3. Note `done`/`total` and the delta since last check (detect a stalled process:
>    done unchanged across two checks while the process is alive → log tail, then
>    restart it).
> 4. Schedule the next wake-up:
>    - If far from the 5-hour limit: wake in ~20–30 min (the detached process does
>      the real work; frequent polling wastes tokens).
>    - If near/at the 5-hour limit: schedule the next wake **past the reset**
>      (e.g. ~5h10m out) so the loop resumes after the lockout clears. The OCR
>      process keeps running during the lockout.
> Continue until `complete=True`. Then run `campbell-ocr --status --all` once more
> and report total pages + any pages whose `raw_ocr/page_NNNN.txt` starts with
> `[ERROR]` (retry those with `campbell-ocr --pages N --force`).
