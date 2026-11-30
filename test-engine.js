/**
 * Automated Verification Suite for BHARAT NEXUS // India Tri-Modal Logistics Optimization Engine
 * Verifies Road (NH), Railways (DFC/CONCOR), and Sea (Sagarmala Coastal Ports) in INR (₹)
 */
const assert = require('assert');
const LogisticsEngine = require('./public/js/engine.js');
const LogisticsScenarios = require('./public/js/scenarios.js');

async function runTests() {
  console.log('=== 1. Verifying India Tri-Modal Solvers (Road • Rail • Sea) Across All 4 Corridors ===');
  const corridors = ['pan_india', 'western_corridor', 'southern_peninsula', 'eastern_industrial'];

  for (const cityId of corridors) {
    const scenario = LogisticsScenarios.getScenario(cityId);
    const result = LogisticsEngine.optimize(scenario, { algorithm: 'hybrid_meta' });

    const visitedIds = new Set();
    result.optimized.routes.forEach((route) => {
      route.stops.forEach((s) => {
        assert(!visitedIds.has(s.orderId), `Duplicate order ${s.orderId} in ${cityId}`);
        visitedIds.add(s.orderId);
      });
    });

    assert.strictEqual(
      visitedIds.size,
      scenario.orders.length,
      `Expected ${scenario.orders.length} hubs visited in ${cityId}, got ${visitedIds.size}`
    );

    const mb = result.optimized.modeBreakdown;
    assert(mb.road.stops > 0, `Expected Road stops in ${cityId}`);
    assert(mb.rail.stops > 0, `Expected Rail stops in ${cityId}`);
    assert(mb.sea.stops > 0, `Expected Sea stops in ${cityId}`);

    assert(
      result.savings.distanceSavedPct > 15,
      `Expected >15% distance savings in ${cityId}, got ${result.savings.distanceSavedPct}%`
    );

    console.log(
      `  [PASS] ${scenario.name.padEnd(55)} | Naive: ${LogisticsEngine.formatINR(
        result.baseline.summary.totalCost
      )} -> Optimized: ${LogisticsEngine.formatINR(
        result.optimized.summary.totalCost
      )} | Saved: -${result.savings.distanceSavedPct}% km, -${LogisticsEngine.formatINR(
        result.savings.costSaved
      )} (-${result.savings.costSavedPct}%) | Split: Road=${mb.road.stops}, Rail=${mb.rail.stops}, Sea=${mb.sea.stops}`
    );
  }

  console.log('\n=== 2. Verifying Intermodal Fallback on Carrier Breakdown ===');
  const panIndia = LogisticsScenarios.getScenario('pan_india');
  panIndia.vehicles[0].active = false; // Disable NH-Express-01 Road Truck
  const breakResult = LogisticsEngine.optimize(panIndia, { algorithm: 'hybrid_meta' });
  assert.strictEqual(
    breakResult.optimized.summary.assignedOrders,
    panIndia.orders.length,
    'All stops must be serviced when a carrier is down'
  );
  console.log(
    `  [PASS] Carrier breakdown handled: ${breakResult.optimized.summary.assignedOrders}/${panIndia.orders.length} hubs serviced across remaining ${breakResult.optimized.summary.activeVehiclesUsed} carriers.`
  );

  console.log('\n=== 3. Verifying 4-Solver Benchmark Matrix (INR ₹) ===');
  const baseScenario = LogisticsScenarios.getScenario('pan_india');
  const benchmarks = LogisticsEngine.benchmarkAll(baseScenario);
  assert.strictEqual(benchmarks.length, 4, 'Expected 4 benchmark solvers');
  benchmarks.forEach((b) => {
    console.log(
      `  [PASS] ${b.name.padEnd(52)} | Dist: ${b.summary.totalDistanceKm
        .toFixed(1)
        .padStart(8)} km | Cost: ${LogisticsEngine.formatINR(b.summary.totalCost).padStart(
        10
      )} | Saved: -${b.costSavedPct}% | Time: ${b.runtimeMs}ms`
    );
  });

  console.log('\nALL INDIA TRI-MODAL VERIFICATION TESTS PASSED.');
}

runTests().catch((err) => {
  console.error('Verification failed:', err);
  process.exit(1);
});
