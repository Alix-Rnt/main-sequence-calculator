export function cartesianProduct<T>(arrays: T[][]): T[][] {
    let result: T[][] = [[]];

    for (const array of arrays) {
        const newResult: T[][] = [];

        for (const combination of result) {
            for (const element of array) {
                newResult.push([...combination, element]);
            }
        }

        result = newResult;
    }

    return result;
}