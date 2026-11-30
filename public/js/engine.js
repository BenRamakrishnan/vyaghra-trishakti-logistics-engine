/**
 * BHARAT NEXUS // Multi-Modal Logistics Optimization Engine (Road • Rail • Sea)
 * Supports both Browser (window.LogisticsEngine) and Node.js (module.exports)
 *
 * Solves Multi-Modal Capacitated Vehicle/Vessel/Rake Routing Problem with Time Windows (MM-CVRPTW)
 * across Indian National Highways (Road), Dedicated Freight Corridors / CONCOR (Rail),
 * and Sagarmala Coastal Shipping Ports (Sea) in Indian Rupees (₹ / INR).
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.LogisticsEngine = factory();
  }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  const EARTH_RADIUS_KM = 6371.0;
  const SHIFT_START_MINUTES = 6 * 60; // 06:00 AM IST Dispatch Start

  // Mode-specific circuity factors (real corridor distance vs great-circle distance)
  const MODE_CIRCUITY = {
    road: 1.27, // Indian National Highways & Ghats circuity
    rail: 1.18, // Dedicated Freight Corridor (WDFC/EDFC) & trunk rail track geometry
    sea: 1.34   // Coastal shipping headland navigation around Indian peninsula
  };

  /**
   * Format Indian Rupees (₹) with Lakh/Crore grouping (e.g. ₹1,45,200)
   */
  function formatINR(amount, includeDecimals = false) {
    const num = Number(amount) || 0;
    const rounded = includeDecimals ? num.toFixed(2) : Math.round(num).toString();
    const parts = rounded.split('.');
    let intPart = parts[0];
    const isNeg = intPart.startsWith('-');
    if (isNeg) intPart = intPart.slice(1);

    if (intPart.length > 3) {
      const lastThree = intPart.slice(-3);
      const otherNumbers = intPart.slice(0, -3);
      intPart = otherNumbers.replace(/\B(?=(\d{2})+(?!\d))/g, ',') + ',' + lastThree;
    }

    return (isNeg ? '-₹' : '₹') + intPart + (includeDecimals && parts[1] ? '.' + parts[1] : '');
  }

  /**
   * Convert minutes after midnight to "HH:MM" (or "+Xd HH:MM" for multi-day cross-India transit)
   */
  function formatTime(minutesFromMidnight) {
    const clamped = Math.max(0, Math.round(minutesFromMidnight));
    const days = Math.floor(clamped / 1440);
    const hrs = Math.floor((clamped % 1440) / 60);
    const mins = clamped % 60;
    const hm = String(hrs).padStart(2, '0') + ':' + String(mins).padStart(2, '0');
    return days > 0 ? `D+${days} ${hm}` : hm;
  }

  /**
   * Great-circle Haversine distance in kilometers
   */
  function haversineKm(lat1, lng1, lat2, lng2) {
    const toRad = (deg) => (deg * Math.PI) / 180;
    const dLat = toRad(lat2 - lat1);
    const dLng = toRad(lng2 - lng1);
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) * Math.sin(dLng / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return EARTH_RADIUS_KM * c;
  }

  /**
   * Minimum distance from point P(lat,lng) to segment A(lat1,lng1) -> B(lat2,lng2) in km
   */
  function pointToSegmentDistanceKm(pLat, pLng, aLat, aLng, bLat, bLng) {
    const cosLat = Math.cos(((aLat + bLat) * 0.5 * Math.PI) / 180);
    const px = pLng * cosLat;
    const py = pLat;
    const ax = aLng * cosLat;
    const ay = aLat;
    const bx = bLng * cosLat;
    const by = bLat;

    const dx = bx - ax;
    const dy = by - ay;
    const lenSq = dx * dx + dy * dy;
    let t = 0;
    if (lenSq > 1e-12) {
      t = Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / lenSq));
    }
    const projLng = (ax + t * dx) / (cosLat || 1);
    const projLat = ay + t * dy;
    return haversineKm(pLat, pLng, projLat, projLng);
  }

  /**
   * Compute corridor distance and dynamic disruption factor between two nodes for a transport mode
   */
  function computeLegMetrics(nodeA, nodeB, options = {}, mode = 'road') {
    const effectiveMode = mode || 'road';
    const circuity = options.roadCircuity || MODE_CIRCUITY[effectiveMode] || 1.25;
    const globalTraffic = options.trafficMultiplier || 1.0;
    const disruptions = options.disruptions || [];

    const straightKm = haversineKm(nodeA.lat, nodeA.lng, nodeB.lat, nodeB.lng);
    let corridorKm = straightKm * circuity;

    // Coastal shipping around the southern peninsula (West Coast <-> East Coast) adds headland detour
    if (
      effectiveMode === 'sea' &&
      ((nodeA.lng < 77.2 && nodeB.lng > 78.5) || (nodeB.lng < 77.2 && nodeA.lng > 78.5)) &&
      Math.max(nodeA.lat, nodeB.lat) > 13.0
    ) {
      corridorKm *= 1.42;
    }

    // Rail & Sea are less impacted by normal highway traffic congestion unless a specific disruption hits them
    let legTrafficFactor =
      effectiveMode === 'road'
        ? globalTraffic
        : 1.0 + (globalTraffic - 1.0) * 0.35;

    const impactedZones = [];

    for (let i = 0; i < disruptions.length; i++) {
      const z = disruptions[i];
      if (!z || z.active === false) continue;

      // Check if disruption applies to this transport mode
      if (z.modes && Array.isArray(z.modes) && !z.modes.includes(effectiveMode)) {
        continue;
      }

      const distToZone = pointToSegmentDistanceKm(
        z.lat,
        z.lng,
        nodeA.lat,
        nodeA.lng,
        nodeB.lat,
        nodeB.lng
      );
      const radiusKm = z.radiusKm || 80;
      if (distToZone <= radiusKm) {
        if (z.type === 'roadblock') {
          corridorKm *= 1.28;
          legTrafficFactor *= z.multiplier || 1.65;
        } else {
          legTrafficFactor *= z.multiplier || 1.45;
        }
        impactedZones.push(z.label || z.type || 'Corridor Alert');
      }
    }

    return {
      straightKm,
      roadKm: corridorKm,
      trafficFactor: legTrafficFactor,
      impactedZones
    };
  }

  /**
   * Build N+1 x N+1 Lookup Matrices per mode ('road', 'rail', 'sea')
   */
  function buildMatrix(depot, orders, options = {}) {
    const nodes = [depot, ...orders];
    const n = nodes.length;
    const modes = ['road', 'rail', 'sea'];
    const byMode = {};

    modes.forEach((m) => {
      const dist = Array.from({ length: n }, () => new Float64Array(n));
      const traffic = Array.from({ length: n }, () => new Float64Array(n));
      for (let i = 0; i < n; i++) {
        for (let j = i + 1; j < n; j++) {
          const leg = computeLegMetrics(nodes[i], nodes[j], options, m);
          dist[i][j] = leg.roadKm;
          dist[j][i] = leg.roadKm;
          traffic[i][j] = leg.trafficFactor;
          traffic[j][i] = leg.trafficFactor;
        }
      }
      byMode[m] = { dist, traffic };
    });

    return {
      nodes,
      dist: byMode.road.dist,
      traffic: byMode.road.traffic,
      byMode
    };
  }

  function getModeMatrices(matrix, mode) {
    if (matrix.byMode && matrix.byMode[mode]) {
      return matrix.byMode[mode];
    }
    return { dist: matrix.dist, traffic: matrix.traffic };
  }

  /**
   * Check whether a vehicle/rake/vessel can service an order node
   * - Sea vessels only visit sea/port nodes (or intermodal coastal terminals)
   * - Rail rakes visit rail ICDs / junctions (or intermodal orders when no road truck is available)
   * - Road trucks can service road hubs and can also bridge rail/port hubs via last-mile highway access
   */
  function isModeCompatible(vehicle, order, strict = true) {
    const vMode = vehicle.mode || 'road';
    const oMode = order.mode || 'road';
    if (vMode === oMode) return true;
    if (!strict) {
      // Road can act as fallback carrier for inland rail hubs; rail can fallback for intermodal
      if (vMode === 'road' && oMode !== 'sea') return true;
      if (vMode === 'rail' && oMode === 'road') return true;
    }
    return false;
  }

  /**
   * Evaluate numeric objective cost (in INR ₹) of an ordered list of order indices for a carrier
   */
  function quickRouteCost(orderIndices, vehicle, matrix, options = {}) {
    if (!orderIndices || orderIndices.length === 0) return 0;
    const { nodes } = matrix;
    const vMode = vehicle.mode || 'road';
    const { dist, traffic } = getModeMatrices(matrix, vMode);
    const speedKmh = Math.max(12, vehicle.speedKmh || 45);

    let totalKm = 0;
    let totalDriveMinutes = 0;
    let totalServiceMinutes = 0;
    let totalWeight = 0;
    let currentTime = SHIFT_START_MINUTES;
    let latePenalty = 0;
    let modeMismatchPenalty = 0;
    let prevIdx = 0;

    for (let i = 0; i < orderIndices.length; i++) {
      const idx = orderIndices[i];
      const order = nodes[idx];
      const legKm = dist[prevIdx][idx];
      const legTraffic = traffic[prevIdx][idx];
      const driveMins = (legKm / speedKmh) * 60 * legTraffic;

      totalKm += legKm;
      totalDriveMinutes += driveMins;
      currentTime += driveMins;

      const winStart = SHIFT_START_MINUTES + (order.windowStartMin || 0);
      const winEnd = SHIFT_START_MINUTES + (order.windowEndMin || 2880);

      if (currentTime < winStart) {
        currentTime = winStart;
      }
      if (currentTime > winEnd) {
        const minutesLate = currentTime - winEnd;
        const pMult = order.priority === 'critical' ? 45 : order.priority === 'standard' ? 20 : 8;
        latePenalty += minutesLate * pMult;
      }

      if ((order.mode || 'road') !== vMode) {
        // Intermodal transshipment penalty if carrier mode differs from node's native mode
        modeMismatchPenalty += (order.mode === 'sea' || vMode === 'sea') ? 85000 : 18000;
      }

      const srv = order.serviceMinutes || 30;
      totalServiceMinutes += srv;
      currentTime += srv;
      totalWeight += order.weightKg || 0;
      prevIdx = idx;
    }

    // Return / turnaround leg to hub
    const backKm = dist[prevIdx][0];
    const backTraffic = traffic[prevIdx][0];
    totalKm += backKm;
    totalDriveMinutes += (backKm / speedKmh) * 60 * backTraffic;

    const totalHours = (totalDriveMinutes + totalServiceMinutes) / 60;
    const overloadKg = Math.max(0, totalWeight - (vehicle.capacityKg || 15000));
    const overloadPenalty = overloadKg * 120;

    const distanceCost = totalKm * (vehicle.costPerKm || 38);
    const timeCost = totalHours * (vehicle.costPerHour || 350);
    const fixedCost = vehicle.fixedCost || 4500;

    return fixedCost + distanceCost + timeCost + latePenalty + overloadPenalty + modeMismatchPenalty;
  }

  /**
   * 2-Opt Intra-Route Local Search
   */
  function optimize2Opt(routeIndices, vehicle, matrix, considerTimeWindows = true) {
    if (routeIndices.length < 3) return routeIndices.slice();
    const { dist } = getModeMatrices(matrix, vehicle.mode || 'road');
    let best = routeIndices.slice();
    let improved = true;
    let iterations = 0;
    const maxIterations = 80;

    let bestScore = considerTimeWindows
      ? quickRouteCost(best, vehicle, matrix)
      : computeRawDistance(best, dist);

    while (improved && iterations < maxIterations) {
      improved = false;
      iterations++;
      const n = best.length;

      for (let i = 0; i < n - 1; i++) {
        for (let k = i + 1; k < n; k++) {
          const candidate = best
            .slice(0, i)
            .concat(best.slice(i, k + 1).reverse(), best.slice(k + 1));

          const candidateScore = considerTimeWindows
            ? quickRouteCost(candidate, vehicle, matrix)
            : computeRawDistance(candidate, dist);

          if (candidateScore + 1e-4 < bestScore) {
            best = candidate;
            bestScore = candidateScore;
            improved = true;
          }
        }
      }
    }

    return best;
  }

  /**
   * Or-Opt Intra-Route Search
   */
  function optimizeIntraRelocate(routeIndices, vehicle, matrix) {
    if (routeIndices.length < 3) return routeIndices.slice();
    let best = routeIndices.slice();
    let bestScore = quickRouteCost(best, vehicle, matrix);
    let improved = true;
    let iter = 0;

    while (improved && iter < 30) {
      improved = false;
      iter++;
      for (let i = 0; i < best.length; i++) {
        const stop = best[i];
        const without = best.slice(0, i).concat(best.slice(i + 1));
        for (let pos = 0; pos <= without.length; pos++) {
          if (pos === i) continue;
          const candidate = without.slice(0, pos).concat([stop], without.slice(pos));
          const score = quickRouteCost(candidate, vehicle, matrix);
          if (score + 1e-4 < bestScore) {
            best = candidate;
            bestScore = score;
            improved = true;
            break;
          }
        }
        if (improved) break;
      }
    }
    return best;
  }

  function computeRawDistance(routeIndices, dist) {
    if (!routeIndices.length) return 0;
    let d = dist[0][routeIndices[0]];
    for (let i = 0; i < routeIndices.length - 1; i++) {
      d += dist[routeIndices[i]][routeIndices[i + 1]];
    }
    d += dist[routeIndices[routeIndices.length - 1]][0];
    return d;
  }

  function routeWeight(indices, nodes) {
    let w = 0;
    for (let i = 0; i < indices.length; i++) {
      w += nodes[indices[i]].weightKg || 0;
    }
    return w;
  }

  /**
   * Partition orders and active carriers by transport mode ('road', 'rail', 'sea')
   * If a mode has orders but all carriers of that mode are disabled/broken down,
   * automatically falls back to compatible intermodal carriers so no shipment is stranded.
   */
  function partitionByMode(vehicles, orders) {
    const activeVehicles = vehicles.filter((v) => v.active !== false);
    const modeGroups = {
      road: { vehicles: [], orderIndices: [] },
      rail: { vehicles: [], orderIndices: [] },
      sea: { vehicles: [], orderIndices: [] }
    };

    activeVehicles.forEach((v) => {
      const m = v.mode || 'road';
      if (!modeGroups[m]) modeGroups[m] = { vehicles: [], orderIndices: [] };
      modeGroups[m].vehicles.push(v);
    });

    orders.forEach((o, i) => {
      const idx = i + 1;
      const m = o.mode || 'road';
      if (modeGroups[m] && modeGroups[m].vehicles.length > 0) {
        modeGroups[m].orderIndices.push(idx);
      } else if (modeGroups.road.vehicles.length > 0) {
        // Fallback to Road NH bridge if dedicated Rail/Sea carrier is unavailable
        modeGroups.road.orderIndices.push(idx);
      } else if (modeGroups.rail.vehicles.length > 0) {
        modeGroups.rail.orderIndices.push(idx);
      } else if (activeVehicles.length > 0) {
        const firstMode = activeVehicles[0].mode || 'road';
        modeGroups[firstMode].orderIndices.push(idx);
      }
    });

    return modeGroups;
  }

  /**
   * SOLVER 1: Naive / Manual Sequential Dispatch (Baseline)
   * Assigns orders in arrival sequence within each mode without spatial optimization
   */
  function solveNaiveBaseline(depot, vehicles, orders, matrix) {
    const activeVehicles = vehicles.filter((v) => v.active !== false);
    if (activeVehicles.length === 0) return [];

    const { nodes } = matrix;
    const modeGroups = partitionByMode(vehicles, orders);
    const allRoutes = [];

    Object.keys(modeGroups).forEach((mode) => {
      const group = modeGroups[mode];
      if (group.vehicles.length === 0) return;

      const buckets = group.vehicles.map((v) => ({
        vehicle: v,
        indices: [],
        weight: 0
      }));

      group.orderIndices.forEach((orderIdx, i) => {
        const order = nodes[orderIdx];
        const w = order.weightKg || 0;
        let placed = false;
        const startBucket = i % buckets.length;

        for (let offset = 0; offset < buckets.length; offset++) {
          const b = buckets[(startBucket + offset) % buckets.length];
          if (b.weight + w <= b.vehicle.capacityKg) {
            b.indices.push(orderIdx);
            b.weight += w;
            placed = true;
            break;
          }
        }

        if (!placed) {
          buckets.sort((a, b) => a.weight / a.vehicle.capacityKg - b.weight / b.vehicle.capacityKg);
          buckets[0].indices.push(orderIdx);
          buckets[0].weight += w;
        }
      });

      buckets.forEach((b) => {
        allRoutes.push({
          vehicleId: b.vehicle.id,
          vehicle: b.vehicle,
          orderIndices: b.indices
        });
      });
    });

    return allRoutes;
  }

  /**
   * SOLVER 2: Greedy Nearest-Neighbor Multi-Modal CVRP
   */
  function solveNearestNeighbor(depot, vehicles, orders, matrix) {
    const activeVehicles = vehicles.filter((v) => v.active !== false);
    if (activeVehicles.length === 0) return [];

    const { nodes } = matrix;
    const modeGroups = partitionByMode(vehicles, orders);
    const allRoutes = [];

    Object.keys(modeGroups).forEach((mode) => {
      const group = modeGroups[mode];
      if (group.vehicles.length === 0) return;

      const modeVehicles = group.vehicles.slice().sort((a, b) => b.capacityKg - a.capacityKg);
      const { dist } = getModeMatrices(matrix, mode);
      const unvisited = new Set(group.orderIndices);
      const maxStopsPerVehicle = Math.ceil((group.orderIndices.length / modeVehicles.length) * 1.25);
      const groupRoutes = [];

      for (let vIdx = 0; vIdx < modeVehicles.length; vIdx++) {
        const vehicle = modeVehicles[vIdx];
        const routeIndices = [];
        let currentWeight = 0;
        let currNode = 0;

        while (unvisited.size > 0) {
          const isLastVehicle = vIdx === modeVehicles.length - 1;
          if (!isLastVehicle && routeIndices.length >= maxStopsPerVehicle) break;

          let bestNext = -1;
          let bestMetric = Infinity;

          for (const candidateIdx of unvisited) {
            const order = nodes[candidateIdx];
            const w = order.weightKg || 0;
            if (!isLastVehicle && currentWeight + w > vehicle.capacityKg) continue;

            const d = dist[currNode][candidateIdx];
            const urgencyBonus =
              order.priority === 'critical' ? 0.78 : order.priority === 'standard' ? 0.92 : 1.0;
            const metric = d * urgencyBonus;

            if (metric < bestMetric) {
              bestMetric = metric;
              bestNext = candidateIdx;
            }
          }

          if (bestNext === -1) break;
          routeIndices.push(bestNext);
          currentWeight += nodes[bestNext].weightKg || 0;
          unvisited.delete(bestNext);
          currNode = bestNext;
        }

        groupRoutes.push({
          vehicleId: vehicle.id,
          vehicle,
          orderIndices: routeIndices
        });
      }

      for (const leftoverIdx of unvisited) {
        groupRoutes.sort(
          (a, b) =>
            routeWeight(a.orderIndices, nodes) / a.vehicle.capacityKg -
            routeWeight(b.orderIndices, nodes) / b.vehicle.capacityKg
        );
        groupRoutes[0].orderIndices.push(leftoverIdx);
      }

      allRoutes.push(...groupRoutes);
    });

    return allRoutes;
  }

  /**
   * SOLVER 3: Clarke-Wright Savings Heuristic + 2-Opt Local Search (Multi-Modal)
   */
  function solveClarkeWright(depot, vehicles, orders, matrix) {
    const activeVehicles = vehicles.filter((v) => v.active !== false);
    if (activeVehicles.length === 0) return [];

    const { nodes } = matrix;
    const modeGroups = partitionByMode(vehicles, orders);
    const allRoutes = [];

    Object.keys(modeGroups).forEach((mode) => {
      const group = modeGroups[mode];
      if (group.vehicles.length === 0) return;

      const modeVehicles = group.vehicles.slice().sort((a, b) => b.capacityKg - a.capacityKg);
      const { dist } = getModeMatrices(matrix, mode);
      const numVehicles = modeVehicles.length;
      const orderIndices = group.orderIndices;

      if (orderIndices.length === 0) {
        modeVehicles.forEach((vehicle) => {
          allRoutes.push({ vehicleId: vehicle.id, vehicle, orderIndices: [] });
        });
        return;
      }

      const maxCap = modeVehicles[0].capacityKg || 15000;
      const totalModeWeight = orderIndices.reduce((acc, idx) => acc + (nodes[idx].weightKg || 0), 0);
      const targetClusterWeight = Math.min(
        maxCap * 0.94,
        Math.max(maxCap * 0.45, Math.ceil((totalModeWeight / numVehicles) * 1.15))
      );

      let clusters = orderIndices.map((idx) => ({
        indices: [idx],
        weight: nodes[idx].weightKg || 0
      }));

      // Pairwise Clarke-Wright savings within this transport mode
      const savingsList = [];
      for (let a = 0; a < orderIndices.length; a++) {
        for (let b = a + 1; b < orderIndices.length; b++) {
          const i = orderIndices[a];
          const j = orderIndices[b];
          const s = dist[0][i] + dist[0][j] - dist[i][j];
          savingsList.push({ i, j, s });
        }
      }
      savingsList.sort((a, b) => b.s - a.s);

      for (let k = 0; k < savingsList.length; k++) {
        if (clusters.length <= numVehicles) break;
        const { i, j } = savingsList[k];

        let cA = -1;
        let cB = -1;
        for (let c = 0; c < clusters.length; c++) {
          const arr = clusters[c].indices;
          if (arr[0] === i || arr[arr.length - 1] === i) cA = c;
          if (arr[0] === j || arr[arr.length - 1] === j) cB = c;
        }

        if (cA !== -1 && cB !== -1 && cA !== cB) {
          const clusterA = clusters[cA];
          const clusterB = clusters[cB];
          if (clusterA.weight + clusterB.weight <= targetClusterWeight) {
            let seqA = clusterA.indices.slice();
            let seqB = clusterB.indices.slice();
            if (seqA[0] === i) seqA.reverse();
            if (seqB[seqB.length - 1] === j) seqB.reverse();

            if (seqA[seqA.length - 1] === i && seqB[0] === j) {
              clusterA.indices = seqA.concat(seqB);
              clusterA.weight += clusterB.weight;
              clusters.splice(cB, 1);
            }
          }
        }
      }

      while (clusters.length > numVehicles) {
        clusters.sort((a, b) => a.weight - b.weight);
        const smallest = clusters.shift();
        let bestTarget = 0;
        let bestScore = Infinity;

        for (let c = 0; c < clusters.length; c++) {
          const candidateWeight = clusters[c].weight + smallest.weight;
          const capPenalty = candidateWeight > maxCap ? (candidateWeight - maxCap) * 50 : 0;
          const endA = clusters[c].indices[clusters[c].indices.length - 1];
          const startB = smallest.indices[0];
          const score = dist[endA][startB] + capPenalty;
          if (score < bestScore) {
            bestScore = score;
            bestTarget = c;
          }
        }

        clusters[bestTarget].indices = clusters[bestTarget].indices.concat(smallest.indices);
        clusters[bestTarget].weight += smallest.weight;
      }

      clusters.sort((a, b) => b.weight - a.weight);

      modeVehicles.forEach((vehicle, idx) => {
        const rawIndices = clusters[idx] ? clusters[idx].indices : [];
        const untangled = optimize2Opt(rawIndices, vehicle, matrix, false);
        allRoutes.push({
          vehicleId: vehicle.id,
          vehicle,
          orderIndices: untangled
        });
      });
    });

    return allRoutes;
  }

  /**
   * SOLVER 4: Hybrid Metaheuristic (Multi-Modal CW + Priority 2-Opt/Or-Opt + Cross-Route Relocate & Swap)
   */
  function solveHybridMetaheuristic(depot, vehicles, orders, matrix, options = {}) {
    const routes = solveClarkeWright(depot, vehicles, orders, matrix).map((r) => ({
      vehicleId: r.vehicleId,
      vehicle: r.vehicle,
      orderIndices: r.orderIndices.slice()
    }));

    if (routes.length === 0) return [];
    const { nodes } = matrix;

    // Step 1: Intra-route 2-Opt + Or-Opt on all mode routes
    for (let r = 0; r < routes.length; r++) {
      routes[r].orderIndices = optimize2Opt(routes[r].orderIndices, routes[r].vehicle, matrix, true);
      routes[r].orderIndices = optimizeIntraRelocate(routes[r].orderIndices, routes[r].vehicle, matrix);
    }

    // Step 2: Inter-Route Relocate & Swap within compatible transport modes
    let improved = true;
    let pass = 0;
    const maxPasses = 25;

    while (improved && pass < maxPasses) {
      improved = false;
      pass++;

      for (let rA = 0; rA < routes.length; rA++) {
        for (let rB = 0; rB < routes.length; rB++) {
          if (rA === rB) continue;
          const routeA = routes[rA];
          const routeB = routes[rB];
          if ((routeA.vehicle.mode || 'road') !== (routeB.vehicle.mode || 'road')) continue;
          if (routeA.orderIndices.length <= 1) continue;

          const baseCostA = quickRouteCost(routeA.orderIndices, routeA.vehicle, matrix, options);
          const baseCostB = quickRouteCost(routeB.orderIndices, routeB.vehicle, matrix, options);
          const currentWeightB = routeWeight(routeB.orderIndices, nodes);

          for (let i = 0; i < routeA.orderIndices.length; i++) {
            const stopIdx = routeA.orderIndices[i];
            const stopWeight = nodes[stopIdx].weightKg || 0;
            if (currentWeightB + stopWeight > routeB.vehicle.capacityKg) continue;

            const newA = routeA.orderIndices.slice(0, i).concat(routeA.orderIndices.slice(i + 1));
            const newCostA = quickRouteCost(newA, routeA.vehicle, matrix, options);

            let bestPosB = -1;
            let bestNewCostB = Infinity;
            for (let pos = 0; pos <= routeB.orderIndices.length; pos++) {
              const candidateB = routeB.orderIndices
                .slice(0, pos)
                .concat([stopIdx], routeB.orderIndices.slice(pos));
              const costB = quickRouteCost(candidateB, routeB.vehicle, matrix, options);
              if (costB < bestNewCostB) {
                bestNewCostB = costB;
                bestPosB = pos;
              }
            }

            if (bestPosB !== -1 && newCostA + bestNewCostB + 1 < baseCostA + baseCostB) {
              routeA.orderIndices = newA;
              routeB.orderIndices = routeB.orderIndices
                .slice(0, bestPosB)
                .concat([stopIdx], routeB.orderIndices.slice(bestPosB));
              improved = true;
              break;
            }
          }
          if (improved) break;
        }
        if (improved) break;
      }

      // Inter-route 1-for-1 Swap within same mode
      if (!improved) {
        for (let rA = 0; rA < routes.length; rA++) {
          for (let rB = rA + 1; rB < routes.length; rB++) {
            const routeA = routes[rA];
            const routeB = routes[rB];
            if ((routeA.vehicle.mode || 'road') !== (routeB.vehicle.mode || 'road')) continue;

            const weightA = routeWeight(routeA.orderIndices, nodes);
            const weightB = routeWeight(routeB.orderIndices, nodes);
            const baseCostA = quickRouteCost(routeA.orderIndices, routeA.vehicle, matrix, options);
            const baseCostB = quickRouteCost(routeB.orderIndices, routeB.vehicle, matrix, options);

            for (let i = 0; i < routeA.orderIndices.length; i++) {
              for (let j = 0; j < routeB.orderIndices.length; j++) {
                const idxA = routeA.orderIndices[i];
                const idxB = routeB.orderIndices[j];
                const wA = nodes[idxA].weightKg || 0;
                const wB = nodes[idxB].weightKg || 0;

                if (weightA - wA + wB > routeA.vehicle.capacityKg) continue;
                if (weightB - wB + wA > routeB.vehicle.capacityKg) continue;

                const candA = routeA.orderIndices.slice();
                const candB = routeB.orderIndices.slice();
                candA[i] = idxB;
                candB[j] = idxA;

                const costA = quickRouteCost(candA, routeA.vehicle, matrix, options);
                const costB = quickRouteCost(candB, routeB.vehicle, matrix, options);

                if (costA + costB + 1 < baseCostA + baseCostB) {
                  routeA.orderIndices = candA;
                  routeB.orderIndices = candB;
                  improved = true;
                  break;
                }
              }
              if (improved) break;
            }
            if (improved) break;
          }
          if (improved) break;
        }
      }
    }

    // Final Polish
    for (let r = 0; r < routes.length; r++) {
      routes[r].orderIndices = optimize2Opt(routes[r].orderIndices, routes[r].vehicle, matrix, true);
      routes[r].orderIndices = optimizeIntraRelocate(routes[r].orderIndices, routes[r].vehicle, matrix);
    }

    return routes;
  }

  /**
   * Build detailed telemetry, stop-by-stop manifest, ETAs, INR costs, and mode breakdown
   */
  function evaluateSolution(rawRoutes, depot, vehicles, orders, matrix, options = {}) {
    const { nodes } = matrix;
    let totalDistanceKm = 0;
    let totalDrivingMinutes = 0;
    let totalServiceMinutes = 0;
    let totalFuelDistanceCost = 0;
    let totalDriverTimeCost = 0;
    let totalFixedCost = 0;
    let totalCo2Grams = 0;
    let totalStopsAssigned = 0;
    let onTimeStops = 0;
    let atRiskStops = 0;
    let lateStops = 0;
    let activeVehiclesUsed = 0;
    let utilizationSum = 0;

    const modeBreakdown = {
      road: { stops: 0, distanceKm: 0, cost: 0, weightKg: 0, vehicles: 0 },
      rail: { stops: 0, distanceKm: 0, cost: 0, weightKg: 0, vehicles: 0 },
      sea: { stops: 0, distanceKm: 0, cost: 0, weightKg: 0, vehicles: 0 }
    };

    // Keep route ordering matched to scenario.vehicles order
    const routeByVehicleId = {};
    rawRoutes.forEach((r) => {
      routeByVehicleId[r.vehicleId] = r;
    });

    const evaluatedRoutes = vehicles
      .filter((v) => v.active !== false)
      .map((vehicle) => {
        const routeObj = routeByVehicleId[vehicle.id] || { vehicle, orderIndices: [] };
        const indices = routeObj.orderIndices || [];
        const vMode = vehicle.mode || 'road';
        const speedKmh = Math.max(12, vehicle.speedKmh || 45);

        if (indices.length === 0) {
          return {
            vehicleId: vehicle.id,
            vehicleName: vehicle.name,
            vehicleType: vehicle.type,
            mode: vMode,
            color: vehicle.color,
            capacityKg: vehicle.capacityKg,
            active: false,
            stopCount: 0,
            totalWeightKg: 0,
            utilizationPct: 0,
            distanceKm: 0,
            durationHours: 0,
            drivingMinutes: 0,
            serviceMinutes: 0,
            totalCost: 0,
            distanceCost: 0,
            driverCost: 0,
            fixedCost: 0,
            co2Kg: 0,
            onTimePct: 100,
            departureTime: formatTime(SHIFT_START_MINUTES),
            returnTime: formatTime(SHIFT_START_MINUTES),
            stops: [],
            coordinates: [[depot.lat, depot.lng]]
          };
        }

        activeVehiclesUsed++;
        let currentTime = SHIFT_START_MINUTES;
        let routeKm = 0;
        let routeDriveMins = 0;
        let routeServiceMins = 0;
        let routeWeightKg = 0;
        let routeOnTime = 0;
        let prevNode = depot;
        const coordinates = [[depot.lat, depot.lng]];
        const stopsManifest = [];

        const totalOrderWeight = indices.reduce((sum, idx) => sum + (nodes[idx].weightKg || 0), 0);
        let remainingLoadKg = totalOrderWeight;

        for (let s = 0; s < indices.length; s++) {
          const nodeIdx = indices[s];
          const order = nodes[nodeIdx];
          const leg = computeLegMetrics(prevNode, order, options, vMode);
          const legKm = leg.roadKm;
          const legMins = (legKm / speedKmh) * 60 * leg.trafficFactor;

          routeKm += legKm;
          routeDriveMins += legMins;
          currentTime += legMins;

          const arrivalTimeMin = currentTime;
          const winStart = SHIFT_START_MINUTES + (order.windowStartMin || 0);
          const winEnd = SHIFT_START_MINUTES + (order.windowEndMin || 2880);

          let waitMins = 0;
          if (currentTime < winStart) {
            waitMins = winStart - currentTime;
            currentTime = winStart;
          }

          let slaStatus = 'on-time';
          if (arrivalTimeMin > winEnd) {
            slaStatus = 'late';
            lateStops++;
          } else if (winEnd - arrivalTimeMin <= 30) {
            slaStatus = 'at-risk';
            atRiskStops++;
            onTimeStops++;
            routeOnTime++;
          } else {
            onTimeStops++;
            routeOnTime++;
          }

          const srvMins = order.serviceMinutes || 25;
          routeServiceMins += srvMins;
          const departureTimeMin = currentTime + srvMins;
          currentTime = departureTimeMin;

          const orderWeight = order.weightKg || 0;
          routeWeightKg += orderWeight;
          remainingLoadKg = Math.max(0, remainingLoadKg - orderWeight);
          totalStopsAssigned++;

          const legCost =
            legKm * (vehicle.costPerKm || 38) +
            ((legMins + srvMins) / 60) * (vehicle.costPerHour || 350);

          coordinates.push([order.lat, order.lng]);
          stopsManifest.push({
            sequence: s + 1,
            orderId: order.id,
            customer: order.name,
            address: order.address || '',
            state: order.state || '',
            mode: order.mode || vMode,
            lat: order.lat,
            lng: order.lng,
            priority: order.priority || 'standard',
            weightKg: orderWeight,
            remainingLoadKg,
            legDistanceKm: Number(legKm.toFixed(1)),
            legDriveMinutes: Math.round(legMins),
            waitMinutes: Math.round(waitMins),
            serviceMinutes: srvMins,
            eta: formatTime(arrivalTimeMin),
            etaMinutes: Math.round(arrivalTimeMin),
            departure: formatTime(departureTimeMin),
            windowLabel: `${formatTime(winStart)} - ${formatTime(winEnd)}`,
            slaStatus,
            legCost: Math.round(legCost),
            impactedZones: leg.impactedZones
          });

          prevNode = order;
        }

        // Return leg to Central Multi-Modal Hub
        const returnLeg = computeLegMetrics(prevNode, depot, options, vMode);
        const returnKm = returnLeg.roadKm;
        const returnMins = (returnKm / speedKmh) * 60 * returnLeg.trafficFactor;
        routeKm += returnKm;
        routeDriveMins += returnMins;
        currentTime += returnMins;
        coordinates.push([depot.lat, depot.lng]);

        const totalRouteHours = (routeDriveMins + routeServiceMins) / 60;
        const distanceCost = routeKm * (vehicle.costPerKm || 38);
        const driverCost = totalRouteHours * (vehicle.costPerHour || 350);
        const fixedCost = vehicle.fixedCost || 4500;
        const routeTotalCost = distanceCost + driverCost + fixedCost;
        const co2Grams = routeKm * (vehicle.co2PerKm !== undefined ? vehicle.co2PerKm : 650);
        const utilPct = Math.min(
          100,
          Math.round((routeWeightKg / (vehicle.capacityKg || 15000)) * 100)
        );

        totalDistanceKm += routeKm;
        totalDrivingMinutes += routeDriveMins;
        totalServiceMinutes += routeServiceMins;
        totalFuelDistanceCost += distanceCost;
        totalDriverTimeCost += driverCost;
        totalFixedCost += fixedCost;
        totalCo2Grams += co2Grams;
        utilizationSum += utilPct;

        if (modeBreakdown[vMode]) {
          modeBreakdown[vMode].stops += indices.length;
          modeBreakdown[vMode].distanceKm = Number(
            (modeBreakdown[vMode].distanceKm + routeKm).toFixed(1)
          );
          modeBreakdown[vMode].cost = Math.round(modeBreakdown[vMode].cost + routeTotalCost);
          modeBreakdown[vMode].weightKg += routeWeightKg;
          modeBreakdown[vMode].vehicles += 1;
        }

        return {
          vehicleId: vehicle.id,
          vehicleName: vehicle.name,
          vehicleType: vehicle.type,
          mode: vMode,
          color: vehicle.color,
          capacityKg: vehicle.capacityKg,
          speedKmh: vehicle.speedKmh,
          costPerKm: vehicle.costPerKm,
          active: true,
          stopCount: indices.length,
          totalWeightKg: routeWeightKg,
          utilizationPct: utilPct,
          distanceKm: Number(routeKm.toFixed(1)),
          durationHours: Number(totalRouteHours.toFixed(1)),
          drivingMinutes: Math.round(routeDriveMins),
          serviceMinutes: Math.round(routeServiceMins),
          totalCost: Math.round(routeTotalCost),
          distanceCost: Math.round(distanceCost),
          driverCost: Math.round(driverCost),
          fixedCost: Math.round(fixedCost),
          co2Kg: Number((co2Grams / 1000).toFixed(1)),
          onTimePct: Math.round((routeOnTime / indices.length) * 100),
          departureTime: formatTime(SHIFT_START_MINUTES),
          returnTime: formatTime(currentTime),
          returnTimeMinutes: Math.round(currentTime),
          returnLegKm: Number(returnKm.toFixed(1)),
          stops: stopsManifest,
          coordinates
        };
      });

    const totalCost = Math.round(totalFuelDistanceCost + totalDriverTimeCost + totalFixedCost);
    const totalHours = (totalDrivingMinutes + totalServiceMinutes) / 60;
    const avgUtilizationPct =
      activeVehiclesUsed > 0 ? Math.round(utilizationSum / activeVehiclesUsed) : 0;
    const onTimePct =
      totalStopsAssigned > 0 ? Math.round((onTimeStops / totalStopsAssigned) * 100) : 100;

    return {
      routes: evaluatedRoutes,
      modeBreakdown,
      summary: {
        totalOrders: orders.length,
        assignedOrders: totalStopsAssigned,
        activeVehiclesUsed,
        totalFleetSize: vehicles.filter((v) => v.active !== false).length,
        totalDistanceKm: Number(totalDistanceKm.toFixed(1)),
        totalDurationHours: Number(totalHours.toFixed(1)),
        drivingHours: Number((totalDrivingMinutes / 60).toFixed(1)),
        serviceHours: Number((totalServiceMinutes / 60).toFixed(1)),
        totalCost,
        fuelDistanceCost: Math.round(totalFuelDistanceCost),
        driverTimeCost: Math.round(totalDriverTimeCost),
        fixedDispatchCost: Math.round(totalFixedCost),
        costPerStop: totalStopsAssigned > 0 ? Math.round(totalCost / totalStopsAssigned) : 0,
        co2Kg: Number((totalCo2Grams / 1000).toFixed(1)),
        avgUtilizationPct,
        onTimePct,
        onTimeStops,
        atRiskStops,
        lateStops
      }
    };
  }

  /**
   * Main Optimization Entry Point
   */
  function optimize(scenario, options = {}) {
    const startTime = typeof performance !== 'undefined' ? performance.now() : Date.now();
    const depot = scenario.depot;
    const vehicles = scenario.vehicles || [];
    const orders = scenario.orders || [];
    const algorithm = options.algorithm || scenario.algorithm || 'hybrid_meta';

    const matrix = buildMatrix(depot, orders, options);

    const baselineRaw = solveNaiveBaseline(depot, vehicles, orders, matrix);
    const baselineEval = evaluateSolution(baselineRaw, depot, vehicles, orders, matrix, options);

    let optimizedRaw;
    if (algorithm === 'naive') {
      optimizedRaw = baselineRaw;
    } else if (algorithm === 'nearest_neighbor') {
      optimizedRaw = solveNearestNeighbor(depot, vehicles, orders, matrix);
    } else if (algorithm === 'clarke_wright') {
      optimizedRaw = solveClarkeWright(depot, vehicles, orders, matrix);
    } else {
      optimizedRaw = solveHybridMetaheuristic(depot, vehicles, orders, matrix, options);
    }

    const optimizedEval = evaluateSolution(optimizedRaw, depot, vehicles, orders, matrix, options);
    const endTime = typeof performance !== 'undefined' ? performance.now() : Date.now();
    const runtimeMs = Number(Math.max(0.4, endTime - startTime).toFixed(2));

    const baseSum = baselineEval.summary;
    const optSum = optimizedEval.summary;

    const distanceSavedKm = Number(
      Math.max(0, baseSum.totalDistanceKm - optSum.totalDistanceKm).toFixed(1)
    );
    const distanceSavedPct =
      baseSum.totalDistanceKm > 0
        ? Number(((distanceSavedKm / baseSum.totalDistanceKm) * 100).toFixed(1))
        : 0;

    const costSaved = Math.max(0, baseSum.totalCost - optSum.totalCost);
    const costSavedPct =
      baseSum.totalCost > 0 ? Number(((costSaved / baseSum.totalCost) * 100).toFixed(1)) : 0;

    const hoursSaved = Number(
      Math.max(0, baseSum.totalDurationHours - optSum.totalDurationHours).toFixed(1)
    );
    const co2SavedKg = Number(Math.max(0, baseSum.co2Kg - optSum.co2Kg).toFixed(1));
    const projectedAnnualSavings = Math.round(costSaved * 300); // 300 operational dispatch cycles/year

    return {
      algorithm,
      runtimeMs,
      depot,
      optimized: optimizedEval,
      baseline: baselineEval,
      savings: {
        distanceSavedKm,
        distanceSavedPct,
        costSaved,
        costSavedPct,
        hoursSaved,
        co2SavedKg,
        projectedAnnualSavings,
        slaImprovementPts: optSum.onTimePct - baseSum.onTimePct
      }
    };
  }

  /**
   * Benchmark all 4 algorithms side-by-side on the current India multi-modal scenario
   */
  function benchmarkAll(scenario, options = {}) {
    const algorithms = [
      {
        id: 'naive',
        name: 'Naive Sequential (Unoptimized Manual Dispatch)',
        badge: 'Baseline',
        description: 'Unassisted round-robin dispatch within Road, Rail, and Sea modes without spatial untangling.'
      },
      {
        id: 'nearest_neighbor',
        name: 'Greedy Nearest-Neighbor Multi-Modal CVRP',
        badge: 'Fast Heuristic',
        description: 'Closest-corridor routing across NH Highways, DFC Rail, and Coastal Ports with urgency priority.'
      },
      {
        id: 'clarke_wright',
        name: 'Clarke-Wright Savings + 2-Opt Untangling',
        badge: 'Industrial Standard',
        description: 'Corridor savings route merging followed by 2-Opt geometric loop elimination per transport mode.'
      },
      {
        id: 'hybrid_meta',
        name: 'Bharat Hybrid Metaheuristic (CW + 2-Opt + Cross-Swap)',
        badge: 'Recommended',
        description: 'Tri-modal optimizer combining Clarke-Wright Savings, SLA Time-Window 2-Opt/Or-Opt, and Inter-Carrier Swap.'
      }
    ];

    const matrix = buildMatrix(scenario.depot, scenario.orders || [], options);
    let baselineSummary = null;

    const results = algorithms.map((algo) => {
      const t0 = typeof performance !== 'undefined' ? performance.now() : Date.now();
      let raw;
      if (algo.id === 'naive') {
        raw = solveNaiveBaseline(scenario.depot, scenario.vehicles, scenario.orders, matrix);
      } else if (algo.id === 'nearest_neighbor') {
        raw = solveNearestNeighbor(scenario.depot, scenario.vehicles, scenario.orders, matrix);
      } else if (algo.id === 'clarke_wright') {
        raw = solveClarkeWright(scenario.depot, scenario.vehicles, scenario.orders, matrix);
      } else {
        raw = solveHybridMetaheuristic(scenario.depot, scenario.vehicles, scenario.orders, matrix, options);
      }
      const evaluated = evaluateSolution(raw, scenario.depot, scenario.vehicles, scenario.orders, matrix, options);
      const t1 = typeof performance !== 'undefined' ? performance.now() : Date.now();
      if (algo.id === 'naive') baselineSummary = evaluated.summary;

      return {
        ...algo,
        runtimeMs: Number(Math.max(0.2, t1 - t0).toFixed(2)),
        summary: evaluated.summary
      };
    });

    return results.map((r) => {
      const distSavedPct =
        baselineSummary && baselineSummary.totalDistanceKm > 0
          ? Number(
              (
                ((baselineSummary.totalDistanceKm - r.summary.totalDistanceKm) /
                  baselineSummary.totalDistanceKm) *
                100
              ).toFixed(1)
            )
          : 0;
      const costSavedPct =
        baselineSummary && baselineSummary.totalCost > 0
          ? Number(
              (((baselineSummary.totalCost - r.summary.totalCost) / baselineSummary.totalCost) * 100).toFixed(1)
            )
          : 0;
      const costSaved = baselineSummary
        ? Math.max(0, baselineSummary.totalCost - r.summary.totalCost)
        : 0;

      return {
        ...r,
        distSavedPct: Math.max(0, distSavedPct),
        costSavedPct: Math.max(0, costSavedPct),
        costSaved
      };
    });
  }

  return {
    optimize,
    benchmarkAll,
    buildMatrix,
    haversineKm,
    formatTime,
    formatINR,
    SHIFT_START_MINUTES
  };
});
