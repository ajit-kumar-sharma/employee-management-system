export function exportEmployees(employees) {
  const columns = ['id', 'name', 'email', 'department', 'salary'];
  const escapeCsv = (value) => `"${String(value ?? '').replaceAll('"', '""')}"`;
  const csv = [columns.join(','), ...employees.map((employee) => columns.map((column) => escapeCsv(employee[column])).join(','))].join('\r\n');
  const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8;' }));
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = 'orbit-employees.csv';
  anchor.click();
  URL.revokeObjectURL(url);
}
