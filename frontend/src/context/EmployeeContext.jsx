import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { sampleEmployees } from '../data/sampleData';
import { employeeService, isSampleMode } from '../services/employeeService';

const EmployeeContext = createContext(null);
const storageKey = 'orbit-preview-employees';

function readPreviewEmployees() {
  try {
    const saved = localStorage.getItem(storageKey);
    return saved ? JSON.parse(saved) : sampleEmployees;
  } catch (error) {
    console.error('Could not read saved preview employees.', error);
    return sampleEmployees;
  }
}

export function EmployeeProvider({ children }) {
  const [employees, setEmployees] = useState(() => isSampleMode ? readPreviewEmployees() : []);
  const [loading, setLoading] = useState(!isSampleMode);
  const [error, setError] = useState('');

  const refresh = useCallback(async () => {
    if (isSampleMode) return;
    setLoading(true);
    setError('');
    try {
      setEmployees(await employeeService.list());
    } catch (requestError) {
      console.error('Unable to load employees from the API.', requestError);
      setError(requestError.response?.data?.message || 'Could not load employees. Check that the API is running and try again.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { refresh(); }, [refresh]);

  const mutate = useCallback((next) => {
    setEmployees(next);
    if (isSampleMode) localStorage.setItem(storageKey, JSON.stringify(next));
  }, []);

  const createEmployee = useCallback(async (employee) => {
    if (!isSampleMode) {
      const created = await employeeService.create(employee);
      setEmployees((current) => [created, ...current]);
      return created;
    }
    const created = {
      ...employee,
      id: Math.max(0, ...employees.map((item) => Number(item.id) || 0)) + 1,
      status: 'Active',
      role: employee.role || 'Team member',
      location: 'Remote',
      joined: new Date().toISOString().slice(0, 10),
      initials: employee.name.split(/\s+/).map((part) => part[0]).join('').slice(0, 2).toUpperCase(),
      color: 'lilac',
    };
    mutate([created, ...employees]);
    return created;
  }, [employees, mutate]);

  const updateEmployee = useCallback(async (id, employee) => {
    if (!isSampleMode) {
      const updated = await employeeService.update(id, employee);
      setEmployees((current) => current.map((item) => String(item.id) === String(id) ? updated : item));
      return updated;
    }
    const updated = { ...employees.find((item) => String(item.id) === String(id)), ...employee };
    mutate(employees.map((item) => String(item.id) === String(id) ? updated : item));
    return updated;
  }, [employees, mutate]);

  const deleteEmployee = useCallback(async (id) => {
    if (!isSampleMode) await employeeService.remove(id);
    mutate(employees.filter((item) => String(item.id) !== String(id)));
  }, [employees, mutate]);

  const value = useMemo(() => ({
    employees, loading, error, refresh, createEmployee, updateEmployee, deleteEmployee,
  }), [employees, loading, error, refresh, createEmployee, updateEmployee, deleteEmployee]);

  return <EmployeeContext.Provider value={value}>{children}</EmployeeContext.Provider>;
}

export const useEmployees = () => useContext(EmployeeContext);
