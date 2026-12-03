const MAX_PER_GROUP = 150;
const EXACT_LIMIT = 40000;
const MONTE_CARLO_RUNS = 12000;
const BOOTSTRAP_RUNS = 2000;

export function parseObservationSeries(input, label = "Namuna") {
  if (typeof input !== "string") throw new TypeError(label + ": kuzatuvlar matn ko‘rinishida bo‘lishi kerak.");
  const tokens = input.trim().split(/[\s,;]+/).filter(Boolean);
  if (tokens.length < 2) throw new Error(label + ": kamida 2 ta son kiriting.");
  if (tokens.length > MAX_PER_GROUP) throw new Error(label + ": bir guruhda ko‘pi bilan " + MAX_PER_GROUP + " ta kuzatuv qabul qilinadi.");

  const values = tokens.map((token) => Number(token));
  const invalidIndex = values.findIndex((value) => !Number.isFinite(value));
  if (invalidIndex !== -1) {
    throw new Error(label + ": “" + tokens[invalidIndex] + "” son emas. O‘nli kasr uchun nuqta ishlating (masalan, 2.5).");
  }
  return values;
}

function mean(values) {
  return values.reduce((sum, value) => sum + value, 0) / values.length;
}

function median(values) {
  const ordered = [...values].sort((a, b) => a - b);
  const middle = Math.floor(ordered.length / 2);
  return ordered.length % 2 ? ordered[middle] : (ordered[middle - 1] + ordered[middle]) / 2;
}

function sampleStandardDeviation(values, average = mean(values)) {
  if (values.length < 2) return 0;
  const squared = values.reduce((sum, value) => sum + (value - average) ** 2, 0);
  return Math.sqrt(squared / (values.length - 1));
}

function summarize(values) {
  const average = mean(values);
  return {
    count: values.length,
    mean: average,
    median: median(values),
    standardDeviation: sampleStandardDeviation(values, average),
    min: Math.min(...values),
    max: Math.max(...values)
  };
}

function combinationCount(n, k, cap = EXACT_LIMIT) {
  const smaller = Math.min(k, n - k);
  let result = 1;
  for (let index = 1; index <= smaller; index += 1) {
    result = (result * (n - smaller + index)) / index;
    if (result > cap) return cap + 1;
  }
  return Math.round(result);
}

function createRandom(seed) {
  let state = seed >>> 0;
  if (state === 0) state = 0x9e3779b9;
  return () => {
    state ^= state << 13;
    state ^= state >>> 17;
    state ^= state << 5;
    return (state >>> 0) / 4294967296;
  };
}

function fingerprint(valuesA, valuesB) {
  const source = valuesA.join(",") + "|" + valuesB.join(",");
  let hash = 2166136261;
  for (let index = 0; index < source.length; index += 1) {
    hash ^= source.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

function exactPermutationTest(pooled, countA, observedDifference) {
  const countB = pooled.length - countA;
  const total = pooled.reduce((sum, value) => sum + value, 0);
  const selected = [];
  let extreme = 0;
  let permutations = 0;
  const observedMagnitude = Math.abs(observedDifference);
  const tolerance = 1e-10;

  function visit(start, sumA) {
    if (selected.length === countA) {
      const difference = (total - sumA) / countB - sumA / countA;
      if (Math.abs(difference) + tolerance >= observedMagnitude) extreme += 1;
      permutations += 1;
      return;
    }

    const needed = countA - selected.length;
    for (let index = start; index <= pooled.length - needed; index += 1) {
      selected.push(index);
      visit(index + 1, sumA + pooled[index]);
      selected.pop();
    }
  }

  visit(0, 0);
  return { pValue: extreme / permutations, method: "exact", permutations };
}

function monteCarloPermutationTest(pooled, countA, observedDifference, seed) {
  const countB = pooled.length - countA;
  const observedMagnitude = Math.abs(observedDifference);
  const random = createRandom(seed ^ 0xa5a5a5a5);
  const total = pooled.reduce((sum, value) => sum + value, 0);
  let extreme = 0;

  for (let run = 0; run < MONTE_CARLO_RUNS; run += 1) {
    const shuffled = [...pooled];
    for (let index = shuffled.length - 1; index > 0; index -= 1) {
      const swapIndex = Math.floor(random() * (index + 1));
      [shuffled[index], shuffled[swapIndex]] = [shuffled[swapIndex], shuffled[index]];
    }
    let sumA = 0;
    for (let index = 0; index < countA; index += 1) sumA += shuffled[index];
    const difference = (total - sumA) / countB - sumA / countA;
    if (Math.abs(difference) + 1e-10 >= observedMagnitude) extreme += 1;
  }

  return {
    pValue: (extreme + 1) / (MONTE_CARLO_RUNS + 1),
    method: "monte-carlo",
    permutations: MONTE_CARLO_RUNS
  };
}

function bootstrapConfidenceInterval(valuesA, valuesB, seed) {
  const random = createRandom(seed ^ 0x3c6ef372);
  const estimates = new Array(BOOTSTRAP_RUNS);

  for (let run = 0; run < BOOTSTRAP_RUNS; run += 1) {
    let sumA = 0;
    let sumB = 0;
    for (let index = 0; index < valuesA.length; index += 1) {
      sumA += valuesA[Math.floor(random() * valuesA.length)];
    }
    for (let index = 0; index < valuesB.length; index += 1) {
      sumB += valuesB[Math.floor(random() * valuesB.length)];
    }
    estimates[run] = sumB / valuesB.length - sumA / valuesA.length;
  }

  estimates.sort((a, b) => a - b);
  const percentile = (probability) => {
    const position = (estimates.length - 1) * probability;
    const lower = Math.floor(position);
    const upper = Math.ceil(position);
    if (lower === upper) return estimates[lower];
    const fraction = position - lower;
    return estimates[lower] * (1 - fraction) + estimates[upper] * fraction;
  };
  return { lower: percentile(0.025), upper: percentile(0.975), method: "percentile-bootstrap", resamples: BOOTSTRAP_RUNS };
}

export function analyseExperiment(valuesA, valuesB, direction = "lower") {
  if (!Array.isArray(valuesA) || !Array.isArray(valuesB)) {
    throw new TypeError("A va B kuzatuvlari sonlar ro‘yxati bo‘lishi kerak.");
  }
  if (valuesA.length < 2 || valuesB.length < 2) throw new Error("Har ikki guruhda kamida 2 ta kuzatuv bo‘lishi kerak.");
  if (valuesA.length > MAX_PER_GROUP || valuesB.length > MAX_PER_GROUP) {
    throw new Error("Har bir guruhda ko‘pi bilan " + MAX_PER_GROUP + " ta kuzatuv qabul qilinadi.");
  }
  if (![...valuesA, ...valuesB].every(Number.isFinite)) throw new Error("Kuzatuvlarda faqat chekli sonlar bo‘lishi kerak.");
  if (!["lower", "higher"].includes(direction)) throw new Error("Natija yo‘nalishi lower yoki higher bo‘lishi kerak.");

  const groupA = summarize(valuesA);
  const groupB = summarize(valuesB);
  const difference = groupB.mean - groupA.mean;
  const improvement = direction === "lower" ? -difference : difference;
  const improvementPercent = groupA.mean === 0 ? null : (improvement / Math.abs(groupA.mean)) * 100;
  const pooledVariance = (
    (groupA.count - 1) * groupA.standardDeviation ** 2 +
    (groupB.count - 1) * groupB.standardDeviation ** 2
  ) / (groupA.count + groupB.count - 2);
  const pooledStandardDeviation = Math.sqrt(pooledVariance);
  const cohensD = pooledStandardDeviation === 0 ? null : difference / pooledStandardDeviation;
  const seed = fingerprint(valuesA, valuesB);
  const pooled = [...valuesA, ...valuesB];
  const exactCount = combinationCount(pooled.length, valuesA.length);
  const randomization = exactCount <= EXACT_LIMIT
    ? exactPermutationTest(pooled, valuesA.length, difference)
    : monteCarloPermutationTest(pooled, valuesA.length, difference, seed);

  return {
    groupA,
    groupB,
    difference,
    improvement,
    improvementPercent,
    directionAligned: improvement > 0,
    cohensD,
    randomization: { ...randomization, tail: "two-sided" },
    confidenceInterval: bootstrapConfidenceInterval(valuesA, valuesB, seed),
    cautions: [
      ...(valuesA.length < 10 || valuesB.length < 10 ? ["Guruhlardan kamida bittasida 10 tadan kam kuzatuv bor; natija juda sezgir bo‘lishi mumkin."] : []),
      "Randomizatsiya testi guruhga ajratish haqiqatan tasodifiy bo‘lganda design-based dalil beradi.",
      "Bootstrap oralig‘i va p-qiymat o‘lchov sifati, mustaqil kuzatuv va oldindan belgilangan protokol o‘rnini bosmaydi.",
      "Bu hisoblash sabab-oqibatni avtomatik isbotlamaydi; tashqi omillar va takroriy testlar alohida tekshirilishi kerak."
    ]
  };
}

export const proofLabLimits = Object.freeze({
  maxObservationsPerGroup: MAX_PER_GROUP,
  exactPermutationLimit: EXACT_LIMIT,
  monteCarloRuns: MONTE_CARLO_RUNS,
  bootstrapRuns: BOOTSTRAP_RUNS
});
