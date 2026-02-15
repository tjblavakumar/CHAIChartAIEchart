import axios from 'axios';

const API_BASE = 'http://localhost:8001';

export const api = {
  // Datasets
  getDatasets: () => axios.get(`${API_BASE}/datasets/`),
  getDataset: (id) => axios.get(`${API_BASE}/datasets/${id}`),
  getItems: (datasetId) => axios.get(`${API_BASE}/datasets/${datasetId}/items`),
  uploadDataset: (file, name) => {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('name', name);
    return axios.post(`${API_BASE}/datasets/upload`, formData);
  },
  deleteDataset: (id) => axios.delete(`${API_BASE}/datasets/${id}`),
  
  // Charts
  getCharts: (datasetId) => axios.get(`${API_BASE}/charts/`, { params: { dataset_id: datasetId } }),
  getChart: (id) => axios.get(`${API_BASE}/charts/${id}`),
  createChart: (data) => axios.post(`${API_BASE}/charts/`, data),
  updateChart: (id, data) => axios.put(`${API_BASE}/charts/${id}`, data),
  deleteChart: (id) => axios.delete(`${API_BASE}/charts/${id}`),
  getChartData: (datasetId, itemIds, startDate, endDate) => 
    axios.get(`${API_BASE}/charts/data/${datasetId}`, {
      params: { item_ids: itemIds.join(','), start_date: startDate, end_date: endDate }
    }),
  getGroupedChartData: (datasetId, seriesGroups, startDate, endDate) =>
    axios.post(`${API_BASE}/charts/data-grouped`, {
      dataset_id: datasetId,
      series_groups: seriesGroups,
      start_date: startDate,
      end_date: endDate
    }),
  getDateRange: (datasetId) => axios.get(`${API_BASE}/charts/date-range/${datasetId}`),
  
  // Preferences
  getPreferences: () => axios.get(`${API_BASE}/charts/preferences`),
  savePreferences: (prefs) => axios.post(`${API_BASE}/charts/preferences`, prefs),
  
  // Summary
  generateSummary: (datasetId, seriesGroups, startDate, endDate, chartConfig) =>
    axios.post(`${API_BASE}/charts/generate-summary`, {
      dataset_id: datasetId,
      series_groups: seriesGroups,
      start_date: startDate,
      end_date: endDate,
      chart_config: chartConfig
    }),
  // LLM
  queryLLM: (datasetId, query) => 
    axios.post(`${API_BASE}/llm/query`, { dataset_id: datasetId, query }),
  
  chatWithChart: (datasetId, chartData, annotations, executiveSummary, message, chatHistory) =>
    axios.post(`${API_BASE}/llm/chat`, {
      dataset_id: datasetId,
      chart_data: chartData,
      annotations: annotations,
      executive_summary: executiveSummary,
      message: message,
      chat_history: chatHistory
    }),
  
  // Data Quality & Chat
  getDataQuality: (datasetId) => axios.get(`${API_BASE}/datasets/${datasetId}/quality`),
  getDataPreview: (datasetId, page = 1, pageSize = 50) => 
    axios.get(`${API_BASE}/datasets/${datasetId}/preview`, { params: { page, page_size: pageSize } }),
  chatWithData: (datasetId, message, chatHistory = []) =>
    axios.post(`${API_BASE}/datasets/${datasetId}/chat`, { message, chat_history: chatHistory }),
  
  // Data Transformations
  previewTransformation: (datasetId, action, params = null) =>
    axios.post(`${API_BASE}/datasets/${datasetId}/transform/preview`, null, { params: { action, params } }),
  applyTransformation: (datasetId, action, params = null) =>
    axios.post(`${API_BASE}/datasets/${datasetId}/transform/apply`, null, { params: { action, params } }),
  getTransformHistory: (datasetId) =>
    axios.get(`${API_BASE}/datasets/${datasetId}/transform/history`),
  
  // Chart Cloner
  validateFredUrl: (fredUrl, selectedSeriesId = null) => {
    const formData = new FormData();
    formData.append('fred_url', fredUrl);
    if (selectedSeriesId) formData.append('selected_series_id', selectedSeriesId);
    return axios.post(`${API_BASE}/chartcloner/validate-url`, formData);
  },
  analyzeImage: (imageFile) => {
    const formData = new FormData();
    formData.append('image', imageFile);
    return axios.post(`${API_BASE}/chartcloner/analyze-image`, formData);
  },
  cloneChart: (fredUrl, imageFile, datasetName = null, selectedSeriesId = null) => {
    const formData = new FormData();
    formData.append('fred_url', fredUrl);
    formData.append('reference_image', imageFile);
    if (datasetName) formData.append('dataset_name', datasetName);
    if (selectedSeriesId) formData.append('selected_series_id', selectedSeriesId);
    return axios.post(`${API_BASE}/chartcloner/clone`, formData);
  }
};
