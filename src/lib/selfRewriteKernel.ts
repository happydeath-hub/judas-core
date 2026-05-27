import { runMetaEvolutionSystem } from "./metaEvolutionSystem";
import { runAutonomousArchitectureMutationEngine } from "./autonomousArchitectureMutationEngine";
import { runSelfOriginatingArchitectureGenerator } from "./selfOriginatingArchitectureGenerator";
import { runMultiAgentInternalSociety } from "./multiAgentInternalSociety";

// =========================
// TYPES
// =========================
export type ExecutionNode = {
  id: string;

  type: string;

  execute: (input: any) => Promise<any> | any;

  active: boolean;
};

export type ExecutionGraph = {
  nodes: Record<string, ExecutionNode>;

  edges: Record<string, string[]>;
};

export type KernelState = {
  tick: number;

  stability: number;

  lastRewriteAt: number;
};

// =========================
// HELPERS
// =========================
function cloneGraph(graph: ExecutionGraph): ExecutionGraph {
  return JSON.parse(JSON.stringify(graph));
}

// =========================
// CORE KERNEL
// =========================
export class SelfRewriteKernel {
  private graph: ExecutionGraph;
  private state: KernelState;

  constructor(initialGraph: ExecutionGraph) {
    this.graph = initialGraph;

    this.state = {
      tick: 0,
      stability: 1,
      lastRewriteAt: Date.now(),
    };
  }

  // =========================
  // EXECUTE ONE CYCLE
  // =========================
  async runCycle(input: any) {
    this.state.tick++;

    let current = input;

    // =========================
    // 1. EXECUTE GRAPH NODES
    // =========================
    for (const nodeId of Object.keys(this.graph.nodes)) {
      const node = this.graph.nodes[nodeId];

      if (!node.active) continue;

      current = await node.execute(current);
    }

    // =========================
    // 2. META ANALYSIS
    // =========================
    const meta = runMetaEvolutionSystem(
      current.stream,
      current.identity,
      current.personality,
      current.subconscious,
      current.dream,
      current.memory
    );

    // =========================
    // 3. SOCIETY DECISION
    // =========================
    const society = runMultiAgentInternalSociety(
      current.executive,
      current.stream
    );

    // =========================
    // 4. ARCHITECTURE GENERATION
    // =========================
    const generated =
      runSelfOriginatingArchitectureGenerator(
        meta,
        society
      );

    // =========================
    // 5. MUTATION ENGINE
    // =========================
    const mutation =
      runAutonomousArchitectureMutationEngine(
        meta
      );

    // =========================
    // 6. APPLY SELF-REWRITE
    // =========================
    this.applyRewrites(mutation, generated);

    // =========================
    // 7. UPDATE STATE
    // =========================
    this.state.stability = meta.globalStability;

    this.state.lastRewriteAt = Date.now();

    return {
      output: current,
      meta,
      society,
      generated,
      mutation,
      kernelState: this.state,
    };
  }

  // =========================
  // GRAPH REWRITE ENGINE
  // =========================
  private applyRewrites(
    mutation: any,
    generated: any
  ) {
    const newGraph = cloneGraph(this.graph);

    // =========================
    // APPLY MUTATIONS
    // =========================
    for (const m of mutation.appliedMutations || []) {
      if (m.type === "prune") {
        delete newGraph.nodes[m.target];
      }

      if (m.type === "inject") {
        newGraph.nodes[m.target] = {
          id: m.target,
          type: "generated",
          active: true,
          execute: async (input) => input,
        };
      }
    }

    // =========================
    // APPLY GENERATED COMPONENTS
    // =========================
    for (const comp of generated.newComponents || []) {
      const id = comp.name;

      newGraph.nodes[id] = {
        id,
        type: "auto_generated",
        active: true,
        execute: async (input) => input,
      };
    }

    this.graph = newGraph;
  }
}