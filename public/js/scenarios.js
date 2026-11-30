/**
 * BHARAT NEXUS // 100% India Multi-Modal Logistics Scenarios (Road • Railways • Sea)
 * Supports both Browser (window.LogisticsScenarios) and Node.js (module.exports)
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.LogisticsScenarios = factory();
  }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  // High-Contrast Popping Carrier Colors paired with Crisp White & Obsidian Black
  const VEHICLE_COLORS = ['#ea580c', '#2563eb', '#059669', '#7c3aed', '#0284c7', '#e11d48', '#d97706'];

  // High-Resolution Sovereign India Mainland Exterior Boundary [lat, lng] (Clockwise, Zero Self-Intersection)
  const INDIA_OUTLINE_COORDS = [
    // 1. Kutch & North-West Rajasthan Frontier
    [24.12, 68.85], [24.36, 69.52], [24.64, 70.65], [24.48, 71.08],
    [25.25, 70.62], [25.75, 70.18], [26.45, 69.85], [26.92, 69.52],
    [27.45, 69.82], [27.95, 70.35], [28.25, 71.25], [28.95, 72.35],
    [29.95, 73.40], [30.38, 73.88],
    // 2. Punjab & Jammu Western Frontier
    [30.92, 74.48], [31.65, 74.52], [32.12, 74.82], [32.48, 75.32],
    [32.78, 74.45], [33.25, 73.92], [33.85, 73.72], [34.45, 73.68],
    [34.95, 73.85], [35.35, 73.45], [35.75, 72.85], [36.28, 73.12],
    [36.82, 73.75], [37.06, 74.55],
    // 3. Sovereign Northern Crown (Gilgit • Karakoram Pass • Siachen • Aksai Chin • Ladakh)
    [37.08, 75.15], [36.75, 75.85], [36.05, 76.22], [35.65, 76.95],
    [35.52, 77.82], [35.92, 78.45], [35.98, 79.35], [35.42, 80.12],
    [34.72, 80.05], [34.22, 79.48], [33.48, 79.08], [32.72, 79.38],
    [32.22, 78.65],
    // 4. Himachal Pradesh & Uttarakhand Himalayan Frontier
    [31.82, 78.82], [31.35, 79.12], [31.02, 79.75], [30.82, 80.22],
    [30.25, 81.02], [29.85, 80.52], [29.15, 80.12],
    // 5. Indo-Nepal Border (UP • Bihar • North Bengal Darjeeling)
    [28.78, 80.35], [28.52, 81.05], [27.98, 81.82], [27.68, 82.65],
    [27.45, 83.45], [27.52, 84.15], [27.12, 84.85], [26.78, 85.45],
    [26.62, 86.25], [26.58, 87.15], [26.65, 88.02], [27.08, 88.02],
    // 6. Sikkim Himalayan Thumb
    [27.28, 88.04], [27.72, 88.12], [28.08, 88.55], [27.95, 88.88],
    [27.32, 88.92], [27.12, 88.75],
    // 7. Indo-Bhutan Border (Dooars & Northern Assam)
    [26.88, 89.15], [26.82, 89.85], [26.78, 90.65], [26.85, 91.45],
    [26.92, 92.05],
    // 8. Arunachal Pradesh (Tawang • McMahon Line • Kibithu • Namdapha)
    [27.48, 91.65], [27.82, 91.85], [27.95, 92.45], [28.35, 93.15],
    [28.68, 93.92], [29.12, 94.68], [29.38, 95.35], [29.18, 96.12],
    [28.65, 96.58], [28.25, 97.35], [27.72, 97.12], [27.15, 96.45],
    // 9. Eastern Frontier (Nagaland • Manipur • Mizoram)
    [26.75, 95.48], [26.25, 95.15], [25.68, 94.78], [25.15, 94.65],
    [24.55, 94.45], [23.95, 94.15], [23.42, 93.42], [22.85, 93.18],
    [22.02, 92.92], [21.95, 92.62], [22.58, 92.35], [23.35, 92.25],
    // 10. Tripura & Meghalaya-Assam-Bengal Southern Border (Around Bangladesh)
    [23.72, 92.18], [23.02, 91.52], [23.38, 91.22], [24.18, 91.62],
    [24.48, 92.12], [24.85, 92.35], [25.15, 92.02], [25.18, 91.15],
    [25.25, 90.25], [25.55, 89.85], [25.98, 89.82], [26.35, 89.45],
    [26.32, 88.75], [26.38, 88.38], [25.85, 88.12], [25.25, 88.45],
    [24.82, 88.12], [24.15, 88.55], [23.25, 88.85], [22.45, 88.95],
    [21.65, 89.08],
    // 11. Bay of Bengal East Coast (Sundarbans • Odisha • Andhra Pradesh • Tamil Nadu)
    [21.62, 88.32], [21.95, 88.05], [21.65, 87.55], [21.15, 86.92],
    [20.75, 87.02], [20.28, 86.68], [19.80, 85.85], [19.55, 85.22],
    [19.25, 84.88], [18.62, 84.42], [18.12, 83.72], [17.69, 83.30],
    [17.15, 82.48], [16.95, 82.28], [16.42, 81.75], [15.82, 80.88],
    [15.88, 80.42], [15.25, 80.08], [14.45, 80.18], [13.68, 80.28],
    [13.08, 80.29], [12.45, 80.15], [11.93, 79.83], [11.15, 79.85],
    [10.28, 79.86], [10.05, 79.22], [9.28, 79.18], [9.28, 79.32],
    [9.15, 78.75], [8.78, 78.16], [8.35, 77.82],
    // 12. Kanyakumari Cape (Southern Tip of Mainland India)
    [8.088, 77.538],
    // 13. Arabian Sea West Coast (Kerala Malabar • Karnataka Kanara • Goa • Maharashtra Konkan)
    [8.48, 76.92], [8.88, 76.58], [9.48, 76.32], [9.96, 76.24],
    [10.75, 75.92], [11.25, 75.77], [11.87, 75.36], [12.50, 74.98],
    [12.87, 74.84], [13.35, 74.70], [14.02, 74.50], [14.80, 74.12],
    [15.12, 73.95], [15.49, 73.82], [15.72, 73.68], [16.25, 73.45],
    [17.00, 73.28], [17.95, 73.02], [18.65, 72.86], [18.96, 72.82],
    [19.45, 72.76], [19.95, 72.72],
    // 14. Gujarat Coast (Gulf of Khambhat • Saurashtra / Kathiawar • Gulf of Kutch • Kutch)
    [20.42, 72.83], [20.95, 72.78], [21.17, 72.65], [21.68, 72.62],
    [22.25, 72.52], [22.15, 72.22], [21.75, 72.18], [21.12, 71.75],
    [20.72, 70.95], [20.88, 70.38], [21.64, 69.60], [22.24, 68.96],
    [22.45, 69.08], [22.48, 69.85], [22.65, 70.28], [22.92, 70.35],
    [23.02, 70.18], [22.82, 69.72], [22.83, 69.35], [23.18, 68.62],
    [23.68, 68.15], [23.92, 68.38], [24.12, 68.85]
  ];

  // Sovereign Island Territories of India (Andaman & Nicobar Archipelago + Lakshadweep)
  const INDIA_ISLANDS_COORDS = [
    // North, Middle & South Andaman (Port Blair)
    {
      name: 'Andaman Islands',
      polygon: [
        [13.52, 92.95], [13.25, 93.05], [12.65, 92.98], [12.15, 92.85],
        [11.62, 92.75], [11.52, 92.62], [12.12, 92.65], [12.85, 92.75],
        [13.45, 92.82], [13.52, 92.95]
      ]
    },
    // Little Andaman
    {
      name: 'Little Andaman',
      polygon: [
        [10.88, 92.58], [10.55, 92.60], [10.52, 92.42], [10.85, 92.42], [10.88, 92.58]
      ]
    },
    // Car Nicobar & Great Nicobar (Indira Point)
    {
      name: 'Nicobar Islands',
      polygon: [
        [9.25, 92.82], [9.12, 92.85], [9.12, 92.72], [9.25, 92.72], [9.25, 92.82]
      ]
    },
    {
      name: 'Great Nicobar',
      polygon: [
        [7.22, 93.88], [6.76, 93.84], [6.82, 93.68], [7.18, 93.72], [7.22, 93.88]
      ]
    },
    // Lakshadweep Archipelago (Kavaratti, Agatti, Minicoy)
    {
      name: 'Lakshadweep (Kavaratti)',
      polygon: [
        [11.25, 72.78], [10.95, 72.85], [10.55, 72.65], [10.62, 72.52],
        [11.15, 72.62], [11.25, 72.78]
      ]
    },
    {
      name: 'Minicoy Island',
      polygon: [
        [8.34, 73.08], [8.24, 73.06], [8.26, 72.98], [8.34, 73.08]
      ]
    }
  ];

  // Internal State & Union Territory Boundary Polylines [lat, lng][] covering all Indian States
  const INDIA_STATE_BORDERS = [
    // 1. Ladakh / Jammu & Kashmir Border
    [[35.35, 73.45], [34.85, 75.15], [34.52, 75.85], [33.45, 76.25], [32.92, 76.02]],
    // 2. J&K + Ladakh / Himachal Pradesh Border
    [[32.48, 75.32], [32.68, 75.82], [32.92, 76.02], [33.15, 76.85], [32.85, 77.65], [32.72, 78.42], [32.22, 78.65]],
    // 3. Himachal Pradesh / Punjab & Haryana Border
    [[32.48, 75.32], [32.05, 75.65], [31.42, 76.32], [30.85, 76.78], [30.45, 77.15], [30.38, 77.58]],
    // 4. Himachal Pradesh / Uttarakhand Border
    [[31.82, 78.82], [31.38, 78.25], [31.05, 77.82], [30.38, 77.58]],
    // 5. Uttarakhand / Uttar Pradesh Border
    [[30.38, 77.58], [29.95, 78.05], [29.52, 78.75], [29.15, 79.45], [29.15, 80.12]],
    // 6. Punjab / Haryana & Rajasthan Border
    [[30.38, 73.88], [29.95, 74.55], [29.88, 75.35], [29.98, 76.15], [30.45, 76.72], [30.85, 76.78]],
    // 7. Haryana / Rajasthan Border
    [[29.95, 74.55], [29.15, 75.25], [28.65, 75.75], [28.05, 76.05], [27.78, 76.95], [27.92, 77.35]],
    // 8. Haryana & Delhi NCR / Uttar Pradesh Border (Yamuna Line)
    [[30.38, 77.58], [29.75, 77.18], [28.85, 77.15], [28.42, 77.38], [27.92, 77.35]],
    // 9. Rajasthan / Uttar Pradesh & Madhya Pradesh Border
    [[27.92, 77.35], [27.25, 77.55], [26.68, 77.88], [26.55, 77.15], [25.85, 76.55], [25.25, 76.95], [24.55, 77.12], [24.08, 76.55], [24.45, 75.75], [24.75, 74.82], [23.85, 74.65], [23.15, 74.45]],
    // 10. Rajasthan / Gujarat Border
    [[24.48, 71.08], [24.55, 71.85], [24.38, 72.65], [24.12, 73.35], [23.62, 73.85], [23.15, 74.45]],
    // 11. Gujarat / Madhya Pradesh & Maharashtra Border
    [[23.15, 74.45], [22.45, 74.18], [21.95, 74.08], [21.55, 73.75], [20.92, 73.68], [20.28, 73.28], [20.42, 72.83]],
    // 12. Uttar Pradesh / Madhya Pradesh Border
    [[26.68, 77.88], [26.35, 78.65], [25.45, 78.42], [24.55, 78.32], [24.85, 79.15], [25.28, 79.95], [25.05, 80.95], [24.92, 81.85], [24.65, 82.65], [24.22, 82.85]],
    // 13. Uttar Pradesh / Bihar Border
    [[27.45, 83.45], [27.15, 83.92], [26.45, 84.08], [25.75, 84.15], [25.35, 83.45], [24.82, 83.35], [24.22, 82.85]],
    // 14. Bihar / Jharkhand Border
    [[24.82, 83.35], [24.48, 84.15], [24.45, 85.15], [24.58, 86.25], [24.95, 87.25], [25.25, 87.78]],
    // 15. Bihar & Jharkhand / West Bengal Border
    [[26.65, 88.02], [26.15, 87.85], [25.25, 87.78], [24.52, 87.85], [23.85, 87.25], [23.42, 86.85], [22.85, 86.35], [22.25, 86.72], [21.65, 87.55]],
    // 16. Madhya Pradesh / Chhattisgarh Border
    [[24.22, 82.85], [23.85, 82.15], [23.15, 81.65], [22.45, 81.15], [21.75, 80.65], [21.25, 80.35]],
    // 17. Madhya Pradesh / Maharashtra Border
    [[21.95, 74.08], [21.52, 74.95], [21.25, 75.85], [21.65, 76.55], [21.35, 77.65], [21.68, 78.65], [21.52, 79.65], [21.25, 80.35]],
    // 18. Jharkhand / Chhattisgarh & Odisha Border
    [[24.22, 82.85], [23.95, 83.45], [23.25, 83.95], [22.55, 84.25], [22.15, 85.15], [21.98, 86.05], [22.25, 86.72]],
    // 19. Chhattisgarh / Odisha Border
    [[22.55, 84.25], [21.85, 83.65], [21.25, 83.15], [20.45, 82.65], [19.85, 82.45], [19.15, 82.15], [18.35, 81.65], [17.85, 81.38]],
    // 20. Chhattisgarh / Maharashtra & Telangana Border
    [[21.25, 80.35], [20.45, 80.52], [19.55, 80.45], [18.85, 80.25], [18.65, 80.55], [17.85, 81.38]],
    // 21. Odisha / Andhra Pradesh Border
    [[19.25, 84.88], [18.95, 84.15], [18.65, 83.45], [18.25, 82.85], [17.95, 82.05], [17.85, 81.38]],
    // 22. Maharashtra / Telangana Border
    [[18.85, 80.25], [19.25, 79.65], [19.75, 79.05], [19.82, 78.15], [19.05, 77.75], [18.45, 77.52]],
    // 23. Maharashtra / Karnataka & Goa Border
    [[18.45, 77.52], [17.95, 76.95], [17.35, 76.15], [16.95, 75.15], [16.45, 74.35], [15.85, 74.08], [15.72, 73.68]],
    // 24. Goa / Karnataka Border
    [[15.72, 73.68], [15.85, 74.08], [15.45, 74.28], [14.95, 74.18], [14.80, 74.12]],
    // 25. Telangana / Karnataka & Andhra Pradesh Border
    [[18.45, 77.52], [17.65, 77.45], [16.85, 77.42], [16.05, 77.68], [15.95, 78.45], [16.45, 79.35], [16.85, 80.05], [17.35, 80.65], [17.85, 81.38]],
    // 26. Karnataka / Andhra Pradesh Border
    [[16.05, 77.68], [15.35, 77.15], [14.55, 76.95], [13.85, 77.55], [13.82, 78.25], [13.15, 78.48], [12.75, 78.32]],
    // 27. Andhra Pradesh / Tamil Nadu Border
    [[13.68, 80.28], [13.38, 79.65], [13.05, 79.15], [12.75, 78.32]],
    // 28. Karnataka / Tamil Nadu & Kerala Border
    [[12.75, 78.32], [12.35, 77.75], [11.95, 77.25], [11.65, 76.55], [11.88, 76.05], [12.15, 75.65], [12.50, 74.98]],
    // 29. Kerala / Tamil Nadu Border (Western Ghats Crest)
    [[11.65, 76.55], [11.05, 76.78], [10.45, 76.95], [9.95, 77.22], [9.25, 77.32], [8.65, 77.25], [8.088, 77.538]],
    // 30. West Bengal / Sikkim & Assam Border
    [[27.08, 88.02], [27.12, 88.75], [26.82, 89.85], [26.35, 89.82], [25.98, 89.82]],
    // 31. Assam / Arunachal Pradesh Border
    [[26.92, 92.05], [27.05, 93.15], [27.45, 94.15], [27.85, 95.25], [27.72, 96.02], [27.15, 96.45]],
    // 32. Assam / Meghalaya Border
    [[25.98, 89.82], [26.05, 90.75], [25.95, 91.65], [25.68, 92.45], [25.15, 92.45], [25.15, 92.02]],
    // 33. Assam / Nagaland, Manipur, Mizoram & Tripura Borders
    [[27.15, 95.35], [26.65, 94.65], [26.05, 93.85], [25.45, 93.35], [24.95, 93.15], [24.35, 92.75], [24.48, 92.12]],
    // 34. Nagaland / Manipur & Manipur / Mizoram Borders
    [[25.68, 94.78], [25.55, 94.05], [25.45, 93.35]],
    [[24.35, 92.75], [24.15, 93.35], [23.95, 94.15]],
    [[24.35, 92.75], [23.72, 92.18]]
  ];

  // Comprehensive Directory of All Indian States & Union Territories for Map Rendering
  const INDIA_STATES_META = [
    { code: 'LA', name: 'Ladakh', capital: 'Leh', lat: 34.62, lng: 77.95, major: true },
    { code: 'JK', name: 'J&K', fullName: 'Jammu & Kashmir', capital: 'Srinagar', lat: 33.72, lng: 74.68, major: true },
    { code: 'HP', name: 'Himachal Pradesh', capital: 'Shimla', lat: 31.85, lng: 77.15, major: false },
    { code: 'PB', name: 'Punjab', capital: 'Chandigarh', lat: 31.12, lng: 75.35, major: false },
    { code: 'UK', name: 'Uttarakhand', capital: 'Dehradun', lat: 30.15, lng: 79.15, major: false },
    { code: 'HR', name: 'Haryana', capital: 'Chandigarh', lat: 29.15, lng: 76.25, major: false },
    { code: 'DL', name: 'Delhi NCR', capital: 'New Delhi', lat: 28.61, lng: 77.21, major: false },
    { code: 'RJ', name: 'Rajasthan', capital: 'Jaipur', lat: 26.85, lng: 73.45, major: true },
    { code: 'GJ', name: 'Gujarat', capital: 'Gandhinagar', lat: 22.85, lng: 71.55, major: true },
    { code: 'UP', name: 'Uttar Pradesh', capital: 'Lucknow', lat: 26.95, lng: 80.75, major: true },
    { code: 'MP', name: 'Madhya Pradesh', capital: 'Bhopal', lat: 23.45, lng: 77.95, major: true },
    { code: 'BR', name: 'Bihar', capital: 'Patna', lat: 25.75, lng: 85.65, major: true },
    { code: 'JH', name: 'Jharkhand', capital: 'Ranchi', lat: 23.65, lng: 85.35, major: false },
    { code: 'WB', name: 'West Bengal', capital: 'Kolkata', lat: 23.45, lng: 87.85, major: true },
    { code: 'SK', name: 'Sikkim', capital: 'Gangtok', lat: 27.55, lng: 88.45, major: false },
    { code: 'AR', name: 'Arunachal Pradesh', capital: 'Itanagar', lat: 28.25, lng: 94.55, major: true },
    { code: 'AS', name: 'Assam', capital: 'Dispur', lat: 26.35, lng: 92.75, major: true },
    { code: 'ML', name: 'Meghalaya', capital: 'Shillong', lat: 25.55, lng: 91.25, major: false },
    { code: 'NL', name: 'Nagaland', capital: 'Kohima', lat: 26.15, lng: 94.55, major: false },
    { code: 'MN', name: 'Manipur', capital: 'Imphal', lat: 24.75, lng: 93.95, major: false },
    { code: 'MZ', name: 'Mizoram', capital: 'Aizawl', lat: 23.25, lng: 92.85, major: false },
    { code: 'TR', name: 'Tripura', capital: 'Agartala', lat: 23.75, lng: 91.65, major: false },
    { code: 'CG', name: 'Chhattisgarh', capital: 'Raipur', lat: 21.45, lng: 81.95, major: true },
    { code: 'OD', name: 'Odisha', capital: 'Bhubaneswar', lat: 20.55, lng: 84.45, major: true },
    { code: 'MH', name: 'Maharashtra', capital: 'Mumbai', lat: 19.45, lng: 75.85, major: true },
    { code: 'GA', name: 'Goa', capital: 'Panaji', lat: 15.35, lng: 74.02, major: false },
    { code: 'TS', name: 'Telangana', capital: 'Hyderabad', lat: 17.85, lng: 79.15, major: true },
    { code: 'AP', name: 'Andhra Pradesh', capital: 'Amaravati', lat: 15.75, lng: 79.55, major: true },
    { code: 'KA', name: 'Karnataka', capital: 'Bengaluru', lat: 14.65, lng: 75.85, major: true },
    { code: 'KL', name: 'Kerala', capital: 'Thiruvananthapuram', lat: 10.45, lng: 76.38, major: false },
    { code: 'TN', name: 'Tamil Nadu', capital: 'Chennai', lat: 11.15, lng: 78.55, major: true },
    { code: 'PY', name: 'Puducherry', capital: 'Puducherry', lat: 11.94, lng: 79.83, major: false },
    { code: 'AN', name: 'Andaman & Nicobar', capital: 'Port Blair', lat: 11.75, lng: 92.75, major: true },
    { code: 'LD', name: 'Lakshadweep', capital: 'Kavaratti', lat: 11.45, lng: 72.35, major: true }
  ];

  // Major River Systems of India (Hydrological Cartography Layer)
  const INDIA_RIVERS_COORDS = [
    {
      name: 'Ganga',
      labelPos: [25.65, 82.85],
      coords: [
        [30.98, 78.92], [29.95, 78.16], [28.25, 78.65], [26.45, 80.35],
        [25.43, 81.85], [25.32, 83.01], [25.60, 85.12], [25.25, 87.25],
        [24.80, 87.92], [23.45, 88.35], [22.57, 88.36], [21.85, 88.15]
      ]
    },
    {
      name: 'Yamuna',
      labelPos: [27.35, 78.15],
      coords: [
        [31.01, 78.45], [30.15, 77.28], [28.61, 77.24], [27.18, 78.02],
        [26.42, 79.25], [25.43, 81.85]
      ]
    },
    {
      name: 'Brahmaputra',
      labelPos: [26.75, 93.65],
      coords: [
        [29.12, 95.15], [28.05, 95.32], [27.47, 94.91], [26.65, 92.80],
        [26.18, 91.75], [26.02, 89.98]
      ]
    },
    {
      name: 'Indus',
      labelPos: [34.45, 76.85],
      coords: [
        [32.95, 79.15], [34.15, 77.58], [34.62, 76.35], [35.35, 75.55], [35.85, 74.55]
      ]
    },
    {
      name: 'Narmada',
      labelPos: [22.35, 76.25],
      coords: [
        [22.67, 81.75], [23.12, 79.92], [22.75, 77.72], [22.15, 75.45],
        [21.85, 73.75], [21.68, 72.62]
      ]
    },
    {
      name: 'Mahanadi',
      labelPos: [20.95, 83.95],
      coords: [
        [20.25, 81.55], [21.25, 82.15], [21.68, 83.85], [20.85, 84.55],
        [20.46, 85.88], [20.28, 86.68]
      ]
    },
    {
      name: 'Godavari',
      labelPos: [18.85, 78.95],
      coords: [
        [19.95, 73.55], [19.45, 75.35], [19.15, 77.32], [18.75, 79.52],
        [17.65, 80.88], [17.00, 81.78], [16.72, 82.22]
      ]
    },
    {
      name: 'Krishna',
      labelPos: [16.35, 77.25],
      coords: [
        [17.92, 73.66], [16.85, 74.65], [16.35, 76.15], [16.08, 78.87],
        [16.51, 80.62], [15.95, 80.92]
      ]
    },
    {
      name: 'Kaveri',
      labelPos: [11.35, 77.85],
      coords: [
        [12.38, 75.52], [12.42, 76.68], [11.78, 77.80], [10.82, 78.68], [11.14, 79.85]
      ]
    }
  ];

  // Physiographic & Topographic Regions of India
  const INDIA_PHYSIOGRAPHY_LABELS = [
    { name: 'HIMALAYAN ARC', lat: 32.85, lng: 77.85, kind: 'mountain' },
    { name: 'THAR DESERT', lat: 27.35, lng: 71.35, kind: 'desert' },
    { name: 'RANN OF KUTCH', lat: 23.85, lng: 69.85, kind: 'region' },
    { name: 'INDO-GANGETIC PLAIN', lat: 26.35, lng: 82.45, kind: 'plain' },
    { name: 'VINDHYA & SATPURA RANGE', lat: 22.75, lng: 77.65, kind: 'mountain' },
    { name: 'CHOTA NAGPUR PLATEAU', lat: 23.15, lng: 84.85, kind: 'plateau' },
    { name: 'DECCAN PLATEAU', lat: 17.85, lng: 76.45, kind: 'plateau' },
    { name: 'WESTERN GHATS (SAHYADRI)', lat: 14.35, lng: 74.65, kind: 'mountain' },
    { name: 'EASTERN GHATS', lat: 16.55, lng: 80.85, kind: 'mountain' },
    { name: 'KONKAN COAST', lat: 17.45, lng: 72.05, kind: 'coast' },
    { name: 'MALABAR COAST', lat: 10.35, lng: 75.05, kind: 'coast' },
    { name: 'COROMANDEL COAST', lat: 12.15, lng: 81.45, kind: 'coast' },
    { name: 'SUNDARBANS DELTA', lat: 21.45, lng: 88.85, kind: 'coast' },
    { name: 'GULF OF KUTCH', lat: 22.55, lng: 68.35, kind: 'water' },
    { name: 'GULF OF KHAMBHAT', lat: 20.85, lng: 71.85, kind: 'water' },
    { name: 'PALK STRAIT & GULF OF MANNAR', lat: 8.85, lng: 79.35, kind: 'water' }
  ];

  const METRO_PRESETS = {
    pan_india: {
      id: 'pan_india',
      name: 'All-India Tri-Modal Grid (NH • DFC Rail • Sagarmala Sea)',
      region: 'Pan-India • Golden Quadrilateral + WDFC/EDFC + Coastal Ports',
      currency: '₹',
      center: [20.5, 78.9],
      zoom: 5,
      depot: {
        id: 'HUB-JNPT-BOM',
        name: 'JNPT Nhava Sheva & Navi Mumbai Multi-Modal Park (MMLP)',
        address: 'JNPT Port-Rail-Highway Terminal, Navi Mumbai, Maharashtra',
        lat: 18.949,
        lng: 72.951
      },
      disruptionPreset: {
        id: 'DIS-IND-1',
        label: 'NH-48 Mumbai-Gujarat & Western Ghat Monsoon Congestion',
        type: 'traffic',
        modes: ['road'],
        lat: 20.38,
        lng: 72.92,
        radiusKm: 135,
        multiplier: 1.95,
        active: true
      },
      roadblockPreset: {
        id: 'DIS-IND-2',
        label: 'Central Trunk Rail & Highway Maintenance Block (Nagpur-Itarsi)',
        type: 'roadblock',
        modes: ['road', 'rail'],
        lat: 21.15,
        lng: 79.08,
        radiusKm: 140,
        multiplier: 2.25,
        active: true
      },
      vehicles: [
        {
          id: 'ROAD-101',
          name: 'NH-Express-01 (Tata Prima 5530.S HCV)',
          type: 'Road • National Highway Heavy Truck',
          mode: 'road',
          capacityKg: 3500,
          speedKmh: 58,
          costPerKm: 44,
          costPerHour: 360,
          fixedCost: 5500,
          co2PerKm: 720,
          color: '#ea580c',
          active: true
        },
        {
          id: 'ROAD-102',
          name: 'NH-Dakshin-02 (Ashok Leyland AVTR 4220)',
          type: 'Road • Super-Expressway Container HCV',
          mode: 'road',
          capacityKg: 3500,
          speedKmh: 56,
          costPerKm: 42,
          costPerHour: 350,
          fixedCost: 5200,
          co2PerKm: 690,
          color: '#d97706',
          active: true
        },
        {
          id: 'RAIL-201',
          name: 'WDFC-Shakti-03 (WAG-12B CONCOR Double-Stack)',
          type: 'Rail • Dedicated Freight Corridor Rake',
          mode: 'rail',
          capacityKg: 6500,
          speedKmh: 75,
          costPerKm: 26,
          costPerHour: 480,
          fixedCost: 8500,
          co2PerKm: 190,
          color: '#2563eb',
          active: true
        },
        {
          id: 'RAIL-202',
          name: 'BharatRail-04 (Indian Railways BLC Container Rake)',
          type: 'Rail • Trunk Line Multi-Commodity Rake',
          mode: 'rail',
          capacityKg: 6000,
          speedKmh: 70,
          costPerKm: 28,
          costPerHour: 460,
          fixedCost: 8000,
          co2PerKm: 210,
          color: '#7c3aed',
          active: true
        },
        {
          id: 'SEA-301',
          name: 'SagarMala-05 (SCI Coastal Container Feeder)',
          type: 'Sea • Coastal Container Vessel',
          mode: 'sea',
          capacityKg: 9000,
          speedKmh: 38,
          costPerKm: 18,
          costPerHour: 520,
          fixedCost: 11000,
          co2PerKm: 120,
          color: '#059669',
          active: true
        },
        {
          id: 'SEA-302',
          name: 'Samudra-06 (Sagarmala Ro-Ro Freight Vessel)',
          type: 'Sea • Roll-On/Roll-Off Maritime Carrier',
          mode: 'sea',
          capacityKg: 8500,
          speedKmh: 36,
          costPerKm: 19,
          costPerHour: 500,
          fixedCost: 10500,
          co2PerKm: 130,
          color: '#0284c7',
          active: true
        }
      ],
      orders: [
        // ROAD ORDERS (National Highways & Industrial Parks)
        { id: 'IND-RD-01', name: 'Pune Chakan Auto Manufacturing Cluster', address: 'NH-60 MIDC Chakan, Pune, Maharashtra', state: 'Maharashtra', mode: 'road', lat: 18.7605, lng: 73.8635, weightKg: 680, serviceMinutes: 35, priority: 'critical', windowStartMin: 0, windowEndMin: 900 },
        { id: 'IND-RD-02', name: 'Surat Hazira Textile & Petrochem Hub', address: 'NH-48 Sachin GIDC, Surat, Gujarat', state: 'Gujarat', mode: 'road', lat: 21.1702, lng: 72.8311, weightKg: 740, serviceMinutes: 40, priority: 'critical', windowStartMin: 0, windowEndMin: 1100 },
        { id: 'IND-RD-03', name: 'Ahmedabad Sanand Auto & Semiconductor GIDC', address: 'NH-947 Sanand Industrial Estate, Gujarat', state: 'Gujarat', mode: 'road', lat: 23.0225, lng: 72.5714, weightKg: 820, serviceMinutes: 45, priority: 'standard', windowStartMin: 60, windowEndMin: 1800 },
        { id: 'IND-RD-04', name: 'Indore Pithampur Pharma & Auto SEZ', address: 'AB Road NH-52, Pithampur, Madhya Pradesh', state: 'Madhya Pradesh', mode: 'road', lat: 22.6139, lng: 75.6845, weightKg: 790, serviceMinutes: 40, priority: 'standard', windowStartMin: 60, windowEndMin: 1900 },
        { id: 'IND-RD-05', name: 'Hyderabad Genome Valley & Pharma City', address: 'NH-44 Shamirpet Biotech Park, Telangana', state: 'Telangana', mode: 'road', lat: 17.385, lng: 78.4867, weightKg: 650, serviceMinutes: 35, priority: 'critical', windowStartMin: 0, windowEndMin: 1500 },
        { id: 'IND-RD-06', name: 'Bengaluru Peenya Electronics & Aero Hub', address: 'NH-48 Tumkur Rd, Peenya, Karnataka', state: 'Karnataka', mode: 'road', lat: 13.0285, lng: 77.5197, weightKg: 760, serviceMinutes: 40, priority: 'critical', windowStartMin: 60, windowEndMin: 2100 },
        { id: 'IND-RD-07', name: 'Jaipur Sitapura Gems & Engineering SEZ', address: 'NH-48 Tonk Rd, Sitapura, Rajasthan', state: 'Rajasthan', mode: 'road', lat: 26.7795, lng: 75.8475, weightKg: 710, serviceMinutes: 40, priority: 'standard', windowStartMin: 120, windowEndMin: 2400 },
        { id: 'IND-RD-08', name: 'Coimbatore Precision Foundry & Textile Park', address: 'NH-544 Avinashi Rd, Coimbatore, Tamil Nadu', state: 'Tamil Nadu', mode: 'road', lat: 11.0168, lng: 76.9558, weightKg: 810, serviceMinutes: 45, priority: 'economy', windowStartMin: 120, windowEndMin: 2800 },

        // RAIL ORDERS (Indian Railways Freight / CONCOR ICDs / DFC Terminals)
        { id: 'IND-RL-09', name: 'Delhi-NCR Dadri CONCOR Mega ICD (WDFC/EDFC)', address: 'WDFC-EDFC Junction Terminal, Greater Noida, UP', state: 'Delhi-NCR / UP', mode: 'rail', lat: 28.5505, lng: 77.5535, weightKg: 1450, serviceMinutes: 55, priority: 'critical', windowStartMin: 60, windowEndMin: 2200 },
        { id: 'IND-RL-10', name: 'Vadodara Makarpura WDFC Rail Freight Terminal', address: 'Western DFC Corridor, Vadodara, Gujarat', state: 'Gujarat', mode: 'rail', lat: 22.2585, lng: 73.1955, weightKg: 1250, serviceMinutes: 45, priority: 'critical', windowStartMin: 0, windowEndMin: 1200 },
        { id: 'IND-RL-11', name: 'Nagpur MIHAN Central Multi-Modal Rail ICD', address: 'Central India Zero-Mile Rail Junction, Nagpur, MH', state: 'Maharashtra', mode: 'rail', lat: 21.0855, lng: 79.0525, weightKg: 1380, serviceMinutes: 50, priority: 'standard', windowStartMin: 60, windowEndMin: 1800 },
        { id: 'IND-RL-12', name: 'Kanpur Bhaupur EDFC Freight Corridor Hub', address: 'Eastern DFC Mega Terminal, Kanpur, UP', state: 'Uttar Pradesh', mode: 'rail', lat: 26.4499, lng: 80.3319, weightKg: 1520, serviceMinutes: 50, priority: 'standard', windowStartMin: 120, windowEndMin: 2500 },
        { id: 'IND-RL-13', name: 'Kolkata Dankuni Eastern DFC Rail Terminal', address: 'EDFC Eastern Terminus, Hooghly, West Bengal', state: 'West Bengal', mode: 'rail', lat: 22.6765, lng: 88.2925, weightKg: 1600, serviceMinutes: 60, priority: 'economy', windowStartMin: 180, windowEndMin: 3200 },
        { id: 'IND-RL-14', name: 'Ludhiana Sahnewal Industrial CONCOR ICD', address: 'Northern Railway Freight Hub, Ludhiana, Punjab', state: 'Punjab', mode: 'rail', lat: 30.8445, lng: 75.9825, weightKg: 1350, serviceMinutes: 50, priority: 'standard', windowStartMin: 120, windowEndMin: 2800 },
        { id: 'IND-RL-15', name: 'Raipur Bhilai Steel & Mineral Rail ICD', address: 'SECR Freight Corridor, Raipur, Chhattisgarh', state: 'Chhattisgarh', mode: 'rail', lat: 21.2514, lng: 81.6296, weightKg: 1480, serviceMinutes: 50, priority: 'standard', windowStartMin: 90, windowEndMin: 2400 },
        { id: 'IND-RL-16', name: 'Vijayawada Rayanapadu Railway Freight Hub', address: 'SCR Grand Trunk Junction, Andhra Pradesh', state: 'Andhra Pradesh', mode: 'rail', lat: 16.5062, lng: 80.648, weightKg: 1320, serviceMinutes: 45, priority: 'standard', windowStartMin: 90, windowEndMin: 2200 },

        // SEA ORDERS (Sagarmala Major Coastal Shipping Ports)
        { id: 'IND-SE-17', name: 'Mundra Port Container Terminal (Adani CT-4)', address: 'Gulf of Kutch Maritime Zone, Mundra, Gujarat', state: 'Gujarat (Coast)', mode: 'sea', lat: 22.7385, lng: 69.7085, weightKg: 2100, serviceMinutes: 70, priority: 'critical', windowStartMin: 0, windowEndMin: 2100 },
        { id: 'IND-SE-18', name: 'Mormugao Port Maritime Terminal', address: 'Vasco da Gama Coastal Berth, Goa', state: 'Goa (Coast)', mode: 'sea', lat: 15.4085, lng: 73.7985, weightKg: 1750, serviceMinutes: 60, priority: 'critical', windowStartMin: 0, windowEndMin: 1500 },
        { id: 'IND-SE-19', name: 'New Mangalore Port Panambur Berth', address: 'NMPT Coastal Shipping Hub, Karnataka', state: 'Karnataka (Coast)', mode: 'sea', lat: 12.9275, lng: 74.8125, weightKg: 1850, serviceMinutes: 65, priority: 'standard', windowStartMin: 60, windowEndMin: 2400 },
        { id: 'IND-SE-20', name: 'Cochin Port Vallarpadam ICTT Terminal', address: 'Willingdon Island Maritime Zone, Kochi, Kerala', state: 'Kerala (Coast)', mode: 'sea', lat: 9.9675, lng: 76.2455, weightKg: 2200, serviceMinutes: 70, priority: 'critical', windowStartMin: 60, windowEndMin: 2600 },
        { id: 'IND-SE-21', name: 'Tuticorin V.O. Chidambaranar Coastal Port', address: 'Gulf of Mannar Container Berth, Tamil Nadu', state: 'Tamil Nadu (Coast)', mode: 'sea', lat: 8.7545, lng: 78.1795, weightKg: 1950, serviceMinutes: 65, priority: 'standard', windowStartMin: 120, windowEndMin: 3400 },
        { id: 'IND-SE-22', name: 'Chennai Kamarajar (Ennore) Maritime Port', address: 'Coromandel Coast Container Terminal, Chennai, TN', state: 'Tamil Nadu (Coast)', mode: 'sea', lat: 13.2265, lng: 80.3245, weightKg: 2300, serviceMinutes: 75, priority: 'standard', windowStartMin: 180, windowEndMin: 4200 },
        { id: 'IND-SE-23', name: 'Visakhapatnam Vizag Deepwater Container Port', address: 'East Coast Maritime Hub, Visakhapatnam, AP', state: 'Andhra Pradesh (Coast)', mode: 'sea', lat: 17.6868, lng: 83.2985, weightKg: 2150, serviceMinutes: 70, priority: 'economy', windowStartMin: 180, windowEndMin: 4800 },
        { id: 'IND-SE-24', name: 'Paradip Port Sagarmala Coastal Terminal', address: 'Mahanadi Estuary Berth, Jagatsinghpur, Odisha', state: 'Odisha (Coast)', mode: 'sea', lat: 20.2645, lng: 86.6725, weightKg: 2250, serviceMinutes: 75, priority: 'economy', windowStartMin: 240, windowEndMin: 5400 }
      ]
    },

    western_corridor: {
      id: 'western_corridor',
      name: 'Western DFC & Arabian Sea Corridor (GJ • MH • RJ • NCR)',
      region: 'Western India • Delhi-Mumbai Industrial Corridor (DMIC)',
      currency: '₹',
      center: [22.9, 72.8],
      zoom: 6,
      depot: {
        id: 'HUB-MUNDRA',
        name: 'Mundra Port & WDFC Intermodal Mega-Hub',
        address: 'Special Economic Zone & Rail-Sea Terminal, Kutch, Gujarat',
        lat: 22.742,
        lng: 69.714
      },
      disruptionPreset: {
        id: 'DIS-WEST-1',
        label: 'Bharuch Narmada Bridge & NH-48 Toll Bottleneck',
        type: 'traffic',
        modes: ['road'],
        lat: 21.705,
        lng: 72.995,
        radiusKm: 85,
        multiplier: 2.05,
        active: true
      },
      roadblockPreset: {
        id: 'DIS-WEST-2',
        label: 'Aravalli Pass Highway & Rail Track Landslide Diversion',
        type: 'roadblock',
        modes: ['road', 'rail'],
        lat: 24.85,
        lng: 73.71,
        radiusKm: 90,
        multiplier: 2.3,
        active: true
      },
      vehicles: [
        {
          id: 'W-ROAD-1',
          name: 'DMIC-Prime-01 (Tata Prima 5530.S)',
          type: 'Road • Delhi-Mumbai Expressway HCV',
          mode: 'road',
          capacityKg: 3200,
          speedKmh: 62,
          costPerKm: 42,
          costPerHour: 350,
          fixedCost: 5000,
          co2PerKm: 700,
          color: '#ea580c',
          active: true
        },
        {
          id: 'W-ROAD-2',
          name: 'Saurashtra-02 (Mahindra Blazo X 46)',
          type: 'Road • NH-27/NH-48 Heavy Tractor',
          mode: 'road',
          capacityKg: 3200,
          speedKmh: 58,
          costPerKm: 40,
          costPerHour: 340,
          fixedCost: 4800,
          co2PerKm: 680,
          color: '#d97706',
          active: true
        },
        {
          id: 'W-RAIL-3',
          name: 'WDFC-Garuda-03 (Double-Stack Electric Rake)',
          type: 'Rail • Western Dedicated Freight Corridor',
          mode: 'rail',
          capacityKg: 6500,
          speedKmh: 78,
          costPerKm: 25,
          costPerHour: 460,
          fixedCost: 8200,
          co2PerKm: 180,
          color: '#2563eb',
          active: true
        },
        {
          id: 'W-SEA-4',
          name: 'Arabian-Feeder-04 (West Coast Container Ship)',
          type: 'Sea • Arabian Sea Coastal Ro-Ro/Feeder',
          mode: 'sea',
          capacityKg: 8500,
          speedKmh: 38,
          costPerKm: 17,
          costPerHour: 490,
          fixedCost: 9800,
          co2PerKm: 115,
          color: '#059669',
          active: true
        }
      ],
      orders: [
        { id: 'WST-01', name: 'Gurugram Manesar Auto Cluster', address: 'IMT Manesar NH-48, Haryana', state: 'Haryana / NCR', mode: 'road', lat: 28.3585, lng: 76.9365, weightKg: 790, serviceMinutes: 40, priority: 'economy', windowStartMin: 120, windowEndMin: 2200 },
        { id: 'WST-02', name: 'Vapi Chemical & Pharma GIDC', address: 'NH-48 Vapi, Valsad, Gujarat', state: 'Gujarat', mode: 'road', lat: 20.3893, lng: 72.9106, weightKg: 710, serviceMinutes: 35, priority: 'standard', windowStartMin: 30, windowEndMin: 1400 },
        { id: 'WST-03', name: 'Ahmedabad Sanand Auto Hub', address: 'Sanand GIDC, Gujarat', state: 'Gujarat', mode: 'road', lat: 23.0225, lng: 72.5714, weightKg: 690, serviceMinutes: 35, priority: 'critical', windowStartMin: 0, windowEndMin: 900 },
        { id: 'WST-04', name: 'Bhiwandi Mega E-Commerce Fulfilment Park', address: 'Mumbai-Nashik Expy, Thane, MH', state: 'Maharashtra', mode: 'road', lat: 19.2813, lng: 73.0483, weightKg: 820, serviceMinutes: 45, priority: 'critical', windowStartMin: 60, windowEndMin: 1600 },
        { id: 'WST-05', name: 'Udaipur Mineral & Zinc Smelter Hub', address: 'NH-48 Sukher Industrial Area, Rajasthan', state: 'Rajasthan', mode: 'road', lat: 24.5854, lng: 73.7125, weightKg: 680, serviceMinutes: 35, priority: 'standard', windowStartMin: 60, windowEndMin: 1500 },
        { id: 'WST-06', name: 'Surat Textile & Diamond Logistics Park', address: 'NH-48 Surat, Gujarat', state: 'Gujarat', mode: 'road', lat: 21.1702, lng: 72.8311, weightKg: 760, serviceMinutes: 40, priority: 'standard', windowStartMin: 30, windowEndMin: 1200 },
        { id: 'WST-07', name: 'Rajkot Engineering & Foundry GIDC', address: 'Metoda GIDC, Rajkot, Gujarat', state: 'Gujarat', mode: 'road', lat: 22.3039, lng: 70.8022, weightKg: 620, serviceMinutes: 30, priority: 'critical', windowStartMin: 0, windowEndMin: 700 },

        { id: 'WST-08', name: 'Rewari WDFC Double-Stack Container Terminal', address: 'WDFC Southern Haryana Hub', state: 'Haryana', mode: 'rail', lat: 28.1925, lng: 76.6185, weightKg: 1480, serviceMinutes: 50, priority: 'critical', windowStartMin: 60, windowEndMin: 1800 },
        { id: 'WST-09', name: 'Vadodara CONCOR Rail Container Depot', address: 'WDFC Central Gujarat Yard', state: 'Gujarat', mode: 'rail', lat: 22.3072, lng: 73.1812, weightKg: 1290, serviceMinutes: 45, priority: 'standard', windowStartMin: 30, windowEndMin: 1200 },
        { id: 'WST-10', name: 'Jodhpur Basni Thar Dry Port ICD', address: 'NWR Rail Freight Terminal, Jodhpur', state: 'Rajasthan', mode: 'rail', lat: 26.2389, lng: 73.0243, weightKg: 1150, serviceMinutes: 45, priority: 'standard', windowStartMin: 30, windowEndMin: 1500 },
        { id: 'WST-11', name: 'Palanpur WDFC Junction Terminal', address: 'Western DFC North Gujarat Hub', state: 'Gujarat', mode: 'rail', lat: 24.1725, lng: 72.4345, weightKg: 1180, serviceMinutes: 40, priority: 'critical', windowStartMin: 0, windowEndMin: 950 },
        { id: 'WST-12', name: 'Jaipur Phulera WDFC Dry Port ICD', address: 'WDFC Rajasthan Mega Junction', state: 'Rajasthan', mode: 'rail', lat: 26.8725, lng: 75.2385, weightKg: 1420, serviceMinutes: 50, priority: 'standard', windowStartMin: 60, windowEndMin: 1600 },

        { id: 'WST-13', name: 'JNPT Nhava Sheva Gateway Terminal', address: 'Navi Mumbai Maritime Hub, MH', state: 'Maharashtra (Coast)', mode: 'sea', lat: 18.949, lng: 72.951, weightKg: 2350, serviceMinutes: 70, priority: 'critical', windowStartMin: 60, windowEndMin: 2100 },
        { id: 'WST-14', name: 'Deendayal Port Authority (Kandla Port)', address: 'Gulf of Kutch Berth, Gandhidham, GJ', state: 'Gujarat (Coast)', mode: 'sea', lat: 23.0085, lng: 70.2185, weightKg: 1950, serviceMinutes: 60, priority: 'critical', windowStartMin: 0, windowEndMin: 600 },
        { id: 'WST-15', name: 'Hazira Deepwater LNG & Container Port', address: 'Tapi Estuary Terminal, Surat, GJ', state: 'Gujarat (Coast)', mode: 'sea', lat: 21.0925, lng: 72.6325, weightKg: 2050, serviceMinutes: 65, priority: 'standard', windowStartMin: 30, windowEndMin: 1600 },
        { id: 'WST-16', name: 'Pipavav Port APM Maritime Terminal', address: 'Saurashtra Coast, Amreli, Gujarat', state: 'Gujarat (Coast)', mode: 'sea', lat: 20.9165, lng: 71.5055, weightKg: 1850, serviceMinutes: 60, priority: 'standard', windowStartMin: 30, windowEndMin: 1400 }
      ]
    },

    southern_peninsula: {
      id: 'southern_peninsula',
      name: 'Southern Peninsula Tri-Modal Grid (TN • KA • KL • AP • TS)',
      region: 'South India • Chennai-Bengaluru-Hyderabad & Dual-Coast Shipping',
      currency: '₹',
      center: [13.2, 77.8],
      zoom: 6,
      depot: {
        id: 'HUB-CHENNAI',
        name: 'Chennai Port & Sriperumbudur Multi-Modal Park',
        address: 'Chennai-Ennore Port & CONCOR Southern Terminal, Tamil Nadu',
        lat: 13.0827,
        lng: 80.2707
      },
      disruptionPreset: {
        id: 'DIS-SOUTH-1',
        label: 'NH-48 Vellore-Krishnagiri Electronics Corridor Bottleneck',
        type: 'traffic',
        modes: ['road'],
        lat: 12.75,
        lng: 78.65,
        radiusKm: 75,
        multiplier: 1.95,
        active: true
      },
      roadblockPreset: {
        id: 'DIS-SOUTH-2',
        label: 'Palakkad Gap & Nilgiri Western Ghat Freight Restriction',
        type: 'roadblock',
        modes: ['road', 'rail'],
        lat: 10.78,
        lng: 76.65,
        radiusKm: 75,
        multiplier: 2.2,
        active: true
      },
      vehicles: [
        {
          id: 'S-ROAD-1',
          name: 'Dakshin-01 (Ashok Leyland AVTR 4825)',
          type: 'Road • Southern Golden Quadrilateral HCV',
          mode: 'road',
          capacityKg: 3400,
          speedKmh: 58,
          costPerKm: 41,
          costPerHour: 340,
          fixedCost: 4900,
          co2PerKm: 690,
          color: '#ea580c',
          active: true
        },
        {
          id: 'S-RAIL-2',
          name: 'Cauvery-Rake-02 (Southern Railway Container Express)',
          type: 'Rail • SR/SCR Intermodal Electric Rake',
          mode: 'rail',
          capacityKg: 6000,
          speedKmh: 72,
          costPerKm: 26,
          costPerHour: 450,
          fixedCost: 7800,
          co2PerKm: 195,
          color: '#2563eb',
          active: true
        },
        {
          id: 'S-SEA-3',
          name: 'Coromandel-03 (Peninsula Coastal Container Vessel)',
          type: 'Sea • Bay of Bengal & Arabian Sea Feeder',
          mode: 'sea',
          capacityKg: 8800,
          speedKmh: 37,
          costPerKm: 18,
          costPerHour: 510,
          fixedCost: 10200,
          co2PerKm: 120,
          color: '#059669',
          active: true
        }
      ],
      orders: [
        { id: 'STH-01', name: 'Hosur EV & Precision Manufacturing SEZ', address: 'NH-44 SIPCOT Hosur, Tamil Nadu', state: 'Tamil Nadu', mode: 'road', lat: 12.7409, lng: 77.8253, weightKg: 640, serviceMinutes: 35, priority: 'critical', windowStartMin: 0, windowEndMin: 800 },
        { id: 'STH-02', name: 'Tiruppur Knitwear Export Cluster', address: 'NH-544 Tiruppur, Tamil Nadu', state: 'Tamil Nadu', mode: 'road', lat: 11.1085, lng: 77.3411, weightKg: 710, serviceMinutes: 35, priority: 'standard', windowStartMin: 30, windowEndMin: 1200 },
        { id: 'STH-03', name: 'Mysuru Hebbal Electronics & Auto Park', address: 'Mysuru Ring Rd, Karnataka', state: 'Karnataka', mode: 'road', lat: 12.3585, lng: 76.6155, weightKg: 590, serviceMinutes: 30, priority: 'standard', windowStartMin: 30, windowEndMin: 1300 },
        { id: 'STH-04', name: 'Tirupati Sri City Integrated Manufacturing Zone', address: 'NH-16 Sri City, Andhra Pradesh', state: 'Andhra Pradesh', mode: 'road', lat: 13.5555, lng: 80.0255, weightKg: 560, serviceMinutes: 30, priority: 'critical', windowStartMin: 0, windowEndMin: 600 },
        { id: 'STH-05', name: 'Madurai Kappalur Industrial Estate', address: 'NH-44 Madurai, Tamil Nadu', state: 'Tamil Nadu', mode: 'road', lat: 9.8825, lng: 78.0455, weightKg: 680, serviceMinutes: 35, priority: 'economy', windowStartMin: 60, windowEndMin: 1600 },

        { id: 'STH-06', name: 'Bengaluru Whitefield CONCOR Mega ICD', address: 'SWR Container Terminal, Whitefield, KA', state: 'Karnataka', mode: 'rail', lat: 12.9895, lng: 77.7525, weightKg: 1350, serviceMinutes: 45, priority: 'critical', windowStartMin: 0, windowEndMin: 950 },
        { id: 'STH-07', name: 'Hyderabad Sanatnagar CONCOR Rail ICD', address: 'SCR Freight Hub, Hyderabad, Telangana', state: 'Telangana', mode: 'rail', lat: 17.4565, lng: 78.4425, weightKg: 1420, serviceMinutes: 50, priority: 'critical', windowStartMin: 60, windowEndMin: 1600 },
        { id: 'STH-08', name: 'Vijayawada Gunadala Railway Freight Yard', address: 'SCR Coastal Trunk Junction, AP', state: 'Andhra Pradesh', mode: 'rail', lat: 16.5185, lng: 80.6725, weightKg: 1280, serviceMinutes: 45, priority: 'standard', windowStartMin: 30, windowEndMin: 1400 },
        { id: 'STH-09', name: 'Coimbatore Irugur CONCOR Rail Terminal', address: 'Southern Railway Freight Yard, TN', state: 'Tamil Nadu', mode: 'rail', lat: 11.0125, lng: 77.0655, weightKg: 1240, serviceMinutes: 45, priority: 'standard', windowStartMin: 30, windowEndMin: 1450 },
        { id: 'STH-10', name: 'Guntur Cold-Chain Agri & Spice Rail Hub', address: 'SCR Agri Export Terminal, AP', state: 'Andhra Pradesh', mode: 'rail', lat: 16.3067, lng: 80.4365, weightKg: 1190, serviceMinutes: 40, priority: 'standard', windowStartMin: 30, windowEndMin: 1350 },

        { id: 'STH-11', name: 'Krishnapatnam Deepwater Container Port', address: 'SPSR Nellore Coast, Andhra Pradesh', state: 'Andhra Pradesh (Coast)', mode: 'sea', lat: 14.2535, lng: 80.1255, weightKg: 1950, serviceMinutes: 60, priority: 'critical', windowStartMin: 0, windowEndMin: 900 },
        { id: 'STH-12', name: 'Kakinada Deepwater Sagarmala Port', address: 'Godavari Coast Terminal, AP', state: 'Andhra Pradesh (Coast)', mode: 'sea', lat: 16.9725, lng: 82.2825, weightKg: 1850, serviceMinutes: 60, priority: 'standard', windowStartMin: 60, windowEndMin: 1900 },
        { id: 'STH-13', name: 'Tuticorin V.O.C. Coastal Container Berth', address: 'Gulf of Mannar Maritime Hub, TN', state: 'Tamil Nadu (Coast)', mode: 'sea', lat: 8.7545, lng: 78.1795, weightKg: 2100, serviceMinutes: 65, priority: 'critical', windowStartMin: 60, windowEndMin: 2100 },
        { id: 'STH-14', name: 'Kochi Vallarpadam International Transshipment Port', address: 'Malabar Coast ICTT, Kerala', state: 'Kerala (Coast)', mode: 'sea', lat: 9.9675, lng: 76.2455, weightKg: 2250, serviceMinutes: 70, priority: 'economy', windowStartMin: 120, windowEndMin: 3400 }
      ]
    },

    eastern_industrial: {
      id: 'eastern_industrial',
      name: 'Eastern Mineral, Steel & Sagarmala Grid (WB • OD • JH • CG • BR)',
      region: 'Eastern India • EDFC + Steel/Coal Belt + Bay of Bengal Ports',
      currency: '₹',
      center: [21.6, 85.2],
      zoom: 6,
      depot: {
        id: 'HUB-HALDIA-CCU',
        name: 'Haldia Port & Dankuni Multi-Modal Logistics Hub',
        address: 'Syama Prasad Mookerjee Port & EDFC Terminus, West Bengal',
        lat: 22.0667,
        lng: 88.0698
      },
      disruptionPreset: {
        id: 'DIS-EAST-1',
        label: 'NH-16 Kharagpur-Balasore Cyclone & Heavy Freight Slowdown',
        type: 'traffic',
        modes: ['road'],
        lat: 21.85,
        lng: 87.15,
        radiusKm: 75,
        multiplier: 2.0,
        active: true
      },
      roadblockPreset: {
        id: 'DIS-EAST-2',
        label: 'Chota Nagpur Plateau Ghat & Mineral Corridor Block',
        type: 'roadblock',
        modes: ['road', 'rail'],
        lat: 23.15,
        lng: 85.85,
        radiusKm: 80,
        multiplier: 2.3,
        active: true
      },
      vehicles: [
        {
          id: 'E-ROAD-1',
          name: 'Purva-Express-01 (Tata Prima 5530.S)',
          type: 'Road • NH-16 / NH-19 Heavy Cargo HCV',
          mode: 'road',
          capacityKg: 3400,
          speedKmh: 55,
          costPerKm: 42,
          costPerHour: 330,
          fixedCost: 4800,
          co2PerKm: 700,
          color: '#ea580c',
          active: true
        },
        {
          id: 'E-RAIL-2',
          name: 'EDFC-Ispat-02 (SER Heavy Steel & Container Rake)',
          type: 'Rail • Eastern Dedicated Freight Corridor Rake',
          mode: 'rail',
          capacityKg: 6500,
          speedKmh: 72,
          costPerKm: 25,
          costPerHour: 450,
          fixedCost: 8000,
          co2PerKm: 185,
          color: '#2563eb',
          active: true
        },
        {
          id: 'E-SEA-3',
          name: 'Kalinga-03 (Bay of Bengal Coastal Vessel)',
          type: 'Sea • Sagarmala East Coast Bulk/Container Ship',
          mode: 'sea',
          capacityKg: 8800,
          speedKmh: 36,
          costPerKm: 17,
          costPerHour: 490,
          fixedCost: 9600,
          co2PerKm: 118,
          color: '#059669',
          active: true
        }
      ],
      orders: [
        { id: 'EST-01', name: 'Sambalpur Aluminium & Power Cluster', address: 'NH-53 Hirakud Industrial Area, Odisha', state: 'Odisha', mode: 'road', lat: 21.4669, lng: 83.9812, weightKg: 690, serviceMinutes: 35, priority: 'economy', windowStartMin: 60, windowEndMin: 1600 },
        { id: 'EST-02', name: 'Siliguri Northeast Gateway Logistics Park', address: 'NH-27 Sevoke Rd, Siliguri, WB', state: 'West Bengal', mode: 'road', lat: 26.7271, lng: 88.3953, weightKg: 760, serviceMinutes: 40, priority: 'standard', windowStartMin: 60, windowEndMin: 1700 },
        { id: 'EST-03', name: 'Bhubaneswar Mancheswar Industrial Estate', address: 'NH-16 Bhubaneswar, Odisha', state: 'Odisha', mode: 'road', lat: 20.2961, lng: 85.8245, weightKg: 720, serviceMinutes: 35, priority: 'critical', windowStartMin: 0, windowEndMin: 950 },
        { id: 'EST-04', name: 'Ranchi Tupudana Heavy Engineering Hub', address: 'NH-20 Ranchi, Jharkhand', state: 'Jharkhand', mode: 'road', lat: 23.3441, lng: 85.3096, weightKg: 640, serviceMinutes: 35, priority: 'standard', windowStartMin: 30, windowEndMin: 1200 },
        { id: 'EST-05', name: 'Durgapur Industrial & Alloy Park', address: 'NH-19 GT Road, Durgapur, West Bengal', state: 'West Bengal', mode: 'road', lat: 23.5204, lng: 87.3119, weightKg: 680, serviceMinutes: 35, priority: 'critical', windowStartMin: 0, windowEndMin: 750 },

        { id: 'EST-06', name: 'Patna Bihta CONCOR Multi-Modal Dry Port', address: 'ECR Freight Terminal, Patna, Bihar', state: 'Bihar', mode: 'rail', lat: 25.5625, lng: 84.8725, weightKg: 1290, serviceMinutes: 45, priority: 'standard', windowStartMin: 60, windowEndMin: 1500 },
        { id: 'EST-07', name: 'Rourkela Integrated Steel Plant Rail Yard', address: 'Howrah-Nagpur Trunk Line, Odisha', state: 'Odisha', mode: 'rail', lat: 22.2604, lng: 84.8536, weightKg: 1380, serviceMinutes: 45, priority: 'standard', windowStartMin: 30, windowEndMin: 1150 },
        { id: 'EST-08', name: 'Dhanbad Gomoh EDFC Coal & Freight Junction', address: 'EDFC Grand Chord Corridor, Jharkhand', state: 'Jharkhand', mode: 'rail', lat: 23.7957, lng: 86.4304, weightKg: 1320, serviceMinutes: 45, priority: 'critical', windowStartMin: 0, windowEndMin: 900 },
        { id: 'EST-09', name: 'Jamshedpur Tatanagar Steel Rail ICD', address: 'SER Trunk Freight Yard, Jharkhand', state: 'Jharkhand', mode: 'rail', lat: 22.7745, lng: 86.1925, weightKg: 1450, serviceMinutes: 45, priority: 'critical', windowStartMin: 0, windowEndMin: 800 },
        { id: 'EST-10', name: 'Bokaro Steel City Railway Marshalling Yard', address: 'SER Industrial Siding, Jharkhand', state: 'Jharkhand', mode: 'rail', lat: 23.6693, lng: 86.1511, weightKg: 1260, serviceMinutes: 40, priority: 'standard', windowStartMin: 30, windowEndMin: 1250 },

        { id: 'EST-11', name: 'Visakhapatnam Vizag Gateway Container Terminal', address: 'Bay of Bengal Corridor, AP', state: 'Andhra Pradesh (Coast)', mode: 'sea', lat: 17.6868, lng: 83.2985, weightKg: 2150, serviceMinutes: 65, priority: 'economy', windowStartMin: 90, windowEndMin: 2400 },
        { id: 'EST-12', name: 'Dhamra Port Deepwater Maritime Terminal', address: 'Bhadrak Coast Berth, Odisha', state: 'Odisha (Coast)', mode: 'sea', lat: 20.7925, lng: 86.9655, weightKg: 2050, serviceMinutes: 60, priority: 'critical', windowStartMin: 0, windowEndMin: 950 },
        { id: 'EST-13', name: 'Gopalpur Deepsea Coastal Port', address: 'Ganjam Coast, Odisha', state: 'Odisha (Coast)', mode: 'sea', lat: 19.3025, lng: 84.9655, weightKg: 1900, serviceMinutes: 60, priority: 'standard', windowStartMin: 60, windowEndMin: 1700 },
        { id: 'EST-14', name: 'Paradip Port Container & Mineral Berth', address: 'Jagatsinghpur Coast, Odisha', state: 'Odisha (Coast)', mode: 'sea', lat: 20.2645, lng: 86.6725, weightKg: 2200, serviceMinutes: 65, priority: 'critical', windowStartMin: 0, windowEndMin: 1100 }
      ]
    }
  };

  const MODE_LABELS = {
    road: { icon: '🛣️', short: 'ROAD (NH)', badge: 'NH Road' },
    rail: { icon: '🚆', short: 'RAIL (DFC)', badge: 'DFC Rail' },
    sea: { icon: '🚢', short: 'SEA (PORT)', badge: 'Coastal Sea' }
  };

  const CUSTOMER_SUFFIXES = [
    'MMLP Logistics Park',
    'GIDC / MIDC Industrial Hub',
    'CONCOR Inland Container Depot',
    'Sagarmala Coastal Terminal',
    'Cold-Chain Agri Packhouse',
    'Pharma & Biotech SEZ',
    'Auto Ancillary Cluster',
    'FMCG Regional Mother Warehouse'
  ];

  function getScenario(cityId = 'pan_india') {
    const template = METRO_PRESETS[cityId] || METRO_PRESETS.pan_india;
    return JSON.parse(JSON.stringify(template));
  }

  function listPresets() {
    return Object.values(METRO_PRESETS).map((p) => ({
      id: p.id,
      name: p.name,
      region: p.region,
      orderCount: p.orders.length,
      vehicleCount: p.vehicles.length
    }));
  }

  /**
   * Generate N realistic India multi-modal orders (Road, Rail, Sea) anchored on real Indian hubs/ports
   */
  function generateOrdersForCity(cityId, count = 24, seedOffset = 0) {
    const preset = METRO_PRESETS[cityId] || METRO_PRESETS.pan_india;
    const anchors = preset.orders;
    const generated = [];

    for (let i = 0; i < count; i++) {
      const baseAnchor = anchors[i % anchors.length];
      const mode = baseAnchor.mode || 'road';

      // Keep coastal sea ports anchored near the coastline
      const angle = ((i * 137.5 + seedOffset * 53) % 360) * (Math.PI / 180);
      const jitterScale = mode === 'sea' ? 0.04 : 0.12;
      const radiusDeg = i < anchors.length ? jitterScale * 0.15 : jitterScale * (0.4 + (i % 4) * 0.2);

      const lat = Number((baseAnchor.lat + Math.sin(angle) * radiusDeg).toFixed(4));
      const lng = Number((baseAnchor.lng + Math.cos(angle) * radiusDeg).toFixed(4));

      const pRoll = (i + seedOffset) % 10;
      const priority = pRoll < 3 ? 'critical' : pRoll < 7 ? 'standard' : 'economy';

      const baseWeight = mode === 'sea' ? 1750 : mode === 'rail' ? 1200 : 620;
      const weightKg = baseWeight + ((i * 65 + seedOffset * 29) % 350);
      const serviceMinutes = mode === 'sea' ? 60 : mode === 'rail' ? 45 : 35;

      const windowStartMin = priority === 'critical' ? 0 : 60;
      const windowEndMin =
        priority === 'critical' ? 1800 : priority === 'standard' ? 3200 : 5200;

      const name =
        i < anchors.length
          ? baseAnchor.name
          : `${baseAnchor.name.split(' ')[0]} ${CUSTOMER_SUFFIXES[i % CUSTOMER_SUFFIXES.length]} #${i + 1}`;

      generated.push({
        id: `IND-${mode.toUpperCase().slice(0, 2)}-${String(101 + i)}`,
        name,
        address: baseAnchor.address,
        state: baseAnchor.state || 'India',
        mode,
        lat,
        lng,
        weightKg,
        serviceMinutes,
        priority,
        windowStartMin,
        windowEndMin
      });
    }

    return generated;
  }

  return {
    METRO_PRESETS,
    VEHICLE_COLORS,
    INDIA_OUTLINE_COORDS,
    INDIA_ISLANDS_COORDS,
    INDIA_STATE_BORDERS,
    INDIA_STATES_META,
    INDIA_RIVERS_COORDS,
    INDIA_PHYSIOGRAPHY_LABELS,
    MODE_LABELS,
    getScenario,
    listPresets,
    generateOrdersForCity
  };
});
