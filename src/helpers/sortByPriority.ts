/**
 * Sorts the provided items according to their position in the priority list.
 * Items not present in the priority list are placed after prioritized items.
 *
 * @param items - The array of items to sort.
 * @param priority - The array defining the desired priority order.
 * @return A new array containing the sorted items.
 */
export function sortByPriority<T>(items: T[], priority: T[]): T[] {
	const order = new Map(priority.map((item, index) => [item, index]));

	return [...items].sort((a, b) => (order.get(a) ?? Infinity) - (order.get(b) ?? Infinity));
}
