export const generateTicketNumber = () => {
  const year = new Date().getFullYear();
  const sequence = Math.floor(Math.random() * 90000) + 10000;
  return `LK-${year}-${sequence}`;
};
