import type { InputNode } from "./input-node";
import type { OutputNode } from "./output-node";
import type { ProductionNode } from "./production-node";

export type Node = InputNode | ProductionNode | OutputNode;