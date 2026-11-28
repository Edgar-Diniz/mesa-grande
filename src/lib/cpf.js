export function digits(value) {
  return String(value ?? "").replace(/\D/g, "");
}

export function format(value) {
  const number = digits(value).slice(0, 11);
  if (number.length > 9) return `${number.slice(0, 3)}.${number.slice(3, 6)}.${number.slice(6, 9)}-${number.slice(9)}`;
  if (number.length > 6) return `${number.slice(0, 3)}.${number.slice(3, 6)}.${number.slice(6)}`;
  if (number.length > 3) return `${number.slice(0, 3)}.${number.slice(3)}`;
  return number;
}

function checkDigit(number, length) {
  let sum = 0;
  for (let index = 0; index < length; index += 1) {
    sum += Number(number[index]) * (length + 1 - index);
  }
  const remainder = (sum * 10) % 11;
  return remainder === 10 ? 0 : remainder;
}

export function isValid(value) {
  const number = digits(value);
  if (number.length !== 11 || /^(\d)\1{10}$/.test(number)) return false;
  return checkDigit(number, 9) === Number(number[9])
    && checkDigit(number, 10) === Number(number[10]);
}

export const cpf = { digits, format, isValid };
