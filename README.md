# Pairs trading

Mean reversion in same-sector pairs of NSE F&O stocks: a live page and the research behind it. Paper results only, not investment advice.

## The page
- **Signals:** new signals, exits due and open trades at the latest close.
- **Pairs:** 40 pairs with their record, price ratio and bands, Z-score with extremes, rebased prices and rolling correlation.
- **Trades:** every trade since January 2025, with a CSV download.
- **Tests:** what was tried and what it showed, with workbooks.
- **Rules:** the rules and their limits.

## Base rule
Price ratio on 20-session bands. Enter at the next close after it first closes 1.95 or more standard deviations from its average (skipped at 2.5 or more). Exit at the next close after it is back at the average, or 2.5 or more away on the same side. Equal money, 0.3% assumed cost per trade. The 30 DMA layer is a tag, not a condition.

To 30 Dec 2026 it is about break-even: +0.11% a trade (±0.16) over 684 trades. Settings are in `config/rules.json` and `config/pairs.json`.

## How it updates
`node build.js` reads prices and F&O membership from the published Daily Tape page and writes `site/`. GitHub Actions runs it on each push to `main`, on weekday evenings and every morning. If the source page is missing, locked or changed, the build fails and the last good page stays up. GitHub pauses scheduled runs in a public repository after 60 days without a commit; turn them back on in the Actions tab.

First-time setup: **Settings > Pages > Source: GitHub Actions**, then run the workflow once.

## Research
`research/run_all.sh` reruns every test from `research/data_2026-12-30.html` (frozen prices), rebuilds the workbooks and repeats the separate Python recounts. It takes about 3 minutes and needs Node 20+, Python 3, pandas and openpyxl.

| Test | Script | Recount |
|---|---|---|
| Pairs that reverted most in 2026 | `rank.js`, `pair_replay.js` (shuffles), `explorer.js` | `verify.py` |
| Z-score stops | `stops.js`, `rule.js` | `verify2.py` |
| Quarterly re-picking | `walk.js`, `walk2.js`, `walkx.js` | `verify3.py` |
| Doubling up | `dbl.js` | `verify4.py` |
| Tighter stops, early exits | `tight.js`, `next3.js` | `verify5.py` |
| Jump or drift, three ideas | `jump.js` | `verify6.py` |
| Bollinger Bands, 30 DMA layer | `bb.js`, `bb2.js` | `verify7.py` |
| Stops on the bands | `bbs.js` | `verify8.py` |
| Results-day cooldown | `cool.js`, `pre.js` | `verify9.py` (cooldown only) |
| Other side, band spread, base | `wid.js`, `base.js` | `verify10.py` |

`summary.js` collects the figures for the Tests tab into `results.json`.
