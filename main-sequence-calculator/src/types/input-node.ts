import type { BaseNode } from "./base-node";

export interface InputNode extends BaseNode {
    type: "input",
    itemName: string,
    quantity: number
}