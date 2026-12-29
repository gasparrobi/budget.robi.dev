import otp from './otp.js';

// Add a bank by writing a module with `matches(rows)` and `parse(rows)`.
export const banks = [otp];

export const detectBank = (rows) => banks.find((bank) => bank.matches(rows)) ?? null;
