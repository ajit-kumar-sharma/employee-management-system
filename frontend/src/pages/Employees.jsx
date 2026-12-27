
import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ChevronDown, ChevronLeft, ChevronRight, CirclePlus, Download,
  Search, SlidersHorizontal, Trash2, UserPlus, X
} from 'lucide-react';
import { useEmployees } from '../context/EmployeeContext';
import { useAuth } from '../context/AuthContext';
import {
  Avatar, EmptyState, PageHeading, SampleNotice, StatusBadge
} from '../components/UI';
import {
  isSampleMode, adminAccountService
} from '../services/employeeService';
import { exportEmployees } from '../utils/export';

const pageSize = 8;
const money = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0,
});

export default function Employees() {
  const { employees, loading, error, deleteEmployee } = useEmployees();
  const { user } = useAuth();
  const isAdmin = user?.role === 'ADMIN';

  const [query, setQuery] = useState('');
  const [department, setDepartment] = useState('All departments');
  const [status, setStatus] = useState('All statuses');
  const [page, setPage] = useState(1);
  const [pendingDelete, setPendingDelete] = useState(null);
  const [actionError, setActionError] = useState('');

  const [accountEmployee, setAccountEmployee] = useState(null);
  const [accountRole, setAccountRole] = useState('EMPLOYEE');
  const [accountPassword, setAccountPassword] = useState('');
  const [accountLoading, setAccountLoading] = useState(false);
  const [accountError, setAccountError] = useState('');
  const [accountSuccess, setAccountSuccess] = useState('');

  const departments = useMemo(
    () => ['All departments', ...new Set(employees.map((person) => person.department))],
    [employees]
  );

  const filtered = useMemo(() => employees.filter((person) => {
    const matchesText = `${person.name} ${person.email} ${person.department}`
      .toLowerCase().includes(query.toLowerCase());
    const matchesDepartment =
      department === 'All departments' || person.department === department;
    const matchesStatus =
      !isSampleMode || status === 'All statuses' || person.status === status;
    return matchesText && matchesDepartment && matchesStatus;
  }), [employees, query, department, status]);

  const pageCount = Math.max(1, Math.ceil(filtered.length / pageSize));
  const visible = filtered.slice((page - 1) * pageSize, page * pageSize);

  const confirmDelete = async () => {
    setActionError('');
    try {
      await deleteEmployee(pendingDelete.id);
      if (page > 1 && filtered.length - 1 <= (page - 1) * pageSize) {
        setPage(page - 1);
      }
      setPendingDelete(null);
    } catch (deleteError) {
      console.error('Unable to delete employee.', deleteError);
      setActionError(
        deleteError.response?.data?.message ||
        'Could not delete this employee. Please try again.'
      );
    }
  };

  const openAccountModal = (person) => {
    setAccountEmployee(person);
    setAccountRole('EMPLOYEE');
    setAccountPassword('');
    setAccountError('');
    setAccountSuccess('');
  };

  const closeAccountModal = () => {
    if (accountLoading) return;
    setAccountEmployee(null);
    setAccountPassword('');
    setAccountError('');
  };

  const createAccount = async (event) => {
    event.preventDefault();
    setAccountError('');
    setAccountSuccess('');

    if (accountPassword.length < 8 || accountPassword.length > 72) {
      setAccountError('Password must be between 8 and 72 characters.');
      return;
    }

    setAccountLoading(true);
    try {
      await adminAccountService.create(
        accountEmployee.id,
        accountRole,
        accountPassword
      );
      setAccountSuccess(
        `Login account created successfully for ${accountEmployee.name}.`
      );
      setAccountPassword('');
    } catch (createError) {
      setAccountError(
        createError.response?.data?.message ||
        'Unable to create account. Please try again.'
      );
    } finally {
      setAccountLoading(false);
    }
  };

  return (
    <div className="page-stack">
      {isSampleMode && (
        <SampleNotice>
          Sample employee directory · Changes in preview mode are saved only in this browser.
        </SampleNotice>
      )}

      {error && <div className="api-error" role="alert">{error}</div>}

      {accountSuccess && (
        <div className="api-success" role="status">{accountSuccess}</div>
      )}

      <PageHeading
        eyebrow="YOUR TEAM"
        title="Employee directory"
        description="Get to know the people who make great things happen."
        action={
          <>
            <button
              className="button button-secondary"
              onClick={() => exportEmployees(employees)}
            >
              <Download size={16} />Export
            </button>
            <Link className="button button-primary" to="/employees/new">
              <CirclePlus size={17} />Add employee
            </Link>
          </>
        }
      />

      <section className="panel directory-panel">
        <div className="directory-toolbar">
          <div className="directory-title">
            <div>
              <h2>
                All employees <span className="count-pill">{filtered.length}</span>
              </h2>
              <p>A little snapshot of your growing team.</p>
            </div>
          </div>

          <div className="directory-filters">
            <label className="search-field">
              <Search size={16} />
              <input
                value={query}
                onChange={(event) => {
                  setQuery(event.target.value);
                  setPage(1);
                }}
                placeholder="Search employees"
                aria-label="Search employees"
              />
              <kbd>⌘ K</kbd>
            </label>

            <label className="filter-select">
              <SlidersHorizontal size={15} />
              <select
                value={department}
                onChange={(event) => {
                  setDepartment(event.target.value);
                  setPage(1);
                }}
                aria-label="Filter by department"
              >
                {departments.map((item) => <option key={item}>{item}</option>)}
              </select>
              <ChevronDown size={14} />
            </label>

            {isSampleMode && (
              <label className="filter-select">
                <select
                  value={status}
                  onChange={(event) => {
                    setStatus(event.target.value);
                    setPage(1);
                  }}
                  aria-label="Filter by status"
                >
                  {['All statuses', 'Active', 'On leave', 'Onboarding'].map(
                    (item) => <option key={item}>{item}</option>
                  )}
                </select>
                <ChevronDown size={14} />
              </label>
            )}
          </div>
        </div>

        <div className="table-scroll">
          <table className="employee-table">
            <thead>
              <tr>
                <th><span className="check-box" aria-hidden="true" /></th>
                <th>EMPLOYEE <span className="sort-mark">↕</span></th>
                <th>DEPARTMENT</th>
                <th>STATUS</th>
                <th>ANNUAL SALARY</th>
                <th>LOCATION</th>
                <th><span className="sr-only">Actions</span></th>
              </tr>
            </thead>

            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="7">
                    <div className="table-message">Loading your employee directory…</div>
                  </td>
                </tr>
              ) : visible.map((person) => (
                <tr key={person.id}>
                  <td><span className="check-box" aria-hidden="true" /></td>
                  <td>
                    <Link to={`/employees/${person.id}`} className="employee-cell">
                      <Avatar employee={person} />
                      <span>
                        <strong>{person.name}</strong>
                        <small>{person.email}</small>
                      </span>
                    </Link>
                  </td>
                  <td>
                    <span className="department-cell">
                      <i className={`department-mark dept-${person.department?.toLowerCase().replace(/[^a-z]/g, '') || 'other'}`} />
                      {person.department}
                    </span>
                  </td>
                  <td><StatusBadge status={person.status || 'API record'} /></td>
                  <td className="salary-cell">
                    {person.salary == null ? '—' : money.format(Number(person.salary))}
                  </td>
                  <td className="location-cell">{person.location || '—'}</td>
                  <td>
                    <div className="row-actions">
                      <Link to={`/employees/${person.id}/edit`} className="row-action-link">
                        Edit
                      </Link>

                      {isAdmin && !isSampleMode && (
                        <button
                          className="icon-button"
                          title={`Create login account for ${person.name}`}
                          aria-label={`Create account for ${person.name}`}
                          onClick={() => openAccountModal(person)}
                        >
                          <UserPlus size={15} />
                        </button>
                      )}

                      <button
                        className="icon-button delete-action"
                        aria-label={`Delete ${person.name}`}
                        onClick={() => {
                          setActionError('');
                          setPendingDelete(person);
                        }}
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}

              {!loading && !visible.length && (
                <tr>
                  <td colSpan="7">
                    <EmptyState
                      title="No people found"
                      description="Try adjusting your search or filters to find who you’re looking for."
                      action={
                        <button
                          className="button button-secondary"
                          onClick={() => {
                            setQuery('');
                            setDepartment('All departments');
                            setStatus('All statuses');
                          }}
                        >
                          Clear filters
                        </button>
                      }
                    />
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="table-pagination">
          <span>
            Showing <strong>{filtered.length ? (page - 1) * pageSize + 1 : 0}–{Math.min(page * pageSize, filtered.length)}</strong>
            {' '}of <strong>{filtered.length}</strong> employees
          </span>
          <div>
            <button
              className="button button-page"
              disabled={page <= 1}
              onClick={() => setPage((current) => current - 1)}
            >
              <ChevronLeft size={15} />Previous
            </button>
            <span className="page-number">{page} <span>of</span> {pageCount}</span>
            <button
              className="button button-page"
              disabled={page >= pageCount}
              onClick={() => setPage((current) => current + 1)}
            >
              Next<ChevronRight size={15} />
            </button>
          </div>
        </div>
      </section>

      {accountEmployee && (
        <div className="modal-backdrop" role="presentation">
          <section
            className="confirm-dialog"
            role="dialog"
            aria-modal="true"
            aria-labelledby="account-title"
          >
            <div className="delete-modal-icon"><UserPlus size={20} /></div>

            <button
              type="button"
              className="icon-button"
              aria-label="Close"
              onClick={closeAccountModal}
              disabled={accountLoading}
            >
              <X size={17} />
            </button>

            <h2 id="account-title">Create login account</h2>
            <p>
              Create a login for <strong>{accountEmployee.name}</strong>.
              The employee's email will be used as the login ID:
              <br />{accountEmployee.email}
            </p>

            <form onSubmit={createAccount}>
              <label className="form-field">
                <span>Account role</span>
                <select
                  value={accountRole}
                  onChange={(event) => setAccountRole(event.target.value)}
                  disabled={accountLoading}
                >
                  <option value="EMPLOYEE">Employee</option>
                  <option value="MANAGER">Manager</option>
                </select>
              </label>

              <label className="form-field">
                <span>Temporary password</span>
                <input
                  type="password"
                  value={accountPassword}
                  onChange={(event) => setAccountPassword(event.target.value)}
                  minLength={8}
                  maxLength={72}
                  autoComplete="new-password"
                  required
                  placeholder="At least 8 characters"
                  disabled={accountLoading}
                />
              </label>

              {accountError && (
                <div className="form-error" role="alert">{accountError}</div>
              )}

              {accountSuccess && (
                <div className="api-success" role="status">{accountSuccess}</div>
              )}

              <div className="dialog-actions">
                <button
                  type="button"
                  className="button button-secondary"
                  onClick={closeAccountModal}
                  disabled={accountLoading}
                >
                  Close
                </button>
                <button
                  type="submit"
                  className="button button-primary"
                  disabled={accountLoading}
                >
                  {accountLoading ? 'Creating…' : 'Create account'}
                </button>
              </div>
            </form>
          </section>
        </div>
      )}

      {pendingDelete && (
        <div
          className="modal-backdrop"
          role="presentation"
          onMouseDown={(event) => event.target === event.currentTarget && setPendingDelete(null)}
        >
          <section
            className="confirm-dialog"
            role="dialog"
            aria-modal="true"
            aria-labelledby="delete-title"
          >
            <div className="delete-modal-icon"><Trash2 size={20} /></div>
            <h2 id="delete-title">Remove {pendingDelete.name}?</h2>
            <p>
              This will permanently remove this employee from your directory.
              This action can’t be undone.
            </p>
            {actionError && <div className="form-error" role="alert">{actionError}</div>}
            <div className="dialog-actions">
              <button className="button button-secondary" onClick={() => setPendingDelete(null)}>
                Keep employee
              </button>
              <button className="button button-danger" onClick={confirmDelete}>
                Delete employee
              </button>
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
