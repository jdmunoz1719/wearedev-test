export function customCounterRemainingFormatter(
  inputLength: number,
  maxLength: number,
) {
  return `Quedan ${maxLength - inputLength} caracteres disponibles`;
}
