export function addHoursDate(date: Date, hours: number): Date {
  const result = new Date(date);
  result.setHours(result.getHours() + hours);
  return result;
}

export function toLocalISOString(date: Date): string {
  const offset = date.getTimezoneOffset() * 60000;
  const localDate = new Date(date.getTime() - offset);
  return localDate.toISOString().slice(0, -1);
}

export function getTimeToExpire(dueDate: string): string {
  const now = new Date();
  const due = new Date(dueDate);
  const diffMs = due.getTime() - now.getTime();

  if (diffMs <= 0) return 'Vencida';

  const diffMinutes = Math.floor(diffMs / (1000 * 60));
  const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

  if (diffDays >= 1)
    return `Vence en ${diffDays} ${diffDays === 1 ? 'día' : 'días'}`;

  if (diffHours >= 1)
    return `Vence en ${diffHours} ${diffHours === 1 ? 'hora' : 'horas'}`;

  return `Vence en ${diffMinutes} ${diffMinutes === 1 ? 'minuto' : 'minutos'}`;
}
