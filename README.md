# Pairs trading

Mean reversion in related pairs of NSE F&O stocks: a live page and the research behind it. Paper results only, not investment advice.

## The page
- **Settings at the top:** the band, and the cost of one pair trade (type your own, or switch it off). Scores, Tests and Story always use the 0.3% in `config/rules.json`.
- **Signals:** each new signal with its four charts (price ratio, Z-score, rebased prices, rolling correlation), open trades with result and worst-point bars, and the same charts for any two F&O stocks you pick. Save a pair to run 26 rules on it from 2024 and to add its signals to the page. Saved pairs stay in your browser.
- **Pairs:** 99 pairs chosen by hand on fundamentals, as a list beside one pair's detail: hit rate, result by year and over the last 4 trades, the four charts and its trades. Filter by sector, year, trend or form (won lately, improving, deteriorating, strong record); CSV download.
- **Holding:** pairs where one F&O company is a promoter of the other with 10% or more (`config/holding.json`), on the live rule and counted apart from the list.
- **Trades:** a summary of every trade since January 2023 (2023 comes from `research/data_2023.json` and is used on this tab only; scores use trades from 2024, except “end 2023”) (running total, months, sectors, outcomes, best and worst pairs), then the full list and a CSV download.
- **Tests:** what was tried and what it showed, with workbooks.
- **Story:** what the tests taught, in thirteen short panels. Its figures come from `research/summary.js`.
- **Rules:** the rules and their limits.

A switch at the top of the page changes the band everywhere except Tests and Story: 1.95 (the base rule below) or 2.95 with a stop at 4 for every trade (`alt` in `config/rules.json`). The second band is worked out in the browser with the same code.

## Base rule
Price ratio on 20-session bands. Enter at the next close after it first closes 1.95 or more standard deviations from its average (skipped at 2.5 or more). Exit at the next close after it is back at the moving average, or past the stop. Trades that go with the ratio's own 50 EMA (buying above it, shorting below it) are held past the average, up to the far band 1.95 on the other side, with a stop at 4. Once such a trade has closed past the average, a trailing stop takes over: out at the next close after the ratio gives back 1 standard deviation (of the day it crossed) from its best close since. The stop is a ratio level set on the entry day, 3.5 of that day's standard deviations from that day's average, and it never moves. There is no trade if the ratio is already past it at the entry close. Equal money, 0.3% assumed cost per trade. No entry from 5 sessions before either company's results to 5 after; open trades are kept. A second tag says whether the 50 EMA is on the trade's side of the 100 EMA; it is only a filter on the page. One-day moves of 3 standard deviations (previous 60 daily moves) are flagged.

On the page's 99 pairs for 2024 to 2026 it makes +0.18% a trade (±0.11) over 1,607 trades. With the stop at 3, the rule before, it made +0.10% (±0.11). Until 2 January 2027 the stop followed the moving bands, at 2.5, which made +0.24% (±0.12) but let losses run past 20%.

With that earlier stop, on the earlier 40 pairs (picked on 2024 correlation) from January 2025 to 30 Dec 2026 it is about break-even: +0.11% a trade (±0.16) over 684 trades. On 30 sessions it made −0.01% (±0.23) over 587. The 30-day average filter in the earliest scripts and workbooks is no longer used. Settings are in `config/rules.json` and `config/pairs.json`.

No trade is taken when the pair's score on the day of the signal is under 4 (`minScore`). Those trades are followed on paper only, so scores keep moving. Tests and Story figures from before 2 January 2027, and the averages in this section, count every trade. See `research/minscore.js`.

## How it updates
The page and the build share `lib/bands.js` and `lib/tests.js`. `research/check_page_rules.js` compares their rules with the research scripts, trade by trade (run `run_all.sh` first). Results dates missing from the source are in `config/results_extra.json` (MCX, up to 2026: add its dates by hand after each quarter). The next announced date comes from the source page.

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
| 30-session lookback | `summary.js` with `lib/bands.js` | `verify11.py` |
| Current list against the earlier 40 | `summary.js` with `lib/bands.js` | `verify12.py` |
| India VIX and Nifty 50 DMA regimes | `regime.js`, prices in `regime_index.csv` (NSE daily index files) | `verify13.py` |
| No trades around results | `results_gap.js` | `verify14.py` |
| Pairs by year, recent form, one-day jumps, EMA of the ratio | `review.js` | `verify15.py` |
| Stop trading pairs whose ratio keeps trending, and the 70-pair list | `trending.js` | `verify16.py` |
| A stop level fixed on the entry day | `fixedstop.js` | `verify17.py` |
| Trend trades held to the far band, 50 over 100 EMA, recent form | `trendhold.js`, `form.js` | `verify18.py` |
| Trailing stop once past the average | `trail.js` | `verify19.py` |
| The page's list now | `summary.js` | `verify20.py` |
| Real estate and Eicher pairs | the page | `verify21.py` |
| Score, and the best pairs with and without hindsight | `score.js` | `verify23.py` |
| Why pairs stop working, or start | `breaks.js` | `verify24.py` |
| The 2.95 band, and stops of 3, 3.5 and 4 | `band2.js` | `verify25.py` |
| Banks: PSU, large-cap, mid-cap | `banks.js` | `verify22.py` |
| Unusual moves in strong pairs | `strongjumps.js` | `verify28.py` |
| No trades at a score under 4 | `minscore.js` | `verify29.py` |
| Runaway ratios, loss caps, breaks out of a range | `runaway.js`, `losscap.js`, `rangebreak.js` | `verify30.py` (not the caps) |
| Holding company pairs, cross-sector pairs | `holding.js`, lists in `config/` | `verify31.py` |
| 2023, a year the rules had not seen | `year2023.js` on `data_2023.json` (built by `data_2023.py` from NSE files) | `verify27.py` |
| Sectors left off, power equipment and defence | `skipped.js` | `verify26.py` |
| A second stop that cannot drift (loss, time) | `hardstop.js` | none |

`summary.js` collects the figures for the Tests tab into `results.json`.

Tests from before 2 January 2027's pair changes use the list as it first stood, in `research/pairs_72.json`. Tests from then until real estate and BSE / MCX came off use `research/pairs_70.json`; `pairs_66.json` is the list before the auto pairs were added and `pairs_74.json` the one before the large-cap banks and `pairs_84.json` the one before power equipment and `pairs_89.json` the one before defence. The page uses `config/pairs.json`. A pair marked `watch` there is left out until both stocks have F&O data, then starts by itself. `config/tested.json` names groups that are tested pair by pair without being on the list. Each pair gets a score from 1 to 10 (`score` in `lib/tests.js`).
