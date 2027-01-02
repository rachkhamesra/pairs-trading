# Pairs trading

Mean reversion in related pairs of NSE F&O stocks: a live page and the research behind it. Paper results only, not investment advice.

## The page
- **Setting at the top:** the cost of one pair trade (type your own, or switch it off). Scores, Research and Story always use the 0.3% in `config/rules.json`.
- **Signals:** each new signal with its price ratio and Z-score (rebased prices, correlation and trend open under Diagnostics), open trades with result and worst-point bars, and the same charts for any two F&O stocks you pick. Save a pair to run 26 rules on it from 2024 and to add its signals to the page. Saved pairs stay in your browser.
- **Pairs:** 108 pairs chosen by hand on fundamentals, as a list beside one pair's detail: hit rate, result by year and over the last 4 trades, its charts and its trades. Filter by sector, year, trend or form (won lately, improving, deteriorating, strong record); CSV download.
- **Holding:** pairs where one F&O company owns 50% or more of the other (`config/holding.json`), on the live rule and counted apart from the list.
- **Trades:** one account of 5, 10 or 20 equal slots, marked to market daily with no borrowing (`lib/nav.js`), then a summary of every trade since January 2023 (2023 comes from `research/data_2023.json` and is used on this tab only; scores use trades from 2024, except “end 2023”) (the account month by month, sectors, outcomes, best and worst pairs), then the full list and a CSV download.
- **Research:** what was tried and what it showed, with workbooks, and a switch that shows the site on the 2.95 band.
- **Story:** what the tests taught, in thirteen short panels. Every figure is for the live rule on the live list, from `research/story.js`, up to 30 December 2026.
- **Rules:** the rules and their limits.

The 2.95 band (stop at 4, `alt` in `config/rules.json`) lost money in testing, so it is a research view only. It is worked out in the browser with the same code, and the page goes back to 1.95 on reload.

## Base rule
Price ratio on 20-session bands. The signal is the first close 1.95 or more standard deviations from its average (skipped at 2.5 or more). Orders are spread over the next session: entry and exit are priced at each stock's volume-weighted average for that day (VWAP), the session after the signal, after the ratio closes back at the moving average, or after it closes past the stop. The stop is a ratio level set on the entry day, 3.5 of that day's standard deviations from that day's average, and it never moves. Equal money, 0.3% assumed cost per trade. No entry from 5 sessions before either company's results to 5 after; open trades are kept. The ratio's 50 and 100 EMA are labels and filters on the page; they do not change a trade. One-day moves of 3 standard deviations (previous 60 daily moves) are flagged.

On the 99 pairs the list had on 2 January 2027 it made, for 2023 to 2026, +0.20% a trade (±0.09) over 2,063 trades. Until 2 January 2027 trades with the 50 EMA were held past the average to the far band (stop 4, trailing stop 1), which made +0.19%. That version is frozen in `research/band2.js`, and the older tests use it (`farStop` and `trail` in `config/rules.json` are kept only for it). Until 2 January 2027 the stop followed the moving bands, at 2.5, which made +0.28% (±0.11) but let losses run past 20%.

With that earlier stop, on the earlier 40 pairs (picked on 2024 correlation) from January 2025 to 30 Dec 2026 it is about break-even: +0.12% a trade (±0.15) over 684 trades. On 30 sessions it made +0.02% (±0.22) over 587. The 30-day average filter in the earliest scripts and workbooks is no longer used. Settings are in `config/rules.json` and `config/pairs.json`.

The 1 to 10 score describes a pair's finished trades and plays no part in a trade. Refusing scores under 4 was tried and dropped: see `research/minscore.js`.

## How it updates
The page and the build share `lib/bands.js`, `lib/tests.js` and `lib/nav.js`. `research/check_page_rules.js` compares their rules with the research scripts, trade by trade (run `run_all.sh` first). MCX's results dates up to 2026 are in `config/results_extra.json`, for the research scripts.

**Where the data comes from.** NSE's own end-of-day files, and nothing else. `node update.js` saves each new session in `data/nse/` (closes, volume-weighted averages, F&O list, splits, bonuses, demergers and results meetings) and the newest notices from NSE's website feeds in `data/notices.json`. `data/seed.json` is the history up to 31 December 2026. `lib/nse.js` reads the files; `lib/history.js` joins the days, adjusts for splits, bonuses and demergers, and keeps the newest date for each results meeting. Special weekend sessions are left out.

`node build.js` then writes `site/`. GitHub Actions does both on each push to `main`, three times on weekday evenings and twice every morning, and commits the new data. If more than three weekdays pass without a new session, the build fails, the last good page stays up and shows a warning. One-day moves of over 25% without a split or bonus notice are listed as warnings in the Actions log: check those by hand.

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
| Every trade out at the average | `meanexit.js` | `verify31.py` (2024 on) |
| One account with slots | `nav.js`, `lib/nav.js` | `verify32.py` |
| 2023, a year the rules had not seen | `year2023.js` on `data_2023.json` (built by `data_2023.py` from NSE files) | `verify27.py` |
| Sectors left off, power equipment and defence | `skipped.js` | `verify26.py` |
| Orders spread over the next day (VWAP), how every test and the page price trades | `prices.js` on `vwap.json` (built by `vwap.py` from NSE files); `vwap.js` compares it with the close | `verify33.py`, `verify34.py` |
| The Story tab | `story.js` | `verify35.py` (most panels) |
| A second stop that cannot drift (loss, time) | `hardstop.js` | none |

The recounts before `verify33.py` were written for trades at the next close. They still check signals, exits and stops; `verify34.py` checks the VWAP result of every trade in the main tests.

`summary.js` collects the figures for the Research tab into `results.json`.

Tests from before 2 January 2027's pair changes use the list as it first stood, in `research/pairs_72.json`. Tests from then until real estate and BSE / MCX came off use `research/pairs_70.json`; `pairs_66.json` is the list before the auto pairs were added and `pairs_74.json` the one before the large-cap banks and `pairs_84.json` the one before power equipment and `pairs_89.json` the one before defence. `pairs_99.json` is the list before power utilities, the Cummins pairs and ITC / Godfrey Phillips; every research script except the `list108` test in `summary.js` stays on it. The page uses `config/pairs.json`. A pair marked `watch` there is left out until both stocks have F&O data, then starts by itself. `config/tested.json` names groups that are tested pair by pair without being on the list. Each pair gets a score from 1 to 10 (`score` in `lib/tests.js`).
