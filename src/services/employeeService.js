import axios from 'axios';

const api = axios.create({
  baseURL: '/api/employees',  // ✅ relative path - proxy handles it
  headers: {
    'Content-Type': 'application/json',
  },
});

const employeeService = {

  getAllEmployees: async () => {
    const response = await api.get('');
    return response.data;
  },

  getEmployeeById: async (id) => {
    const response = await api.get(`/${id}`);
    return response.data;
  },

  createEmployee: async (employeeData) => {
    const response = await api.post('', employeeData);
    return response.data;
  },

  updateEmployee: async (id, employeeData) => {
    const response = await api.put(`/${id}`, employeeData);
    return response.data;
  },

  deleteEmployee: async (id) => {
    const response = await api.delete(`/${id}`);
    return response.data;
  },

  getDashboardStats: async () => {
    const response = await api.get('/dashboard/stats');
    return response.data;
  },

};

export default employeeService;