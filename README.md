# NEXUS VRP // Logistics Optimization & Fleet Dispatch Engine

An interactive **Capacitated Vehicle Routing Problem with Time Windows (CVRPTW)** solver and fleet dispatch command center.

## What This Engine Does

1. **Multi-Stop Route Sequencing & Untangling**: Eliminates criss-crossing paths across 15–50+ delivery stops using 4 selectable algorithms:
   - **Naive Sequential (Unoptimized Baseline)**
   - **Greedy Nearest-Neighbor CVRP**
   - **Clarke-Wright Savings Heuristic + 2-Opt Local Search**
   - **Hybrid Metaheuristic (Savings + Priority 2-Opt/Or-Opt + Cross-Route Relocate & Swap)**
2. **Fleet Load & Cost Optimization**: Matches parcel weights and SLA priorities (`Critical`, `Standard`, `Economy`) across heterogeneous vehicles (`EV Cargo Vans`, `Medium Box Trucks`, `Refrigerated Freight`) to minimize combined fuel/distance cost, hourly driver wages, fixed dispatch costs, and $\text{CO}_2$ emissions.
3. **Dynamic "What-If" Disruption Re-Routing**:
   - Inject live **Corridor Congestion Surges** or **Bridge/Highway Closures**.
   - Simulate a mid-shift **Vehicle Breakdown** and watch packages automatically redistribute across active trucks.
   - Click anywhere on the map to add custom stops or relocate the fulfillment depot.
4. **Live Fleet Playback Simulator**: Watch animated trucks execute their routes in real time with live cargo counters, ETA clocks, and exportable CSV/JSON driver manifests.

## Quick Start

```bash
# Run automated solver & benchmark verification tests
npm test

# Start the web command center on http://localhost:3000
npm start
```

Or open `public/index.html` directly in any browser.
