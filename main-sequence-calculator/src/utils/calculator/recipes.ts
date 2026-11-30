/**
 * Manage the recipes from JSON to typescript
 */

import type { Recipe } from "../../types/recipe";
import recipes from "../../data/processed/recipes.json"
import ores from "../../data/processed/ores.json"
import type { Ore } from "../../types/ore";

export function getRecipes(): Recipe[] {
    return recipes;
}

export function getOres(): Ore[] {
    return ores;
}

export function getRecipeFromName(name: string): Recipe | null {
    const recipe = getRecipes().find(r => r.name == name);

    return recipe ?? null; // null means the recipe does not exist
}

export function getRecipesFromItemName(itemName: string, recipesList: Recipe[]): Recipe[] | null {
    const recipe = recipesList.filter(r => r.output.itemName == itemName);

    return recipe ?? null; // null means the recipe does not exist
}

export function getOreFromItemName(itemName: string): Ore | null {
    const ore = getOres().find(o => o.name == itemName);

    return ore ?? null; // null means it is not an ore
}

export function getOutput(recipe: Recipe): { itemName: string; amount: number } {
    return recipe.output;
}

export function getInputs(recipe: Recipe): { itemName: string; amount: number }[] {
    return recipe.inputs;
}

export function getCraftingTime(recipe: Recipe): number {
    return recipe.craftingTime;
}

export function getCrafter(recipe: Recipe): string {
    return recipe.crafter;
}