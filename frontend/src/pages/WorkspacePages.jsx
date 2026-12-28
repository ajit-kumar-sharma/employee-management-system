
import { useEffect, useState } from 'react';
import { attendanceService } from '../services/employeeService';
import { Link } from 'react-router-dom';

import { leaveService } from '../services/employeeService';
import { useAuth } from '../context/AuthContext';

import { useEmployees } from '../context/EmployeeContext';
import { growthData, sampleEmployees } from '../data/sampleData';
import { useTheme } from '../context/ThemeContext';

import {
  ArrowRight,
  ArrowUpRight,
  CalendarCheck2,
  Check,
  ChevronDown,
  CirclePlus,
  Clock3,
  Download,
  Ellipsis,
  Heart,
  Moon,
  Settings2,
  Sparkles,
  Sun,
  Users,
} from 'lucide-react';

import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';

import {
  Avatar,
  PageHeading,
  SampleNotice,
  StatusBadge,
} from '../components/UI';

const typeInfo = {
  departments: {
    title: 'Departments',
    eyebrow: 'YOUR ORGANIZATION',
    description: 'The teams, crafts, and kindred spirits that make us who we are.',
  },
  attendance: {
    title: 'Attendance',
    eyebrow: 'SHOWING UP, TOGETHER',
    description: 'A gentle pulse check on where our team is working from.',
  },
  leave: {
    title: 'Leave management',
    eyebrow: 'REST IS PRODUCTIVE',
    description: 'Make room for life outside of work.',
  },
  payroll: {
    title: 'Payroll',
    eyebrow: 'PEACE OF MIND',
    description: 'A clear view of the numbers behind taking care of our people.',
  },
  performance: {
    title: 'Performance',
    eyebrow: 'GROWING TOGETHER',
    description: 'Celebrate the progress, not just the finish line.',
  },
  reports: {
    title: 'Reports & analytics',
    eyebrow: 'A CLEARER PICTURE',
    description: 'Thoughtful insights to help your people strategy take shape.',
  },
  settings: {
    title: 'Settings',
    eyebrow: 'MAKE YOURSELF AT HOME',
    description: 'A workspace that works the way you do.',
  },
};


const leaveRequests = [
  {
    person: sampleEmployees[2],
    type: 'Annual leave',
    dates: 'Dec 29 – Jan 2',
    days: '5 days',
    status: 'Pending',
  },
  {
    person: sampleEmployees[5],
    type: 'Personal day',
    dates: 'Jan 8',
    days: '1 day',
    status: 'Approved',
  },
  {
    person: sampleEmployees[9],
    type: 'Annual leave',
    dates: 'Jan 12 – Jan 16',
    days: '5 days',
    status: 'Pending',
  },
  {
    person: sampleEmployees[3],
    type: 'Wellbeing day',
    dates: 'Jan 20',
    days: '1 day',
    status: 'Approved',
  },
];

const payrollRows = [
  {
    person: sampleEmployees[1],
    department: 'Engineering',
    salary: '$128,000',
    change: '+4.2%',
  },
  {
    person: sampleEmployees[4],
    department: 'Engineering',
    salary: '$112,000',
    change: '+3.5%',
  },
  {
    person: sampleEmployees[5],
    department: 'Finance',
    salary: '$99,000',
    change: '—',
  },
  {
    person: sampleEmployees[0],
    department: 'Design',
    salary: '$92,000',
    change: '+5.0%',
  },
];

const performance = [
  {
    name: 'Olivia Rhye',
    role: 'Lead Product Designer',
    score: 94,
    growth: '+12%',
    initials: 'OR',
    color: 'lilac',
  },
  {
    name: 'Phoenix Baker',
    role: 'Engineering Manager',
    score: 91,
    growth: '+8%',
    initials: 'PB',
    color: 'peach',
  },
  {
    name: 'Demi Wilkinson',
    role: 'People Partner',
    score: 89,
    growth: '+11%',
    initials: 'DW',
    color: 'blue',
  },
];

export default function WorkspacePages({ type }) {
  const info = typeInfo[type];

  if (!info) {
    return <div className="empty-row">Page not found.</div>;
  }

  return (
    <div className="page-stack">

      {!['settings', 'departments', 'attendance', 'leave', 'payroll', 'performance', 'reports'].includes(type) && (
        <SampleNotice>
          Sample {info.title.toLowerCase()} preview · These illustrative
          records are not connected to a live HR system.
        </SampleNotice>
      )}

      <PageHeading
        eyebrow={info.eyebrow}
        title={info.title}
        description={info.description}
        action={headingAction(type)}
      />

      {type === 'departments' && <Departments />}
      {type === 'attendance' && <Attendance />}
      {type === 'leave' && <Leave />}
      {type === 'payroll' && <Payroll />}
      {type === 'performance' && <Performance />}
      {type === 'reports' && <Reports />}
      {type === 'settings' && <Settings />}

    </div>
  );
}

function headingAction(type) {
  if (type === 'departments') {
    return (
      <Link className="button button-primary" to="/employees/new">
        <CirclePlus size={17} />
        Add employee
      </Link>
    );
  }

  if (type === 'leave') {
    return (
      <button
        className="button button-primary"
        onClick={() =>
          document.getElementById('leave-form')?.scrollIntoView({
            behavior: 'smooth',
          })
        }
      >
        <CirclePlus size={17} />
        New request
      </button>
    );
  }

  if (type === 'reports') {
    return (
      <button
        className="button button-secondary"
        onClick={() => window.print()}
      >
        <Download size={16} />
        Export report
      </button>
    );
  }

  if (type === 'settings') return null;

  return (
    <button
      className="button button-secondary"
      onClick={() => window.print()}
    >
      <Download size={16} />
      Export
    </button>
  );
}

// ========================================
// DEPARTMENTS - LIVE BACKEND API
// ========================================

function Departments() {
  const { employees, loading, error } = useEmployees();

  const departmentData = Object.entries(
    employees.reduce((result, employee) => {
      const name = employee.department?.trim() || 'Unassigned';
      result[name] = (result[name] || 0) + 1;
      return result;
    }, {})
  ).map(([name, count]) => ({ name, count }));

  const averageTeamSize = departmentData.length
    ? employees.length / departmentData.length
    : 0;

  return (
    <>
      {error && (
        <div className="api-error" role="alert">
          {error}
        </div>
      )}

      <div className="department-summary-grid">

        <SummaryCard
          label="Total teams"
          value={loading ? '...' : departmentData.length}
          detail="Live API departments"
          icon={Users}
          tone="violet"
        />

        <SummaryCard
          label="Total employees"
          value={loading ? '...' : employees.length}
          detail="Live employee records"
          icon={Sparkles}
          tone="blue"
        />

        <SummaryCard
          label="Average team size"
          value={loading ? '...' : averageTeamSize.toFixed(1)}
          detail="People per department"
          icon={Heart}
          tone="peach"
        />

      </div>

      {loading ? (
        <div className="empty-row">
          Loading departments...
        </div>
      ) : departmentData.length > 0 ? (
        <section className="department-cards">

          {departmentData.map((dept) => (
            <article
              className="panel department-card"
              key={dept.name}
            >

              <div className="department-card-top">
                <span className="department-symbol">
                  {dept.name.charAt(0).toUpperCase()}
                </span>
              </div>

              <h2>{dept.name}</h2>

              <p>Department employee overview.</p>

              <div className="dept-card-stats">
                <span>
                  <Users size={15} />
                  {dept.count}{' '}
                  {dept.count === 1 ? 'person' : 'people'}
                </span>
              </div>

              <div className="dept-lead">
                <span>
                  <small>Department records</small>
                  <strong>{dept.count} employees</strong>
                </span>

                <Link
                  to="/employees"
                  aria-label={`View ${dept.name} employees`}
                >
                  <ArrowRight size={16} />
                </Link>
              </div>

            </article>
          ))}

        </section>
      ) : (
        <div className="empty-row">
          No department records available yet.
        </div>
      )}
    </>
  );
}

// ========================================
// ATTENDANCE - SAMPLE PREVIEW
// ========================================


function Attendance() {
  const [filter, setFilter] = useState('Everyone');
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;

    async function loadAttendance() {
      try {
        setLoading(true);
        setError('');

        const data = await attendanceService.list();

        if (active) {
          setRecords(data);
        }
      } catch (err) {
        if (active) {
          setError(
            err.response?.data?.message ||
            'Unable to load attendance records. Check backend connection.'
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    loadAttendance();

    return () => {
      active = false;
    };
  }, []);

  const presentCount = records.filter(
    (r) => r.status === 'PRESENT'
  ).length;

  const absentCount = records.filter(
    (r) => r.status === 'ABSENT'
  ).length;

  const leaveCount = records.filter(
    (r) => r.status === 'ON_LEAVE'
  ).length;

  const rows = records.filter((record) => {
    if (filter === 'Everyone') return true;
    if (filter === 'In office') return record.workingMode === 'OFFICE';
    if (filter === 'Remote') return record.workingMode === 'REMOTE';
    if (filter === 'Hybrid') return record.workingMode === 'HYBRID';
    return true;
  });

  function formatDate(value) {
    if (!value) return '—';

    return new Date(`${value}T00:00:00`).toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      timeZone: 'Asia/Kolkata',
    });
  }

  function formatTime(value) {
    if (!value) return '—';

    const [hours, minutes] = value.split(':');

    return new Date(2000, 0, 1, Number(hours), Number(minutes))
      .toLocaleTimeString('en-IN', {
        hour: '2-digit',
        minute: '2-digit',
        hour12: true,
      });
  }

  const modeLabels = {
    OFFICE: 'In office',
    REMOTE: 'Remote',
    HYBRID: 'Hybrid',
  };

  const statusLabels = {
    PRESENT: 'Present',
    ABSENT: 'Absent',
    ON_LEAVE: 'On leave',
    HALF_DAY: 'Half day',
  };

  return (
    <>
      <div className="attendance-banner panel">
        <div className="attendance-date">
          <div className="date-icon">
            <CalendarCheck2 size={20} />
          </div>

          <div>
            <span>Live database records</span>
            <h2>Attendance overview.</h2>
            <p>Connected to your Employee Management backend.</p>
          </div>
        </div>

        <div className="attendance-counts">
          <div>
            <strong>{loading ? '...' : presentCount}</strong>
            <span>Present</span>
          </div>

          <div>
            <strong>{loading ? '...' : absentCount}</strong>
            <span>Absent</span>
          </div>

          <div>
            <strong>{loading ? '...' : leaveCount}</strong>
            <span>On leave</span>
          </div>
        </div>
      </div>

      <section className="panel generic-table-panel">
        <div className="generic-toolbar">
          <div>
            <h2>Attendance records</h2>
            <p>
              {loading
                ? 'Loading records...'
                : `${records.length} records from live API`}
            </p>
          </div>

          <label className="filter-select">
            <select
              value={filter}
              onChange={(event) => setFilter(event.target.value)}
              aria-label="Filter attendance"
            >
              {['Everyone', 'In office', 'Remote', 'Hybrid'].map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
            <ChevronDown size={14} />
          </label>
        </div>

        {error && (
          <div className="api-error" role="alert">
            {error}
          </div>
        )}

        <div className="table-scroll">
          <table className="employee-table">
            <thead>
              <tr>
                <th>EMPLOYEE</th>
                <th>DEPARTMENT</th>
                <th>DATE</th>
                <th>WORKING FROM</th>
                <th>CHECK-IN</th>
                <th>CHECK-OUT</th>
                <th>STATUS</th>
              </tr>
            </thead>

            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="7">Loading attendance records...</td>
                </tr>
              ) : error ? (
                <tr>
                  <td colSpan="7">Attendance could not be loaded.</td>
                </tr>
              ) : rows.length === 0 ? (
                <tr>
                  <td colSpan="7">No attendance records found.</td>
                </tr>
              ) : (
                rows.map((record) => (
                  <tr key={record.id}>
                    <td>
                      <EmployeeCell
                        person={{
                          name: record.employeeName,
                          email: `Employee ID: ${record.employeeId}`,
                          initials: record.employeeName
                            .split(/\s+/)
                            .map((part) => part[0])
                            .join('')
                            .slice(0, 2)
                            .toUpperCase(),
                          color: 'lilac',
                        }}
                      />
                    </td>

                    <td>{record.department || '—'}</td>
                    <td>{formatDate(record.attendanceDate)}</td>

                    <td>
                      <span className="work-location">
                        <i
                          className={`location-dot ${
                            record.workingMode === 'REMOTE' ? 'remote' : ''
                          }`}
                        />
                        {modeLabels[record.workingMode] || '—'}
                      </span>
                    </td>

                    <td>{formatTime(record.checkIn)}</td>
                    <td>{formatTime(record.checkOut)}</td>

                    <td>
                      <span
                        className={`status-badge ${
                          record.status === 'PRESENT' ? 'success' : 'warning'
                        }`}
                      >
                        <i className="status-dot" />
                        {statusLabels[record.status] || record.status}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>
    </>
  );
}


// ========================================
// LEAVE - SAMPLE PREVIEW
// ========================================



function Leave() {
  const { user } = useAuth();

  const [requests, setRequests] = useState([]);
  const [filter, setFilter] = useState('ALL');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [selectedRequest, setSelectedRequest] = useState(null);

  const [leaveType, setLeaveType] = useState('CASUAL');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [reason, setReason] = useState('');

  const role = user?.role;
  const canApply = role === 'EMPLOYEE' || role === 'MANAGER';
  const canReview = role === 'ADMIN' || role === 'MANAGER';

  async function loadRequests() {
    try {
      setError('');

      const data = await leaveService.list();
      setRequests(data);

      setSelectedRequest((current) =>
        current
          ? data.find((item) => item.id === current.id) || null
          : null
      );

      return data;
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Unable to load leave requests.'
      );
      return null;
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadRequests();
  }, []);

  async function handleSubmit(event) {
    event.preventDefault();

    if (endDate < startDate) {
      setError('End date cannot be earlier than start date.');
      return;
    }

    try {
      setSubmitting(true);
      setError('');
      setMessage('');

      await leaveService.create({
        leaveType,
        startDate,
        endDate,
        reason: reason.trim(),
      });

      setStartDate('');
      setEndDate('');
      setReason('');
      setLeaveType('CASUAL');

      setMessage('Your leave request has been submitted successfully.');

      await loadRequests();
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Unable to submit leave request.'
      );
    } finally {
      setSubmitting(false);
    }
  }


async function handleReview(id, action) {
  const comment = window.prompt(
    `Enter a review comment for this ${action} decision:`,
    ''
  );

  // Cancel button clicked
  if (comment === null) return;

  const confirmed = window.confirm(
    `Are you sure you want to ${action} this leave request?`
  );

  if (!confirmed) return;

  try {
    setError('');
    setMessage('');

    if (action === 'approve') {
      await leaveService.approve(id, comment.trim());
    } else {
      await leaveService.reject(id, comment.trim());
    }

    setMessage(`Leave request ${action}d successfully.`);
    await loadRequests();
  } catch (err) {
    setError(
      err.response?.data?.message ||
      `Unable to ${action} request.`
    );
  }
}


  async function handleCancel(id) {
    if (!window.confirm('Cancel this pending leave request?')) {
      return;
    }

    try {
      setError('');
      setMessage('');

      await leaveService.cancel(id);

      setMessage('Leave request cancelled successfully.');
      await loadRequests();
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Unable to cancel request.'
      );
    }
  }

  const pendingCount = requests.filter(
    (item) => item.status === 'PENDING'
  ).length;

  const approvedCount = requests.filter(
    (item) => item.status === 'APPROVED'
  ).length;

  const visibleRequests = requests.filter(
    (item) => filter === 'ALL' || item.status === filter
  );

  function formatDate(value) {
    if (!value) return '—';

    return new Date(`${value}T00:00:00`).toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
  }

  function formatDateTime(value) {
    if (!value) return '—';

    return new Date(value).toLocaleString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  }

  function statusClass(status) {
    if (status === 'APPROVED') return 'success';
    if (status === 'PENDING') return 'warning';
    return 'neutral';
  }

  return (
    <>
      <div className="leave-summary-grid">
        <SummaryCard
          label="Pending requests"
          value={pendingCount}
          detail="Awaiting a decision"
          icon={Clock3}
          tone="peach"
        />

        <SummaryCard
          label="Approved requests"
          value={approvedCount}
          detail="Successfully approved"
          icon={CalendarCheck2}
          tone="blue"
        />

        <SummaryCard
          label="Total requests"
          value={requests.length}
          detail="Your accessible leave records"
          icon={Heart}
          tone="mint"
        />
      </div>

      {error && (
        <div
          className="panel"
          role="alert"
          style={{ padding: 14, marginBottom: 14, color: '#c34b55' }}
        >
          {error}
        </div>
      )}

      {message && (
        <div
          className="panel"
          role="status"
          style={{ padding: 14, marginBottom: 14, color: '#438d70' }}
        >
          {message}
        </div>
      )}

      {canApply && (
        <section
          className="panel"
          id="leave-form"
          style={{ padding: 20, marginBottom: 20 }}
        >
          <div className="generic-toolbar">
            <div>
              <h2>Apply for leave</h2>
              <p>Submit a new leave request for approval.</p>
            </div>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="form-grid">
              <label className="form-field">
                <span>Leave type <b>*</b></span>
                <select
                  value={leaveType}
                  onChange={(event) => setLeaveType(event.target.value)}
                  required
                >
                  <option value="CASUAL">Casual leave</option>
                  <option value="SICK">Sick leave</option>
                  <option value="EARNED">Earned leave</option>
                  <option value="UNPAID">Unpaid leave</option>
                </select>
              </label>

              <label className="form-field">
                <span>Start date <b>*</b></span>
                <input
                  type="date"
                  value={startDate}
                  min={new Date().toLocaleDateString('en-CA')}
                  onChange={(event) => setStartDate(event.target.value)}
                  required
                />
              </label>

              <label className="form-field">
                <span>End date <b>*</b></span>
                <input
                  type="date"
                  value={endDate}
                  min={startDate || new Date().toLocaleDateString('en-CA')}
                  onChange={(event) => setEndDate(event.target.value)}
                  required
                />
              </label>

              <label className="form-field">
                <span>Reason <b>*</b></span>
                <input
                  type="text"
                  value={reason}
                  maxLength={1000}
                  placeholder="Enter reason for leave"
                  onChange={(event) => setReason(event.target.value)}
                  required
                />
              </label>
            </div>

            <button
              type="submit"
              className="button button-primary"
              disabled={submitting}
              style={{ marginTop: 18 }}
            >
              <CirclePlus size={16} />
              {submitting ? 'Submitting...' : 'Submit request'}
            </button>
          </form>
        </section>
      )}

      <section className="panel generic-table-panel" id="leave-table">
        <div className="generic-toolbar">
          <div>
            <h2>Time away, thoughtfully managed</h2>
            <p>
              {role === 'EMPLOYEE'
                ? 'Your leave requests and their current status.'
                : 'Leave requests available to your account.'}
            </p>
          </div>

          <label className="filter-select">
            <select
              value={filter}
              onChange={(event) => setFilter(event.target.value)}
              aria-label="Filter leave requests"
            >
              <option value="ALL">All requests</option>
              <option value="PENDING">Pending</option>
              <option value="APPROVED">Approved</option>
              <option value="REJECTED">Rejected</option>
              <option value="CANCELLED">Cancelled</option>
            </select>
            <ChevronDown size={14} />
          </label>
        </div>

        {loading ? (
          <p style={{ padding: 20 }}>Loading leave requests...</p>
        ) : visibleRequests.length === 0 ? (
          <p style={{ padding: 20 }}>No leave requests found.</p>
        ) : (
          <div className="table-scroll">
            <table className="employee-table">
              <thead>
                <tr>
                  <th>EMPLOYEE</th>
                  <th>LEAVE TYPE</th>
                  <th>DATES</th>
                  <th>DURATION</th>
                  <th>STATUS</th>
                  <th>ACTIONS</th>
                </tr>
              </thead>

              <tbody>
                {visibleRequests.map((request) => {
                  const isOwnRequest =
                    Number(request.employeeId) === Number(user?.employeeId);

                  const canTakeAction =
                    canReview &&
                    request.status === 'PENDING' &&
                    !(role === 'MANAGER' && isOwnRequest);

                  return (
                    <tr key={request.id}>
                      <td>
                        <div style={{ fontWeight: 600 }}>
                          {request.employeeName}
                        </div>
                        <small>{request.department}</small>
                      </td>

                      <td>{request.leaveType}</td>

                      <td>
                        {formatDate(request.startDate)}
                        {' – '}
                        {formatDate(request.endDate)}
                      </td>

                      <td>{request.days} day(s)</td>

                      <td>
                        <span className={`status-badge ${statusClass(request.status)}`}>
                          <i className="status-dot" />
                          {request.status}
                        </span>
                      </td>

                      <td>
                        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                          <button
                            type="button"
                            className="text-link"
                            onClick={() => setSelectedRequest(request)}
                          >
                            View details
                          </button>

                          {canTakeAction && (
                            <>
                              <button
                                type="button"
                                className="text-link"
                                onClick={() => handleReview(request.id, 'approve')}
                              >
                                Approve
                              </button>

                              <button
                                type="button"
                                className="text-link"
                                onClick={() => handleReview(request.id, 'reject')}
                              >
                                Reject
                              </button>
                            </>
                          )}

                          {isOwnRequest && request.status === 'PENDING' && (
                            <button
                              type="button"
                              className="text-link"
                              onClick={() => handleCancel(request.id)}
                            >
                              Cancel
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {selectedRequest && (
        <section
          className="panel"
          style={{ padding: 22, marginTop: 20 }}
          aria-label="Leave request details"
        >
          <div className="generic-toolbar">
            <div>
              <h2>Leave request details</h2>
              <p>Complete information and review history.</p>
            </div>

            <button
              type="button"
              className="button button-secondary"
              onClick={() => setSelectedRequest(null)}
            >
              Close
            </button>
          </div>

          <div className="form-grid">
            <div className="form-field">
              <span>Employee</span>
              <strong>{selectedRequest.employeeName}</strong>
            </div>

            <div className="form-field">
              <span>Department</span>
              <strong>{selectedRequest.department || '—'}</strong>
            </div>

            <div className="form-field">
              <span>Leave type</span>
              <strong>{selectedRequest.leaveType}</strong>
            </div>

            <div className="form-field">
              <span>Status</span>
              <strong>
                <span className={`status-badge ${statusClass(selectedRequest.status)}`}>
                  {selectedRequest.status}
                </span>
              </strong>
            </div>

            <div className="form-field">
              <span>Start date</span>
              <strong>{formatDate(selectedRequest.startDate)}</strong>
            </div>

            <div className="form-field">
              <span>End date</span>
              <strong>{formatDate(selectedRequest.endDate)}</strong>
            </div>

            <div className="form-field">
              <span>Duration</span>
              <strong>{selectedRequest.days} day(s)</strong>
            </div>

            <div className="form-field">
              <span>Applied on</span>
              <strong>{formatDateTime(selectedRequest.appliedAt)}</strong>
            </div>

            <div className="form-field">
              <span>Reviewed by</span>
              <strong>{selectedRequest.reviewerEmail || 'Not reviewed yet'}</strong>
            </div>

            <div className="form-field">
              <span>Reviewed on</span>
              <strong>{formatDateTime(selectedRequest.reviewedAt)}</strong>
            </div>
          </div>

          <div style={{ marginTop: 18 }}>
            <strong>Reason for leave</strong>
            <p style={{ marginTop: 8 }}>
              {selectedRequest.reason || 'No reason provided.'}
            </p>
          </div>

          <div style={{ marginTop: 18 }}>
            <strong>Review comment</strong>
            <p style={{ marginTop: 8 }}>
              {selectedRequest.reviewComment || 'No review comment available.'}
            </p>
          </div>
        </section>
      )}
    </>
  );
}




// ========================================
// PAYROLL - SAMPLE PREVIEW
// ========================================

function Payroll() {
  const { employees, loading, error } = useEmployees();

  const totalPayroll = employees.reduce(
    (total, employee) => total + (Number(employee.salary) || 0),
    0
  );

  const formatCurrency = (amount) =>
    new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0,
    }).format(amount);

  return (
    <>
      {error && (
        <div className="api-error" role="alert">{error}</div>
      )}

      <div className="payroll-hero panel">
        <div>
          <div className="panel-kicker">LIVE PAYROLL OVERVIEW</div>
          <h2>Employee compensation overview</h2>
          <p>Salary information from your actual employee records.</p>
          <button className="button button-primary" onClick={() => window.print()}>
            <Download size={15} />
            Download summary
          </button>
        </div>

        <div className="payroll-amount">
          <span>Total annual payroll</span>
          <strong>{loading ? 'Loading...' : formatCurrency(totalPayroll)}</strong>
          <small>Based on employee salary records</small>
        </div>
      </div>

      <div className="payroll-summary-grid">
        <SummaryCard
          label="Employees"
          value={loading ? '...' : employees.length}
          detail="Live employee records"
          icon={Users}
          tone="violet"
        />
        <SummaryCard
          label="Annual payroll"
          value={loading ? '...' : formatCurrency(totalPayroll)}
          detail="Combined annual salaries"
          icon={CalendarCheck2}
          tone="blue"
        />
        <SummaryCard
          label="Average salary"
          value={loading || !employees.length ? '...' : formatCurrency(totalPayroll / employees.length)}
          detail="Average annual salary"
          icon={Check}
          tone="mint"
        />
      </div>

      <section className="panel generic-table-panel">
        <div className="generic-toolbar">
          <div>
            <h2>Employee compensation</h2>
            <p>Live salary records from the employee database.</p>
          </div>
        </div>

        {loading ? (
          <div className="empty-row">Loading payroll records...</div>
        ) : employees.length === 0 ? (
          <div className="empty-row">No employee records found.</div>
        ) : (
          <div className="table-scroll">
            <table className="employee-table">
              <thead>
                <tr>
                  <th>EMPLOYEE</th>
                  <th>DEPARTMENT</th>
                  <th>ANNUAL SALARY</th>
                </tr>
              </thead>
              <tbody>
                {employees.map((employee) => (
                  <tr key={employee.id}>
                    <td>{employee.name}</td>
                    <td>{employee.department || 'Unassigned'}</td>
                    <td className="salary-cell">
                      {formatCurrency(Number(employee.salary) || 0)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </>
  );
}


// ========================================
// PERFORMANCE - SAMPLE PREVIEW
// ========================================

function Performance() {
  const { employees, loading, error } = useEmployees();

  const departmentCount = new Set(
    employees.map((employee) => employee.department?.trim()).filter(Boolean)
  ).size;

  return (
    <>
      {error && (
        <div className="api-error" role="alert">{error}</div>
      )}

      <div className="performance-intro panel">
        <div className="performance-art">
          <span>✦</span>
          <i />
        </div>

        <div>
          <div className="panel-kicker">A MOMENT TO REFLECT</div>
          <h2>Our people make progress.</h2>
          <p>
            Explore your actual team members and their organizational details.
          </p>
        </div>

        <button
          className="button button-primary"
          onClick={() => window.print()}
        >
          <Download size={16} />
          Download overview
        </button>
      </div>

      <div className="performance-summary-grid">
        <SummaryCard
          label="Total employees"
          value={loading ? '...' : employees.length}
          detail="Live employee records"
          icon={Users}
          tone="violet"
        />

        <SummaryCard
          label="Departments"
          value={loading ? '...' : departmentCount}
          detail="Departments represented"
          icon={Heart}
          tone="peach"
        />

        <SummaryCard
          label="Employee directory"
          value={loading ? '...' : employees.length}
          detail="Records available"
          icon={Check}
          tone="mint"
        />
      </div>

      <section className="panel performance-panel">
        <div className="generic-toolbar">
          <div>
            <h2>Our team</h2>
            <p>Actual employees from your database.</p>
          </div>
        </div>

        {loading ? (
          <div className="empty-row">Loading employees...</div>
        ) : employees.length === 0 ? (
          <div className="empty-row">No employee records found.</div>
        ) : (
          <div className="performance-list">
            {employees.map((employee) => {
              const initials = (employee.name || 'NA')
                .trim()
                .split(/\s+/)
                .map((part) => part[0])
                .join('')
                .slice(0, 2)
                .toUpperCase();

              return (
                <div className="performance-row" key={employee.id}>
                  <div className="employee-avatar">
                    {initials}
                  </div>

                  <span className="person-summary">
                    <strong>{employee.name}</strong>
                    <small>{employee.department || 'Unassigned'}</small>
                  </span>

                  <div className="person-summary">
                    <small>Employee email</small>
                    <strong>{employee.email || 'Not available'}</strong>
                  </div>

                  <Link
                    className="text-link"
                    to={`/employees/${employee.id}`}
                  >
                    View profile <ArrowUpRight size={14} />
                  </Link>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </>
  );
}

// ========================================
// REPORTS - SAMPLE PREVIEW
// ========================================

function Reports() {
  const { employees, loading: employeeLoading, error: employeeError } = useEmployees();

  const [attendanceRecords, setAttendanceRecords] = useState([]);
  const [attendanceLoading, setAttendanceLoading] = useState(true);
  const [attendanceError, setAttendanceError] = useState('');

  useEffect(() => {
    let active = true;

    attendanceService.list()
      .then((data) => {
        if (active) setAttendanceRecords(data);
      })
      .catch((err) => {
        if (active) {
          setAttendanceError(
            err.response?.data?.message || 'Unable to load attendance data.'
          );
        }
      })
      .finally(() => {
        if (active) setAttendanceLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const departmentRows = Object.entries(
    employees.reduce((result, employee) => {
      const department = employee.department?.trim() || 'Unassigned';
      result[department] = (result[department] || 0) + 1;
      return result;
    }, {})
  ).map(([name, people]) => ({ name, people }));

  const totalSalary = employees.reduce(
    (total, employee) => total + (Number(employee.salary) || 0),
    0
  );

  const presentCount = attendanceRecords.filter(
    (record) => record.status === 'PRESENT'
  ).length;

  const absentCount = attendanceRecords.filter(
    (record) => record.status === 'ABSENT'
  ).length;

  const leaveCount = attendanceRecords.filter(
    (record) => record.status === 'ON_LEAVE'
  ).length;

  const formatCurrency = (amount) =>
    new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0,
    }).format(amount);

  const loading = employeeLoading || attendanceLoading;

  return (
    <>
      {(employeeError || attendanceError) && (
        <div className="api-error" role="alert">
          {employeeError || attendanceError}
        </div>
      )}

      <div className="report-highlight">
        <div>
          <span className="highlight-star">✦</span>
          <span>YOUR PEOPLE, AT A GLANCE</span>
        </div>

        <h2>
          Real data.
          <br />
          <em>Clearer decisions.</em>
        </h2>

        <p>Reports generated from your employee and attendance records.</p>

        <button
          className="button button-primary"
          onClick={() => window.print()}
        >
          <Download size={15} />
          Download overview
        </button>
      </div>

      <div className="report-stat-grid">
        <SummaryCard
          label="Total employees"
          value={employeeLoading ? '...' : employees.length}
          detail="Live employee records"
          icon={Users}
          tone="violet"
        />

        <SummaryCard
          label="Departments"
          value={employeeLoading ? '...' : departmentRows.length}
          detail="Actual departments"
          icon={Heart}
          tone="mint"
        />

        <SummaryCard
          label="Recorded salary total"
          value={employeeLoading ? '...' : formatCurrency(totalSalary)}
          detail="Combined stored salaries"
          icon={Clock3}
          tone="blue"
        />
      </div>

      <div className="report-grid">
        <section className="panel report-chart-panel">
          <div className="panel-heading">
            <div>
              <div className="panel-kicker">LIVE ATTENDANCE</div>
              <h2>Attendance overview</h2>
              <p>Based on recorded attendance entries.</p>
            </div>
          </div>

          {attendanceLoading ? (
            <div className="empty-row">Loading attendance...</div>
          ) : attendanceError ? (
            <div className="empty-row">Attendance data unavailable.</div>
          ) : attendanceRecords.length === 0 ? (
            <div className="empty-row">No attendance records available.</div>
          ) : (
            <div className="attendance-counts">
              <div>
                <strong>{presentCount}</strong>
                <span>Present</span>
              </div>
              <div>
                <strong>{absentCount}</strong>
                <span>Absent</span>
              </div>
              <div>
                <strong>{leaveCount}</strong>
                <span>On leave</span>
              </div>
            </div>
          )}
        </section>

        <section className="panel report-department-panel">
          <div className="panel-heading">
            <div>
              <div className="panel-kicker">YOUR ORGANIZATION</div>
              <h2>Employees by department</h2>
            </div>
          </div>

          {employeeLoading ? (
            <div className="empty-row">Loading departments...</div>
          ) : departmentRows.length === 0 ? (
            <div className="empty-row">No department records found.</div>
          ) : (
            departmentRows.map((row, index) => {
              const colors = ['#7563e8', '#ef8b67', '#52b69a', '#5599e8'];
              const percentage = employees.length
                ? (row.people / employees.length) * 100
                : 0;

              return (
                <div className="team-size-row" key={row.name}>
                  <span>
                    <i style={{ background: colors[index % colors.length] }} />
                    {row.name}
                  </span>

                  <div className="team-size-meter">
                    <i
                      style={{
                        width: `${percentage}%`,
                        background: colors[index % colors.length],
                      }}
                    />
                  </div>

                  <strong>{row.people}</strong>
                </div>
              );
            })
          )}
        </section>
      </div>
    </>
  );
}

// ========================================
// SETTINGS
// ========================================

function Settings() {
  const { theme, toggleTheme } = useTheme();

  const [preferences, setPreferences] = useState(readPreferences);
  const [saved, setSaved] = useState(false);
  const [saveError, setSaveError] = useState('');

  const change = (key, value) => {
    setPreferences((current) => ({
      ...current,
      [key]: value,
    }));
    setSaved(false);
  };

  const save = () => {
    try {
      localStorage.setItem(
        'orbit-workspace-preferences',
        JSON.stringify(preferences)
      );

      setSaveError('');
      setSaved(true);
    } catch (error) {
      console.error('Unable to save workspace preferences.', error);
      setSaveError('Could not save your preferences in this browser.');
    }
  };

  return (
    <div className="settings-layout">
      <nav className="settings-nav">
        <a className="selected" href="#appearance">
          <Sun size={16} />
          Appearance
        </a>

        <a href="#workspace">
          <Settings2 size={16} />
          Workspace
        </a>

        <a href="#notifications">
          <CalendarCheck2 size={16} />
          Notifications
        </a>
      </nav>

      <div className="settings-content">
        <SampleNotice>
          Workspace settings preview · These preferences are saved in this browser.
        </SampleNotice>

        <section className="panel setting-card" id="appearance">
          <div className="setting-card-heading">
            <div>
              <div className="panel-kicker">MAKE IT YOURS</div>
              <h2>Appearance</h2>
              <p>Choose the feeling of your workspace.</p>
            </div>

            <div className="setting-icon">
              <Sun size={18} />
            </div>
          </div>

          <div className="setting-row">
            <div>
              <strong>Color theme</strong>
              <p>A little light or a little night owl.</p>
            </div>

            <button className="theme-choice" onClick={toggleTheme}>
              {theme === 'light' ? <Sun size={16} /> : <Moon size={16} />}
              {theme === 'light' ? 'Light theme' : 'Dark theme'}
              <ChevronDown size={14} />
            </button>
          </div>
        </section>

        <section className="panel setting-card" id="workspace">
          <div className="setting-card-heading">
            <div>
              <div className="panel-kicker">YOUR LITTLE CORNER</div>
              <h2>Workspace details</h2>
              <p>How your team shows up in Orbit.</p>
            </div>

            <div className="setting-icon">
              <Settings2 size={18} />
            </div>
          </div>

          <label className="form-field">
            <span>Workspace name</span>
            <input
              value={preferences.workspaceName}
              onChange={(event) =>
                change('workspaceName', event.target.value)
              }
            />
          </label>

          <label className="form-field">
            <span>Default timezone</span>

            <select
              value={preferences.timezone}
              onChange={(event) =>
                change('timezone', event.target.value)
              }
            >
              <option value="America/New_York">
                Eastern Time (US & Canada)
              </option>
              <option value="America/Los_Angeles">
                Pacific Time (US & Canada)
              </option>
              <option value="UTC">UTC</option>
            </select>
          </label>
        </section>

        <section className="panel setting-card" id="notifications">
          <div className="setting-card-heading">
            <div>
              <div className="panel-kicker">JUST THE GOOD STUFF</div>
              <h2>Notifications</h2>
              <p>Choose what you’d like to hear about.</p>
            </div>

            <div className="setting-icon">
              <CalendarCheck2 size={18} />
            </div>
          </div>

          <ToggleSetting
            title="New team members"
            detail="A warm hello when someone joins."
            enabled={preferences.newTeamMembers}
            onToggle={(value) => change('newTeamMembers', value)}
          />

          <ToggleSetting
            title="Time-off requests"
            detail="Stay in the loop when someone needs a breather."
            enabled={preferences.timeOffRequests}
            onToggle={(value) => change('timeOffRequests', value)}
          />

          <ToggleSetting
            title="Monthly people report"
            detail="A thoughtful roundup, once a month."
            enabled={preferences.monthlyReport}
            onToggle={(value) => change('monthlyReport', value)}
          />
        </section>

        {saveError && (
          <div className="form-error" role="alert">
            {saveError}
          </div>
        )}

        {saved && (
          <div className="save-confirmation">
            <Check size={15} />
            Preferences saved for this browser.
          </div>
        )}

        <div className="settings-save">
          <button className="button button-primary" onClick={save}>
            <Check size={15} />
            Save preferences
          </button>
        </div>
      </div>
    </div>
  );
}

// ========================================
// SHARED COMPONENTS
// ========================================

function SummaryCard({ label, value, detail, icon: Icon, tone }) {
  return (
    <article className={`summary-card summary-${tone}`}>
      <div className="summary-icon">
        <Icon size={18} />
      </div>

      <span>{label}</span>
      <strong>{value}</strong>
      <small>{detail}</small>
    </article>
  );
}

function EmployeeCell({ person }) {
  return (
    <div className="employee-cell">
      <Avatar employee={person} />

      <span>
        <strong>{person.name}</strong>
        <small>{person.email}</small>
      </span>
    </div>
  );
}

function readPreferences() {
  const defaults = {
    workspaceName: 'Northstar Studio',
    timezone: 'America/New_York',
    newTeamMembers: true,
    timeOffRequests: true,
    monthlyReport: false,
  };

  try {
    return {
      ...defaults,
      ...JSON.parse(
        localStorage.getItem('orbit-workspace-preferences') || '{}'
      ),
    };
  } catch (error) {
    console.error('Could not read workspace preferences.', error);
    return defaults;
  }
}

function ToggleSetting({ title, detail, enabled, onToggle }) {
  return (
    <div className="setting-row">
      <div>
        <strong>{title}</strong>
        <p>{detail}</p>
      </div>

      <button
        className={`toggle ${enabled ? 'on' : ''}`}
        role="switch"
        aria-checked={enabled}
        aria-label={title}
        onClick={() => onToggle(!enabled)}
      >
        <i />
      </button>
    </div>
  );
}
