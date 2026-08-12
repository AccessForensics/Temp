export function formatDate(dateString: string): string {
  if (!dateString) return '';
  
  // Handle formats like "YYYY-MM-DD HH:MM" or "YYYY-MM-DD"
  const cleanDateStr = dateString.split(' ')[0] || '';
  const parts = cleanDateStr.split('-');
  if (parts.length === 3) {
    const year = (parts[0] || '').slice(-2);
    const month = parseInt(parts[1] || '', 10).toString();
    const day = parseInt(parts[2] || '', 10).toString();
    return `${month}/${day}/${year}`;
  }
  
  // Fallback to JS Date parsing
  const d = new Date(dateString);
  if (!isNaN(d.getTime())) {
    const month = d.getMonth() + 1;
    const day = d.getDate();
    const year = d.getFullYear().toString().slice(-2);
    return `${month}/${day}/${year}`;
  }
  
  return dateString;
}
