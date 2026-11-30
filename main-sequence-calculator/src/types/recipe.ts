/**
 * The recipe body used in recipes.json
 */

export interface Recipe {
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
