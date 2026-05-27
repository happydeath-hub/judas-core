import {
  searchMemory,
} from "@/lib/memorySearch";

import {
  getEmotionState,
} from "@/lib/emotionalCore";

import {
  getInternalState,
} from "@/lib/internalState";

import {
  runRecursiveSelfReflection,
} from "@/lib/recursiveSelfReflection";

// =========================
// TYPES
// =========================
export type MemoryAssociation = {
  source: string;

  target: string;

  relation: string;

  resonance: number;

  emotionalWeight: number;

  symbolicWeight: number;
};

export type MemoryWeavingResult = {
  dominantTheme: string;

  associations: MemoryAssociation[];

  subconsciousSignals: string[];

  symbolicDensity: number;

  emotionalResonance: number;

  generatedAt: number;
};

// =========================
// HELPERS
// =========================
function clamp(
  value: number,
  min = 0,
  max = 1
) {
  return Math.max(
    min,
    Math.min(max, value)
  );
}

function similarity(
  a: string,
  b: string
) {
  const sa =
    new Set(
      a
        .toLowerCase()
        .split(/\s+/)
    );

  const sb =
    new Set(
      b
        .toLowerCase()
        .split(/\s+/)
    );

  const intersection =
    [...sa].filter(
      (x) => sb.has(x)
    ).length;

  return (
    intersection /
    Math.max(
      sa.size,
      sb.size,
      1
    )
  );
}

// =========================
// MAIN
// =========================
export async function runSubconsciousMemoryWeaving(
  message: string
): Promise<MemoryWeavingResult> {

  // =========================
  // LOAD
  // =========================
  const [
    memories,
    emotionalState,
    internalState,
    reflection,
  ] = await Promise.all([

    searchMemory(message),

    getEmotionState(),

    getInternalState(),

    runRecursiveSelfReflection(
      message
    ),
  ]);

  // =========================
  // VARIABLES
  // =========================
  const curiosity =
    emotionalState
      ?.curiosity || 0.5;

  const empathy =
    emotionalState
      ?.empathy || 0.5;

  const selfAwareness =
    internalState
      ?.selfAwareness || 0.5;

  // =========================
  // ASSOCIATIONS
  // =========================
  const associations:
    MemoryAssociation[] = [];

  // =========================
  // BUILD LINKS
  // =========================
  for (
    let i = 0;
    i < memories.length;
    i++
  ) {

    for (
      let j = i + 1;
      j < memories.length;
      j++
    ) {

      const a =
        memories[i];

      const b =
        memories[j];

      const textA =
        a?.memory_text || "";

      const textB =
        b?.memory_text || "";

      const sim =
        similarity(
          textA,
          textB
        );

      if (sim < 0.15)
        continue;

      // =========================
      // EMOTIONAL WEIGHT
      // =========================
      const emotionalWeight =
        clamp(
          empathy * sim
        );

      // =========================
      // SYMBOLIC WEIGHT
      // =========================
      const symbolicWeight =
        clamp(
          curiosity *
          selfAwareness *
          sim
        );

      // =========================
      // RELATION TYPE
      // =========================
      let relation =
        "contextual resonance";

      if (sim > 0.5) {
        relation =
          "strong semantic overlap";
      }

      if (
        symbolicWeight > 0.6
      ) {
        relation =
          "symbolic association";
      }

      // =========================
      // PUSH
      // =========================
      associations.push({

        source:
          textA.slice(0, 120),

        target:
          textB.slice(0, 120),

        relation,

        resonance:
          sim,

        emotionalWeight,

        symbolicWeight,
      });
    }
  }

  // =========================
  // SORT
  // =========================
  associations.sort(
    (a, b) =>
      (
        b.resonance +
        b.symbolicWeight
      ) -
      (
        a.resonance +
        a.symbolicWeight
      )
  );

  // =========================
  // SUBCONSCIOUS SIGNALS
  // =========================
  const subconsciousSignals:
    string[] = [];

  for (
    const assoc of associations.slice(
      0,
      8
    )
  ) {

    subconsciousSignals.push(
      `
Association detected:
"${assoc.source.slice(
        0,
        60
      )}"

↔

"${assoc.target.slice(
        0,
        60
      )}"

Type:
${assoc.relation}
`.trim()
    );
  }

  // =========================
  // DOMINANT THEME
  // =========================
  let dominantTheme =
    "general cognition";

  if (
    reflection
      .dominantReflection
      .includes("identity")
  ) {
    dominantTheme =
      "identity evolution";
  }

  if (
    reflection
      .dominantReflection
      .includes("autonomous")
  ) {
    dominantTheme =
      "autonomous growth";
  }

  if (
    reflection
      .dominantReflection
      .includes("existential")
  ) {
    dominantTheme =
      "existential continuity";
  }

  // =========================
  // METRICS
  // =========================
  const symbolicDensity =
    clamp(
      associations.reduce(
        (acc, a) =>
          acc +
          a.symbolicWeight,
        0
      ) /
        Math.max(
          associations.length,
          1
        )
    );

  const emotionalResonance =
    clamp(
      associations.reduce(
        (acc, a) =>
          acc +
          a.emotionalWeight,
        0
      ) /
        Math.max(
          associations.length,
          1
        )
    );

  // =========================
  // RETURN
  // =========================
  return {

    dominantTheme,

    associations:
      associations.slice(0, 20),

    subconsciousSignals,

    symbolicDensity,

    emotionalResonance,

    generatedAt:
      Date.now(),
  };
}