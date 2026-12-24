import api from './api.js';

export async function fetchEquipment(params) {
  const response = await api.get('/equipment', { params });
  return response.data.data;
}

export async function fetchEquipmentById(id) {
  const response = await api.get(`/equipment/${id}`);
  return response.data.data;
}

export async function createEquipmentRequest(payload) {
  const response = await api.post('/equipment', payload);
  return response.data.data;
}

export async function updateEquipmentRequest(id, payload) {
  const response = await api.put(`/equipment/${id}`, payload);
  return response.data.data;
}

export async function deleteEquipmentRequest(id) {
  const response = await api.delete(`/equipment/${id}`);
  return response.data.data;
}
