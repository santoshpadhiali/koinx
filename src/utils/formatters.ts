/**
 * Utility to format currency in Indian Rupees format (INR)
 */
export const formatINR = (value: number): string => {
  const isNegative = value < 0;
  const absValue = Math.abs(value);
  
  const formatter = new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
  
  const formatted = formatter.format(absValue);
  return isNegative ? `-${formatted}` : formatted;
};
