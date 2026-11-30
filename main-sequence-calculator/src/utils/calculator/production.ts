import type { ProductionEdge } from "../../types/edge";
import type { InputNode } from "../../types/input-node";
import type { Node } from "../../types/node";
import type { ProductionGraph } from "../../types/production-graph";
import type { ProductionNode } from "../../types/production-node";
import type { ProductionPath } from "../../types/production-path";
import { ProductionType } from "../../types/production-type";
import type { Recipe } from "../../types/recipe";
import { cartesianProduct } from "../helpers";
import { createEdge, createInputNode, createOutputNode, createProductionNode, mergeEdges, mergeNodes } from "./graph";
import { getCrafter, getCraftingTime, getInputs, getOreFromItemName, getOutput, getRecipesFromItemName } from "./recipes";

/**
 * Generate the best graph to produce the desired amount of items.
 * @param items items to produce with a name and an amount
 * @param recipes available recipes
 * @param productionType optimization criteria
 * @returns the graph of the best production line
 */
export function getBestProductionGraph(items: { itemName: string, amount: number }[], recipes: Recipe[], productionType: string): ProductionGraph | null {
    if (items.length === 0) {
        return null;
    }
    
    const itemsProductionPaths: ProductionPath[][] = [];

    // Find every path for every item
    for (const item of items) {
        itemsProductionPaths.push(findProductionPaths(item.itemName, item.amount, recipes))
    }

    // Multiply paths
    const combinaisons: ProductionPath[][] = cartesianProduct(itemsProductionPaths);

    // Find the best path
    const bestProductionPaths = findBestProductionPaths(combinaisons, productionType);

    if (bestProductionPaths === null) {
        return null;
    }

    // Build the production graphs
    const graphs: ProductionGraph[] = bestProductionPaths.map(path =>
        buildGraphFromPath(
            path,
            createOutputNode(path.itemName, path.amount
        )
    ));

    // Merge all graphs together
    const mergedGraph = mergeGraphs(graphs);

    return mergedGraph;
}

/**
 * Merge homogeneous nodes and edges from different graphs.
 * @param graphs the graphs to merge
 * @returns the merged graph
 */
function mergeGraphs(graphs: ProductionGraph[]): ProductionGraph {
    if (graphs.length === 0) {
        return { nodes: [], edges: [] };
    }

    const mergedGraph: ProductionGraph = {
        nodes: [...graphs[0].nodes],
        edges: [...graphs[0].edges]
    };

    // Nodes
    for (const graph of graphs.slice(1)) {
        for (const node of graph.nodes) {
            const nodeToMerge = mergedGraph.nodes.find(n =>
                n.itemName === node.itemName &&
                n.type === node.type
            );

            if (nodeToMerge) {
                const result = mergeNodes(
                    nodeToMerge,
                    node,
                    mergedGraph.edges,
                    graph.edges
                );

                mergedGraph.nodes = mergedGraph.nodes.map(n =>
                    n.id === nodeToMerge.id ? result.newNode : n
                );
                mergedGraph.edges = result.newEdges;
            } else {
                mergedGraph.nodes.push(node);
            }
        }
    }

    // Edges
    mergedGraph.edges = mergeEdges(mergedGraph.edges);

    return mergedGraph;
}

/**
 * Transform a path into a graph.
 * @param productionPath the sequence of recipes to produce an item
 * @param lastNode the previous node to be linked to (unique child)
 * @returns the graph corresponding to the path
 */
function buildGraphFromPath(productionPath: ProductionPath, lastNode: Node): ProductionGraph {
    // If the path has no recipe then it is an ore, so we create an InputNode
    if (productionPath.recipe === null) {
        const inputNode: InputNode = createInputNode(productionPath.itemName, productionPath.amount);
        const edge: ProductionEdge = createEdge(inputNode.id, lastNode.id, productionPath.itemName, productionPath.amount, 0);

        return { nodes: [inputNode], edges: [edge] };
    } else {
        // Amount of crafters = amount of aimed items (per min) / base production per crafter (per min) * crafting time (in sec) / 60 (sec -> min)
        const crafterAmount = productionPath.amount / getOutput(productionPath.recipe).amount * getCraftingTime(productionPath.recipe) / 60;
        const productionNode: ProductionNode = createProductionNode(productionPath.itemName, productionPath.amount, getCrafter(productionPath.recipe), crafterAmount);
        const edge: ProductionEdge = createEdge(productionNode.id, lastNode.id, productionPath.itemName, productionPath.amount, crafterAmount);

        const nodes: Node[] = [productionNode];
        const edges: ProductionEdge[] = [edge];

        for (const input of productionPath.inputs) {
            const nextNodesEdges = buildGraphFromPath(input, productionNode);
            nodes.push(...nextNodesEdges.nodes);
            edges.push(...nextNodesEdges.edges);
        }

        return { nodes, edges };
    }
}

/**
 * Find the optimal paths to choose to produce several items with a certain criteria.
 * @param productionPaths all combinaisons of paths for every item
 * @param productionType the optimization criteria
 * @returns the optimal path
 */
function findBestProductionPaths(productionPaths: ProductionPath[][], productionType: string): ProductionPath[] | null {
    switch (productionType) {
        // Least uses the least amount of ores as input
        case ProductionType.Least:
            return productionPaths.reduce((min, path) =>
                getTotalOreRequirements(path).reduce((sum, ore) => sum + ore.amount, 0)
                <
                getTotalOreRequirements(min).reduce((sum, ore) => sum + ore.amount, 0)
                ? path : min
            );
        // Even finds the MINMAX among the ores as input
        case ProductionType.Even:
            return productionPaths.reduce((best, path) =>
                Math.max(...getTotalOreRequirements(path).map(ore => ore.amount))
                <
                Math.max(...getTotalOreRequirements(best).map(ore => ore.amount))
                ? path : best
            );
        default:
            return null;
    }
}

/**
 * Merge the ore requirements for a set of paths.
 * @param paths all paths to be merged
 * @returns the merged ore names and amounts
 */
function getTotalOreRequirements(paths: ProductionPath[]): { itemName: string; amount: number }[] {
    const totals: { itemName: string; amount: number }[] = [];

    for (const path of paths) {
        for (const ore of path.oreRequirements) {
            const existing = totals.find(
                o => o.itemName === ore.itemName
            );

            if (existing) {
                existing.amount += ore.amount;
            } else {
                totals.push({ ...ore });
            }
        }
    }

    return totals;
}

/**
 * Find all possible paths to produce an item with given recipes.
 * @param itemName the item name
 * @param amount the target amount of item production
 * @param recipes available recipes
 * @returns all paths possible to produce the item
 */
function findProductionPaths(itemName: string, amount: number, recipes: Recipe[]): ProductionPath[] {
    // Item is Ore
    if (getOreFromItemName(itemName) != null) {
        return [{
            itemName,
            amount,
            recipe: null,
            inputs: [],
            oreRequirements: [{
                itemName,
                amount
            }]
        }];
    }

    const possibleRecipes = getRecipesFromItemName(itemName, recipes);

    // Item has no recipe
    if (possibleRecipes === null) {
        return [];
    }

    const paths: ProductionPath[] = [];

    for (const recipe of possibleRecipes) {
        const ratio = amount / getOutput(recipe).amount;

        const inputPaths: ProductionPath[][] = [[]]

        for (const input of getInputs(recipe)) {
            const inputAmount = input.amount * ratio;
            const inputProductionPaths = findProductionPaths(input.itemName, inputAmount, recipes);

            inputPaths.push(inputProductionPaths);
        }

        // Multiply paths
        const combinaisons: ProductionPath[][] = cartesianProduct(inputPaths);

        // Add inputs and ore requirements to the paths
        for (const combinaison of combinaisons) {
            const oreRequirements: {
                itemName: string,
                amount: number
            }[] = [];
            for (const path of combinaison) {
                for (const pathOre of path.oreRequirements) {
                    const existingOre = oreRequirements.find(ore => ore.itemName === pathOre.itemName);
                    if (existingOre) {
                        existingOre.amount += pathOre.amount;
                    } else {
                        oreRequirements.push({
                            itemName: pathOre.itemName,
                            amount: pathOre.amount
                        });
                    }
                }
            }

            paths.push({
                itemName,
                amount,
                recipe,
                inputs: combinaison,
                oreRequirements
            });
        }
    }

    return paths;
}
