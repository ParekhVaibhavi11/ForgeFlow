import axiosClient from './axiosClient';

export const moApi = {
  list: (params) => axiosClient.get('/manufacturing-orders', { params }),
  getById: (id) => axiosClient.get(`/manufacturing-orders/${id}`),
  create: (data) => axiosClient.post('/manufacturing-orders', data),
  updateState: (id, state) => axiosClient.patch(`/manufacturing-orders/${id}/state`, { state })
};

export const woApi = {
  list: (params) => axiosClient.get('/work-orders', { params }),
  updateStatus: (id, data) => axiosClient.patch(`/work-orders/${id}/status`, data),
  assignOperator: (id, assignedOperatorId) => axiosClient.patch(`/work-orders/${id}/assign`, { assignedOperatorId }),
  addComment: (id, commentData) => axiosClient.post(`/work-orders/${id}/comments`, commentData)
};

export const stockApi = {
  listProducts: (params) => axiosClient.get('/stock/products', { params }),
  getProductById: (id) => axiosClient.get(`/stock/products/${id}`),
  createProduct: (data) => axiosClient.post('/stock/products', data),
  updateProduct: (id, data) => axiosClient.put(`/stock/products/${id}`, data),
  deleteProduct: (id) => axiosClient.delete(`/stock/products/${id}`),
  listLedger: (params) => axiosClient.get('/stock/ledger', { params }),
  manualAdjust: (data) => axiosClient.post('/stock/adjust', data)
};

export const bomApi = {
  list: (params) => axiosClient.get('/bom', { params }),
  getById: (id) => axiosClient.get(`/bom/${id}`),
  create: (data) => axiosClient.post('/bom', data),
  update: (id, data) => axiosClient.put(`/bom/${id}`, data),
  toggleActive: (id) => axiosClient.patch(`/bom/${id}/toggle-active`)
};

export const workCenterApi = {
  list: (params) => axiosClient.get('/work-centers', { params }),
  getById: (id) => axiosClient.get(`/work-centers/${id}`),
  getUtilization: () => axiosClient.get('/work-centers/utilization'),
  create: (data) => axiosClient.post('/work-centers', data),
  update: (id, data) => axiosClient.put(`/work-centers/${id}`, data)
};

export const analyticsApi = {
  getDashboard: () => axiosClient.get('/analytics/dashboard'),
  getThroughput: () => axiosClient.get('/analytics/throughput'),
  getDelays: () => axiosClient.get('/analytics/delays')
};

export const reportsApi = {
  exportMOs: (format = 'excel') => `/api/reports/manufacturing-orders/export?format=${format}`,
  exportStockLedger: (format = 'excel') => `/api/reports/stock-ledger/export?format=${format}`,
  exportMyWorkLog: (format = 'excel') => `/api/reports/my-work-log/export?format=${format}`
};
