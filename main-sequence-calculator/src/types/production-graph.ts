import type { ProductionEdge } from "./edge";
import type { Node } from "./node";

export interface ProductionGraph {
    nodes: Node[];
    edges: ProductionEdge[];
}