// Specifications confirmed by TEXTIME, keyed by the catalog model id
// (the id of the first photo in the model's group, see productGroups.js).
// Fill a field only when the firm confirms it; empty fields are hidden on the site,
// and a missing minimum batch is shown as "Уточняется при расчёте".
//
// Example:
// 1: {
//   article: 'TX-1001',
//   composition: '95% хлопок, 5% эластан',
//   density: '220 г/м²',
//   moq: '300 шт. на модель',
//   colorNames: ['Чёрный', 'Молочный', 'Графит'], // in the order of the photos in the group
// },
export const productSpecs = {}

export const getProductSpecs = id => productSpecs[id] || {}
