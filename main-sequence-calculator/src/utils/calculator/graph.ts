import type { ProductionEdge } from "../../types/edge";
import type { InputNode } from "../../types/input-node";
import type { Node } from "../../types/node";
import type { OutputNode } from "../../types/output-node";
import type { ProductionNode } from "../../types/production-node";

export function createInputNode(
    itemName: string,
    quantity: number
): InputNode {
    return {
        id: crypto.randomUUID(),
        type: "input",
        itemName: itemName,
        quantity: quantity
    }
}

export function createProductionNode(
    itemName: string,
    quantity: number,
    crafter: string,
    crafterAmount: number
): ProductionNode {
    return {
        id: crypto.randomUUID(),
        type: "production",
        itemName: itemName,
        quantity: quantity,
        crafter: crafter,
        crafterAmount: crafterAmount
    }
}

export function createOutputNode(
    itemName: string,
    quantity: number
): OutputNode {
    return {
        id: crypto.randomUUID(),
        type: "output",
        itemName: itemName,
        quantity: quantity
    }
}

export function createEdge(
    from: string,
    to: string,
    itemName: string,
    quantity: number,
    crafterAmount: number
): ProductionEdge {
    return {
        from: from,
        to: to,
        itemName: itemName,
        quantity: quantity,
        crafterAmount: crafterAmount
    }
}

/**
 * Merges two nodes into one by adding their informations
 * Redirects the ids of the edges corresponding to the merged nodes
 * @param mainNode the node merged into
 * @param oldNode the node that gets deleted
 * @param mainEdges the edges the main node belongs to
 * @param oldEdges  the edges the old node belongs to
 * @returns the new merged node and merged edges
 */
export function mergeNodes(
    mainNode: Node,
    oldNode: Node,
    mainEdges: ProductionEdge[],
    oldEdges: ProductionEdge[]
): { newNode: Node, newEdges: ProductionEdge[] } {
    const newNode: Node = { ...mainNode, quantity: mainNode.quantity + oldNode.quantity };

    if (newNode.type === "production" && oldNode.type === "production") {
        newNode.crafterAmount += oldNode.crafterAmount;
    }

    const newEdges: ProductionEdge[] = [
        ...mainEdges,
        ...oldEdges
            .filter(edge => edge.from === oldNode.id || edge.to === oldNode.id)
            .map(edge => ({
                ...edge,
                from: edge.from === oldNode.id ? mainNode.id : edge.from,
                to: edge.to === oldNode.id ? mainNode.id : edge.to
            }))
    ];

    return { newNode, newEdges };
}

/**
 * Merge the edges with the same input node, output node and item held.
 * @param edges list of edges to merge
 * @returns the merged edges
 */
export function mergeEdges(edges: ProductionEdge[]): ProductionEdge[] {
    const mergedEdges: ProductionEdge[] = []

    for (const edge of edges) {
        const existingEdge = mergedEdges.find(e =>
            e.from === edge.from &&
            e.to === edge.to &&
            e.itemName === edge.itemName
        );

        if (existingEdge) {
            existingEdge.quantity += edge.quantity;
        } else {
            mergedEdges.push({ ...edge });
        }
    }

    return mergedEdges;
}