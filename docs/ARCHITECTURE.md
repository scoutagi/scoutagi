# Architecture

Engine states: DETECT → SIZE → ROUTE_FEES → BUYBACK → VERIFY

- DETECT: observe flow (volume, depth, spread)
- SIZE: apply capped sizing, liquidity checks
- ROUTE_FEES: accrue Pump.fun v1 dynamic fees to pool wallet
- BUYBACK: execute staged buybacks into SCOUT’s chart
- VERIFY: log tx hashes and reconcile balances
