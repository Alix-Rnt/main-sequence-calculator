import type { BaseNode } from "./base-node";

export interface ProductionNode extends BaseNode {
    type: "production",
    itemName: string,
    quantity: number,
    crafter: string,
    crafterAmount: number
}