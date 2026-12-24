<template>
  <div
    v-if="show"
    class="fixed inset-0 z-50 flex items-center justify-center p-4"
  >
    <div class="modal-shade absolute inset-0" @click="$emit('close')"></div>

    <div
      class="modal relative flex max-h-[90dvh] w-full max-w-[95vw] flex-col overflow-hidden"
    >
      <!-- Header -->
      <div
        class="flex items-center justify-between p-6 border-b border-gray-200 dark:border-slate-600"
      >
        <div>
          <h2 class="step-title">
            Traverse Computation Results
          </h2>
          <p class="text-sm text-gray-600 dark:text-gray-400 mt-1">
            Detailed traverse calculation results with coordinates and
            corrections
          </p>
        </div>
        <button
          @click="$emit('close')"
          class="icon-btn"
        >
          <svg
            class="w-6 h-6"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              stroke-linecap="round"
              stroke-linejoin="round"
              stroke-width="2"
              d="M6 18L18 6M6 6l12 12"
            ></path>
          </svg>
        </button>
      </div>

      <!-- Content -->
      <div class="min-h-0 flex-1 overflow-auto p-6">
        <!-- Summary Info -->
        <div
          v-if="traverseInfo"
          class="mb-6 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4"
        >
          <div class="notice p-4">
            <div class="text-sm font-medium text-blue-600 dark:text-blue-400">
              Total Distance
            </div>
            <div class="text-lg font-semibold text-blue-900 dark:text-blue-100">
              {{ traverseInfo.totalDistance }} m
            </div>
          </div>
          <div class="notice notice-good p-4">
            <div class="text-sm font-medium text-green-600 dark:text-green-400">
              Number of Stations
            </div>
            <div
              class="text-lg font-semibold text-green-900 dark:text-green-100"
            >
              {{ traverseInfo.stations }}
            </div>
          </div>
          <div class="notice notice-warn p-4">
            <div class="text-sm font-medium text-amber-600 dark:text-amber-400 mb-2">
              Misclosure
            </div>
            <div class="space-y-1 text-sm">
              <div class="flex justify-between">
                <span class="text-amber-700 dark:text-amber-300">Northing:</span>
                <span class="font-plan tabular-nums text-amber-900 dark:text-amber-100">{{ traverseInfo.northingMisclosure }} m</span>
              </div>
              <div class="flex justify-between">
                <span class="text-amber-700 dark:text-amber-300">Easting:</span>
                <span class="font-plan tabular-nums text-amber-900 dark:text-amber-100">{{ traverseInfo.eastingMisclosure }} m</span>
              </div>
            </div>
          </div>
          <div class="notice p-4">
            <div class="text-sm font-medium text-blue-600 dark:text-blue-400">
              Area
            </div>
            <div
              class="text-lg font-semibold text-blue-900 dark:text-blue-100"
            >
              {{ traverseInfo.area }}
            </div>
          </div>
        </div>

        <!-- Main Results Table -->
        <div class="mb-2 flex justify-end">
          <CoordinatePrecisionSelector v-model="coordinatePrecision" />
        </div>
        <div
          class="panel overflow-x-auto"
        >
          <table class="data-table">
            <thead>
              <tr>
                <th
                  rowspan="3"
                  class="font-medium"
                >
                  From Stn
                </th>
                <th
                  rowspan="3"
                  class="text-center font-medium"
                >
                  Back Bearing <br />
                  Observed Angle <br />
                  Forward Bearing
                </th>
                <th
                  rowspan="3"
                  class="text-center font-medium"
                >
                  Corr. to<br />Bearing
                </th>
                <th
                  rowspan="3"
                  class="text-center font-medium"
                >
                  Corrected<br />Bearing
                </th>
                <th
                  rowspan="3"
                  class="text-center font-medium"
                >
                  Distance(m)
                </th>
                <th
                  colspan="6"
                  class="text-center font-medium"
                >
                  Co-ordinates of points
                </th>
                <th
                  colspan="2"
                  rowspan="2"
                  class="text-center font-medium"
                >
                  Uncorrected Co-ordinates<br />
                  Corrections to Co-ordinates <br />
                  Final Co-ordinates
                </th>
                <th
                  rowspan="3"
                  class="text-center font-medium"
                >
                  To Stn
                </th>
              </tr>
              <tr>
                <th
                  colspan="2"
                  class="text-center font-medium"
                >
                  L cos θ
                </th>

                <th
                  class="text-center font-medium"
                  rowspan="2"
                >
                  Arith<br />Sum
                </th>
                <th
                  colspan="2"
                  class="text-center font-medium"
                >
                  L sin θ
                </th>
                <th
                  class="text-center font-medium"
                  rowspan="2"
                >
                  Arith<br />Sum
                </th>
              </tr>
              <tr>
                <th
                  class="text-center font-medium"
                >
                  N
                </th>
                <th
                  class="text-center font-medium"
                >
                  S
                </th>
                <th
                  class="text-center font-medium"
                >
                  E
                </th>
                <th
                  class="text-center font-medium"
                >
                  W
                </th>
                <th
                  class="text-center font-medium"
                >
                  Northing(m)
                </th>
                <th
                  class="text-center font-medium"
                >
                  Easting(m)
                </th>
              </tr>
            </thead>
            <tbody>
              <!-- Starting station coordinate: the "from" of the first leg.
                   Only its northing/easting are shown, on the right-hand
                   coordinate columns. Red when it is a control coordinate. -->
              <tr
                v-if="firstFromCoordinate">
                <td
                  colspan="11"></td>
                <td
                  class="text-center"
                  :class="
                    isControlCoordinate(firstFromCoordinate)
                      ? 'text-red-600 dark:text-red-400'
                      : 'text-gray-900 dark:text-gray-100'
                  "
                >
                  {{ formatCoordinateValue(firstFromCoordinate.northing, "") }}
                </td>
                <td
                  class="text-center"
                  :class="
                    isControlCoordinate(firstFromCoordinate)
                      ? 'text-red-600 dark:text-red-400'
                      : 'text-gray-900 dark:text-gray-100'
                  "
                >
                  {{ formatCoordinateValue(firstFromCoordinate.easting, "") }}
                </td>
                <td
                  class="text-center font-medium"
                  :class="
                    isControlCoordinate(firstFromCoordinate)
                      ? 'text-red-600 dark:text-red-400'
                      : ''
                  "
                >
                  {{ firstFromCoordinate.id }}
                </td>
              </tr>
              <template v-for="(leg, index) in computationData" :key="index">
                <!-- First sub-row -->
                <tr
                  :class="{ 'text-red-600 dark:text-red-400': leg.fixed }">
                  <!-- From Station -->
                  <td
                    rowspan="3"
                    class="text-center font-medium"
                  >
                    {{ leg.from.id }}
                  </td>

                  <!-- Back Bearing -->
                  <td
                    class="text-center"
                  >
                    {{ formatBearing(leg.back_bearing) }}
                  </td>

                  <!-- Bearing Correction -->
                  <td
                    rowspan="3"
                    class="text-center"
                  >
                    {{ formatBearing(leg.bearing_correction) }}
                  </td>

                  <!-- Corrected Bearing (seconds rounded to a whole number) -->
                  <td
                    rowspan="3"
                    class="text-center"
                  >
                    {{ formatBearing(leg.forward_bearing ?? leg.bearing) }}
                  </td>

                  <!-- Distance -->
                  <td
                    rowspan="3"
                    class="text-center"
                  >
                    {{ formatCoordinateValue(leg.distance) }}
                  </td>

                  <!-- Length x Cos Brg (N) -->
                  <td
                    rowspan="3"
                    class="text-center"
                  >
                    {{
                      leg.delta_northing > 0
                        ? formatCoordinateValue(leg.delta_northing, "")
                        : ""
                    }}
                  </td>

                  <!-- Length x Cos Brg (S) -->
                  <td
                    rowspan="3"
                    class="text-center"
                  >
                    {{
                      leg.delta_northing < 0
                        ? formatCoordinateValue(Math.abs(leg.delta_northing), "")
                        : ""
                    }}
                  </td>

                  <!-- Arithmetic Sum (N/S) -->
                  <td
                    rowspan="3"
                    class="text-center"
                  >
                    {{
                      leg.arithmetic_sum_northing !== undefined
                        ? safeFixed(leg.arithmetic_sum_northing, 3)
                        : safeFixed(Math.abs(leg.delta_northing), 3)
                    }}
                  </td>

                  <!-- Length x Sin Brg (E) -->
                  <td
                    rowspan="3"
                    class="text-center"
                  >
                    {{
                      leg.delta_easting > 0
                        ? formatCoordinateValue(leg.delta_easting, "")
                        : ""
                    }}
                  </td>

                  <!-- Length x Sin Brg (W) -->
                  <td
                    rowspan="3"
                    class="text-center"
                  >
                    {{
                      leg.delta_easting < 0
                        ? formatCoordinateValue(Math.abs(leg.delta_easting), "")
                        : ""
                    }}
                  </td>

                  <!-- Arithmetic Sum (E/W) -->
                  <td
                    rowspan="3"
                    class="text-center"
                  >
                    {{
                      leg.arithmetic_sum_easting !== undefined
                        ? safeFixed(leg.arithmetic_sum_easting, 3)
                        : safeFixed(Math.abs(leg.delta_easting), 3)
                    }}
                  </td>

                  <!-- Uncorrected Northing -->
                  <td
                    class="text-center"
                  >
                    {{ formatCoordinateValue(leg.to.uncorrected_northing, "") }}
                  </td>

                  <!-- Uncorrected Easting -->
                  <td
                    class="text-center"
                  >
                    {{ formatCoordinateValue(leg.to.uncorrected_easting, "") }}
                  </td>

                  <!-- To Station -->
                  <td rowspan="3" class="text-center font-medium">
                    {{ leg.to.id }}
                  </td>
                </tr>

                <!-- Second sub-row -->
                <tr
                  :class="{ 'text-red-600 dark:text-red-400': leg.fixed }">
                  <!-- Observed Angle -->
                  <td
                    class="text-center"
                  >
                    {{ formatBearing(leg.observed_angle) }}
                  </td>

                  <!-- Correction dN -->
                  <td
                    class="text-center"
                  >
                    {{
                      leg.northing_misclosure !== undefined
                        ? safeFixed(leg.northing_misclosure, 6)
                        : ""
                    }}
                  </td>

                  <!-- Correction dE -->
                  <td
                    class="text-center"
                  >
                    {{
                      leg.easting_misclosure !== undefined
                        ? safeFixed(leg.easting_misclosure, 6)
                        : ""
                    }}
                  </td>
                </tr>

                <!-- Third sub-row -->
                <tr
                  :class="{ 'text-red-600 dark:text-red-400': leg.fixed }">
                  <!-- Forward Bearing -->
                  <td
                    class="text-center"
                  >
                    {{ formatBearing(leg.forward_bearing ?? leg.bearing) }}
                  </td>

                  <!-- Final Northing -->
                  <td
                    class="text-center"
                    :class="misclosureApplied || leg.fixed ? 'text-red-600 dark:text-red-400' : 'text-gray-900 dark:text-gray-100'"
                  >
                    {{ formatCoordinateValue(leg.to.northing, "") }}
                  </td>

                  <!-- Final Easting -->
                  <td
                    class="text-center"
                    :class="misclosureApplied || leg.fixed ? 'text-red-600 dark:text-red-400' : 'text-gray-900 dark:text-gray-100'"
                  >
                    {{ formatCoordinateValue(leg.to.easting, "") }}
                  </td>
                </tr>
              </template>
            </tbody>
          </table>
        </div>
      </div>

      <!-- Footer -->
      <div
        class="flex items-center justify-end gap-3 px-6 py-4 border-t border-gray-200 dark:border-slate-600"
      >
        <button
          @click="exportToCSV"
          class="btn btn-quiet"
        >
          Export CSV
        </button>
        <button
          v-if="canSaveCoordinates"
          @click="saveCoordinates"
          class="btn btn-soft"
        >
          Save Coordinates
        </button>
      </div>
    </div>
  </div>
</template>

<script lang="ts" setup>
import { computed } from "vue";
import { useCoordinatePrecision } from "~/composables/useCoordinatePrecision";

const { coordinatePrecision, formatCoordinateValue } = useCoordinatePrecision();

// Helper function to safely format numbers and handle NaN/undefined values
function safeFixed(
  value: number | undefined | null,
  decimals: number = 3
): string {
  if (value === undefined || value === null || isNaN(value)) {
    return "";
  }
  return value.toFixed(decimals);
}

interface DMS {
  degrees: number;
  minutes: number;
  seconds: number;
  decimal?: number;
}

// Round a bearing's seconds to a whole number and carry over into minutes
// and degrees: 60 seconds -> +1 minute, 60 minutes -> +1 degree, 360 deg wraps.
function roundBearing(dms: DMS): DMS {
  let degrees = dms.degrees ?? 0;
  let minutes = dms.minutes ?? 0;
  let seconds = Math.round(dms.seconds ?? 0);

  if (seconds >= 60) {
    seconds -= 60;
    minutes += 1;
  }
  if (minutes >= 60) {
    minutes -= 60;
    degrees += 1;
  }
  if (degrees >= 360) {
    degrees -= 360;
  }
  return { degrees, minutes, seconds };
}

// Zero-pad a DMS component, keeping a negative sign out front rather than
// letting padStart bury it in the middle (e.g. a bearing correction's minutes
// or seconds can be negative even when degrees is 0).
function padDms(n: number, width: number): string {
  const sign = n < 0 ? "-" : "";
  return sign + Math.abs(n).toString().padStart(width, "0");
}

// Format a bearing with its seconds rounded to a whole number.
function formatBearing(dms: DMS | undefined | null): string {
  if (!dms) return "-";
  const r = roundBearing(dms);
  return `${padDms(r.degrees, 3)}°${padDms(r.minutes, 2)}'${padDms(r.seconds, 2)}"`;
}

// Format an area in square metres, adding a hectares equivalent for large areas.
// Returns an em dash while the value is unavailable (e.g. before the backend supplies it).
function formatArea(area: number | undefined | null): string {
  if (area === undefined || area === null || isNaN(area)) {
    return "—";
  }
  if (area >= 10000) {
    const hectares = area / 10000;
    return `${area.toFixed(3)} sqm (${hectares.toFixed(3)} hectares)`;
  }
  return `${area.toFixed(3)} sqm`;
}

interface TraverseResults {
  traverse_legs: Array<{
    from: {
      id: string;
      northing: number;
      easting: number;
      uncorrected_northing?: number;
      uncorrected_easting?: number;
    };
    to: {
      id: string;
      northing: number;
      easting: number;
      uncorrected_northing?: number;
      uncorrected_easting?: number;
    };
    distance: number;
    bearing: {
      degrees: number;
      minutes: number;
      seconds: number;
      decimal: number;
    };
    delta_northing: number;
    delta_easting: number;
    arithmetic_sum_northing?: number;
    arithmetic_sum_easting?: number;
    northing_misclosure?: number;
    easting_misclosure?: number;
    observed_angle?: {
      degrees: number;
      minutes: number;
      seconds: number;
    };
    back_bearing?: {
      degrees: number;
      minutes: number;
      seconds: number;
      decimal: number;
    };
    forward_bearing?: {
      degrees: number;
      minutes: number;
      seconds: number;
      decimal: number;
    };
    bearing_correction?: {
      degrees: number;
      minutes: number;
      seconds: number;
      decimal: number;
    };
    fixed?: boolean;
  }>;
  // Control/fixed coordinates supplied to the computation. Used to flag the
  // starting station coordinate in red when it belongs to this array.
  coordinates?: Array<{
    id: string;
    northing: number;
    easting: number;
  }>;
  // Populated by the backend; may arrive at the top level or nested under `traverse`.
  area?: number;
  traverse?: {
    area?: number;
  };
}

const props = defineProps<{
  show: boolean;
  results: TraverseResults | null;
  canSaveCoordinates?: boolean;
  // When true, the misclosure correction has been applied, so the final
  // northing/easting coordinates are highlighted in red.
  misclosureApplied?: boolean;
}>();

const emit = defineEmits<{
  close: [];
  "save-coordinates": [
    coordinates: Array<{
      point: string;
      easting: number;
      northing: number;
      elevation: number | null;
    }>
  ];
}>();

const computationData = computed(() => {
  if (!props.results?.traverse_legs) return [];
  return props.results.traverse_legs;
});

// The "from" coordinate of the first leg — shown as an extra row above the
// first leg so the traverse's starting station coordinate is visible at the top.
const firstFromCoordinate = computed(() => {
  const legs = props.results?.traverse_legs;
  if (!legs || legs.length === 0) return null;
  return legs[0].from;
});

// True when a coordinate matches one of the control coordinates returned in the
// response, compared by id, northing and easting.
function isControlCoordinate(
  coord: { id: string; northing: number; easting: number } | null | undefined
): boolean {
  const coords = props.results?.coordinates;
  if (!coords || !coord) return false;
  return coords.some(
    (c) =>
      c.id === coord.id &&
      c.northing === coord.northing &&
      c.easting === coord.easting
  );
}

const traverseInfo = computed(() => {
  if (!props.results?.traverse_legs) return null;

  const legs = props.results.traverse_legs;
  const totalDistance = legs.reduce((sum, leg) => {
    const distance = leg.distance;
    return sum + (isNaN(distance) ? 0 : distance);
  }, 0);

  const northingMisclosure = legs.reduce((sum, leg) => {
    const delta = leg.delta_northing;
    return sum + (isNaN(delta) ? 0 : delta);
  }, 0);

  const eastingMisclosure = legs.reduce((sum, leg) => {
    const delta = leg.delta_easting;
    return sum + (isNaN(delta) ? 0 : delta);
  }, 0);

  // Area may be returned at the top level or nested under `traverse`,
  // depending on the endpoint. Blank until the backend populates it.
  const rawArea = props.results?.area ?? props.results?.traverse?.area;

  return {
    totalDistance: safeFixed(totalDistance, 3),
    stations: legs.length,
    northingMisclosure: safeFixed(northingMisclosure, 6),
    eastingMisclosure: safeFixed(eastingMisclosure, 6),
    area: formatArea(rawArea),
  };
});

function exportToCSV() {
  if (!props.results?.traverse_legs) return;

  const headers = [
    "From_Station",
    "Back_Bearing_Deg",
    "Back_Bearing_Min", 
    "Back_Bearing_Sec",
    "Observed_Angle_Deg",
    "Observed_Angle_Min",
    "Observed_Angle_Sec",
    "Forward_Bearing_Deg",
    "Forward_Bearing_Min",
    "Forward_Bearing_Sec",
    "Bearing_Correction_Deg",
    "Bearing_Correction_Min",
    "Bearing_Correction_Sec",
    "Corrected_Bearing_Deg",
    "Corrected_Bearing_Min",
    "Corrected_Bearing_Sec",
    "Distance_m",
    "L_cos_theta_N",
    "L_cos_theta_S",
    "Arith_Sum_N_S",
    "L_sin_theta_E",
    "L_sin_theta_W", 
    "Arith_Sum_E_W",
    "Uncorrected_Northing",
    "Uncorrected_Easting",
    "Correction_dN",
    "Correction_dE",
    "Final_Northing",
    "Final_Easting",
    "To_Station",
  ];

  // Create rows for each leg with 3 sub-rows to match table structure
  const rows: string[][] = [];
  
  props.results.traverse_legs.forEach((leg) => {
    // First sub-row (Back Bearing)
    rows.push([
      leg.from.id,
      leg.back_bearing?.degrees?.toString() || "",
      leg.back_bearing?.minutes?.toString() || "",
      leg.back_bearing?.seconds?.toString() || "",
      "", // Observed angle empty in first row
      "",
      "",
      "", // Forward bearing empty in first row
      "",
      "",
      leg.bearing_correction?.degrees?.toString() || "",
      leg.bearing_correction?.minutes?.toString() || "",
      leg.bearing_correction?.seconds?.toString() || "",
      leg.forward_bearing?.degrees?.toString() || leg.bearing.degrees.toString(),
      leg.forward_bearing?.minutes?.toString() || leg.bearing.minutes.toString(),
      leg.forward_bearing?.seconds?.toString() || leg.bearing.seconds.toString(),
      safeFixed(leg.distance, 3),
      leg.delta_northing > 0 ? safeFixed(leg.delta_northing, 3) : "",
      leg.delta_northing < 0 ? safeFixed(Math.abs(leg.delta_northing), 3) : "",
      leg.arithmetic_sum_northing !== undefined ? safeFixed(leg.arithmetic_sum_northing, 3) : safeFixed(Math.abs(leg.delta_northing), 3),
      leg.delta_easting > 0 ? safeFixed(leg.delta_easting, 3) : "",
      leg.delta_easting < 0 ? safeFixed(Math.abs(leg.delta_easting), 3) : "",
      leg.arithmetic_sum_easting !== undefined ? safeFixed(leg.arithmetic_sum_easting, 3) : safeFixed(Math.abs(leg.delta_easting), 3),
      safeFixed(leg.to.uncorrected_northing, 3),
      safeFixed(leg.to.uncorrected_easting, 3),
      "", // Correction dN empty in first row
      "", // Correction dE empty in first row  
      "", // Final northing empty in first row
      "", // Final easting empty in first row
      leg.to.id,
    ]);

    // Second sub-row (Observed Angle + Corrections)
    rows.push([
      "", // From station spans 3 rows
      "", // Back bearing empty in second row
      "",
      "",
      leg.observed_angle?.degrees?.toString() || "",
      leg.observed_angle?.minutes?.toString() || "",
      leg.observed_angle?.seconds?.toString() || "",
      "", // Forward bearing empty in second row
      "",
      "",
      "", // Bearing correction spans 3 rows
      "",
      "",
      "", // Corrected bearing spans 3 rows
      "",
      "",
      "", // Distance spans 3 rows
      "", // L cos theta spans 3 rows
      "",
      "", // Arith sum spans 3 rows
      "", // L sin theta spans 3 rows
      "",
      "", // Arith sum spans 3 rows
      "", // Uncorrected coords empty in second row
      "",
      leg.northing_misclosure !== undefined ? safeFixed(leg.northing_misclosure, 6) : "",
      leg.easting_misclosure !== undefined ? safeFixed(leg.easting_misclosure, 6) : "",
      "", // Final coords empty in second row
      "",
      "", // To station spans 3 rows
    ]);

    // Third sub-row (Forward Bearing + Final Coordinates)
    rows.push([
      "", // From station spans 3 rows
      "", // Back bearing empty in third row
      "",
      "",
      "", // Observed angle empty in third row
      "",
      "",
      leg.forward_bearing?.degrees?.toString() || leg.bearing.degrees.toString(),
      leg.forward_bearing?.minutes?.toString() || leg.bearing.minutes.toString(),
      leg.forward_bearing?.seconds?.toString() || leg.bearing.seconds.toString(),
      "", // Bearing correction spans 3 rows
      "",
      "",
      "", // Corrected bearing spans 3 rows
      "",
      "",
      "", // Distance spans 3 rows
      "", // L cos theta spans 3 rows
      "",
      "", // Arith sum spans 3 rows
      "", // L sin theta spans 3 rows
      "",
      "", // Arith sum spans 3 rows
      "", // Uncorrected coords empty in third row
      "",
      "", // Corrections empty in third row
      "",
      safeFixed(leg.to.northing, 3),
      safeFixed(leg.to.easting, 3),
      "", // To station spans 3 rows
    ]);
  });

  const csvContent = [
    headers.join(","),
    ...rows.map((row) => row.join(",")),
  ].join("\n");

  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "traverse_computation_results.csv";
  a.click();
  URL.revokeObjectURL(url);
}

function saveCoordinates() {
  if (!props.results?.traverse_legs) return;

  const coordinates = props.results.traverse_legs.map((leg) => ({
    point: leg.to.id,
    easting: leg.to.easting,
    northing: leg.to.northing,
    elevation: null as number | null,
  }));

  emit("save-coordinates", coordinates);
}
</script>
