import type { Recipe } from "./recipe"

export interface ProductionPath {
    itemName: string,
    amount: number,
    recipe: Recipe | null,
    inputs: ProductionPath[]
    oreRequirements: {
        itemName: string,
        amount: number
    }[]
}