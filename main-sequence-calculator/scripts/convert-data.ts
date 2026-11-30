/**
 * Convert the raw data into a normalized JSON file
 */

import fs from 'fs';
import { join } from 'path';

const dataFolderPath: string = join("src", "data");

const rawFolderPath: string = join(dataFolderPath, "raw");
const processedFolderPath: string = join(dataFolderPath, "processed");

/**
 * Item recipes processing
 */

const itemFolderPath: string = join(rawFolderPath, "recipes", "items");

const processedRecipesFileName: string = "recipes.json";
const processedRecipesFilePath: string = join(processedFolderPath, processedRecipesFileName);

const itemPrefix: string = "Item'ITEM_"
const carfterPrefix: string = "Crafter'CRAFT_"
const suffix: string = "'"


// Processed recipe body
interface Recipe {
  name: string,
  output: {
    itemName: string,
    amount: number
  },
  inputs: {
    itemName: string,
    amount: number
  }[],
  craftingTime: number,
  crafter: string
}

const recipes: Array<Recipe> = []

fs.readdirSync(itemFolderPath).forEach(file => {
  const rawData = fs.readFileSync(join(itemFolderPath, file), "utf-8");
  const rawRecipe = JSON.parse(rawData)[0].Properties;

  if (rawRecipe.Name) {
    const recipe: Recipe = {
      name: rawRecipe.Name,
      output: {
        itemName: rawRecipe.Output.Item.ObjectName.replace(itemPrefix, "").replace(suffix, ""),
        amount: rawRecipe.Output.Amount
      },
      inputs: "Inputs" in rawRecipe ? 
        rawRecipe.Inputs.map((element: any) => ({
          itemName: element.Item.ObjectName.replace(itemPrefix, "").replace(suffix, ""),
          amount: element.Amount
        })) : [],
      craftingTime: rawRecipe.CraftingTime / 30,
      crafter: rawRecipe.Crafter.ObjectName.replace(carfterPrefix, "").replace(suffix, "")
    }

    recipes.push(recipe);
  }
});

fs.writeFileSync(processedRecipesFilePath, JSON.stringify(recipes, null, 2));

console.log("Conversion done !");