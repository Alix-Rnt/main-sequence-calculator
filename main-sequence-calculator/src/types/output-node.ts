import type { BaseNode } from "./base-node";

export interface OutputNode extends BaseNode {
    type: "output",
    itemName: string,
    quantity: number
}