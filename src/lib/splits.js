// The parts only hold while they add up to the transaction.
export const validParts = (parts, amount) =>
  Array.isArray(parts) &&
  parts.length > 0 &&
  parts.every((part) => part.amount > 0) &&
  Math.abs(parts.reduce((sum, part) => sum + part.amount, 0) - amount) < 0.01;

export const largestPart = (parts) =>
  parts.reduce((largest, part) => (part.amount > largest.amount ? part : largest));

// Turns each split transaction into its parts, for everything that counts by category.
// Whole transactions are still needed where the payment itself matters, such as recurring
// payments and transfers.
export const expandSplits = (transactions) =>
  transactions.flatMap((tx) =>
    tx.parts
      ? tx.parts.map(({ category, amount }, index) => ({
          ...tx,
          id: `${tx.id}#${index}`,
          parentId: tx.id,
          part: index,
          parts: undefined,
          category,
          amount,
        }))
      : [tx]
  );
