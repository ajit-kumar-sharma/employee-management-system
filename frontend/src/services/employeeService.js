
import axios from 'axios';

const dataMode = import.meta.env.VITE_DATA_MODE || 'sample';

if (!['sample', 'api'].includes(dataMode)) {
  throw new Error('VITE_DATA_MODE must be either "sample" or "api".');
}

export const isSampleMode = dataMode === 'sample';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080',
  headers: { 'Content-Type': 'application/json' },
});

export const employeeService = {
  async list() {
    const { data } = await api.get('/api/employees');
    return data;
  },
  async get(id) {
    const { data } = await api.get(`/api/employees/${id}`);
    return data;
  },
  async create(employee) {
    const { data } = await api.post('/api/employees', toApiEmployee(employee));
    return data;
  },
  async update(id, employee) {
    const { data } = await api.put(`/api/employees/${id}`, toApiEmployee(employee));
    return data;
  },
  async remove(id) {
    const { data } = await api.delete(`/api/employees/${id}`);
    return data;
  },
};

export const attendanceService = {
  async list() {
    const { data } = await api.get('/api/attendance');
    return data;
  },
};

function toApiEmployee(employee) {
  return {
    name: employee.name,
    email: employee.email,
    department: employee.department,
    salary: employee.salary,
  };
}
