
import axios from 'axios';

const dataMode = import.meta.env.VITE_DATA_MODE || 'sample';

if (!['sample', 'api'].includes(dataMode)) {
  throw new Error('VITE_DATA_MODE must be either "sample" or "api".');
}

export const isSampleMode = dataMode === 'sample';

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:8081',
  headers: { 'Content-Type': 'application/json' },
});

api.interceptors.request.use((config) => {
  try {
    const auth = JSON.parse(localStorage.getItem('orbit-auth') || 'null');
    if (auth?.token && auth.expiresAt > Date.now()) {
      config.headers.Authorization = `Bearer ${auth.token}`;
    }
  } catch {
    localStorage.removeItem('orbit-auth');
  }
  return config;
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

export const adminAccountService = {
  async create(employeeId, role, password) {
    const { data } = await api.post('/api/admin/accounts', {
      employeeId,
      role,
      password,
    });
    return data;
  },
};


export const leaveService = {
  async list() {
    const { data } = await api.get('/api/leaves');
    return data;
  },

  async create(request) {
    const { data } = await api.post('/api/leaves', request);
    return data;
  },

  async approve(id, comment = '') {
    const { data } = await api.put(`/api/leaves/${id}/approve`, { comment });
    return data;
  },

  async reject(id, comment = '') {
    const { data } = await api.put(`/api/leaves/${id}/reject`, { comment });
    return data;
  },

  async cancel(id) {
    const { data } = await api.put(`/api/leaves/${id}/cancel`);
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
