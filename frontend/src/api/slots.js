import { request } from './client.js';

export const slotsApi = {
  getFree: (serviceId, date) =>
    request('/slots?serviceId=' + encodeURIComponent(serviceId) + '&date=' + encodeURIComponent(date)),
};
