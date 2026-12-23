
import { useEffect, useState } from 'react';
import { attendanceService } from '../services/employeeService';
import { Link } from 'react-router-dom';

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

      {!['settings', 'departments', 'attendance'].includes(type) && (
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
          document.getElementById('leave-table')?.scrollIntoView({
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
  const [filter, setFilter] = useState('All requests');

  const rows = leaveRequests.filter(
    (request) =>
      filter === 'All requests' || request.status === filter
  );

  return (
    <>
      <div className="leave-summary-grid">
        <SummaryCard
          label="Waiting for you"
          value="4"
          detail="Requests to review"
          icon={Clock3}
          tone="peach"
        />

        <SummaryCard
          label="Out this week"
          value="8"
          detail="Across all teams"
          icon={CalendarCheck2}
          tone="blue"
        />

        <SummaryCard
          label="Team wellbeing"
          value="92%"
          detail="Average leave balance"
          icon={Heart}
          tone="mint"
        />
      </div>

      <section className="panel generic-table-panel" id="leave-table">
        <div className="generic-toolbar">
          <div>
            <h2>Time away, thoughtfully managed</h2>
            <p>A little rest goes a long way.</p>
          </div>

          <label className="filter-select">
            <select
              value={filter}
              onChange={(event) => setFilter(event.target.value)}
              aria-label="Filter leave requests"
            >
              {['All requests', 'Pending', 'Approved'].map((option) => (
                <option key={option}>{option}</option>
              ))}
            </select>
            <ChevronDown size={14} />
          </label>
        </div>

        <div className="table-scroll">
          <table className="employee-table">
            <thead>
              <tr>
                <th>TEAMMATE</th>
                <th>TIME AWAY</th>
                <th>DATES</th>
                <th>DURATION</th>
                <th>STATUS</th>
                <th></th>
              </tr>
            </thead>

            <tbody>
              {rows.map((request) => (
                <tr key={request.person.id}>
                  <td>
                    <EmployeeCell person={request.person} />
                  </td>

                  <td>{request.type}</td>
                  <td>{request.dates}</td>
                  <td>{request.days}</td>

                  <td>
                    <span
                      className={`status-badge ${
                        request.status === 'Approved'
                          ? 'success'
                          : 'warning'
                      }`}
                    >
                      <i className="status-dot" />
                      {request.status}
                    </span>
                  </td>

                  <td>
                    {request.status === 'Pending' && (
                      <button className="text-link">
                        Review <ArrowRight size={14} />
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </>
  );
}

// ========================================
// PAYROLL - SAMPLE PREVIEW
// ========================================

function Payroll() {
  return (
    <>
      <div className="payroll-hero panel">
        <div>
          <div className="panel-kicker">DECEMBER 2026 PAY RUN</div>

          <h2>
            Taking care of the people
            <br />
            who take care of everything.
          </h2>

          <p>Your payroll overview for this month.</p>

          <button
            className="button button-primary"
            onClick={() => window.print()}
          >
            <Download size={15} />
            Download summary
          </button>
        </div>

        <div className="payroll-amount">
          <span>Total monthly payroll</span>
          <strong>$1,284,500</strong>
          <small>
            <ArrowUpRight size={14} />
            3.8% from last month
          </small>

          <div className="payroll-decoration">
            <span />
            <i />
            <b />
          </div>
        </div>
      </div>

      <div className="payroll-summary-grid">
        <SummaryCard
          label="On this payroll"
          value="224"
          detail="People across 8 teams"
          icon={Users}
          tone="violet"
        />

        <SummaryCard
          label="Next pay date"
          value="Dec 31"
          detail="In 8 days"
          icon={CalendarCheck2}
          tone="blue"
        />

        <SummaryCard
          label="Payroll status"
          value="On track"
          detail="No action needed"
          icon={Check}
          tone="mint"
        />
      </div>

      <section className="panel generic-table-panel">
        <div className="generic-toolbar">
          <div>
            <h2>Recent compensation updates</h2>
            <p>Keep a thoughtful eye on team changes.</p>
          </div>

          <button className="text-link">
            View all updates <ArrowRight size={14} />
          </button>
        </div>

        <div className="table-scroll">
          <table className="employee-table">
            <thead>
              <tr>
                <th>TEAMMATE</th>
                <th>DEPARTMENT</th>
                <th>ANNUAL SALARY</th>
                <th>CHANGE</th>
              </tr>
            </thead>

            <tbody>
              {payrollRows.map((row) => (
                <tr key={row.person.id}>
                  <td>
                    <EmployeeCell person={row.person} />
                  </td>
                  <td>{row.department}</td>
                  <td className="salary-cell">{row.salary}</td>
                  <td className="positive-change">{row.change}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </>
  );
}

// ========================================
// PERFORMANCE - SAMPLE PREVIEW
// ========================================

function Performance() {
  return (
    <>
      <div className="performance-intro panel">
        <div className="performance-art">
          <span>✦</span>
          <i />
        </div>

        <div>
          <div className="panel-kicker">A MOMENT TO REFLECT</div>
          <h2>Progress is a team sport.</h2>
          <p>
            Meaningful growth comes from honest conversations, small wins,
            and a little encouragement along the way.
          </p>
        </div>

        <button
          className="button button-primary"
          onClick={() => window.print()}
        >
          <CirclePlus size={16} />
          Start a review
        </button>
      </div>

      <div className="performance-summary-grid">
        <SummaryCard
          label="Reviews completed"
          value="86%"
          detail="This review cycle"
          icon={Check}
          tone="violet"
        />

        <SummaryCard
          label="Growth conversations"
          value="42"
          detail="Had this quarter"
          icon={Heart}
          tone="peach"
        />

        <SummaryCard
          label="Goals on track"
          value="91%"
          detail="Across your teams"
          icon={ArrowUpRight}
          tone="mint"
        />
      </div>

      <section className="panel performance-panel">
        <div className="generic-toolbar">
          <div>
            <h2>Celebrating growth</h2>
            <p>People finding new ways to shine.</p>
          </div>

          <button className="filter-select">
            This quarter <ChevronDown size={14} />
          </button>
        </div>

        <div className="performance-list">
          {performance.map((person) => (
            <div className="performance-row" key={person.name}>
              <Avatar employee={person} />

              <span className="person-summary">
                <strong>{person.name}</strong>
                <small>{person.role}</small>
              </span>

              <div className="growth-meter">
                <span style={{ width: `${person.score}%` }} />
              </div>

              <strong className="score-value">
                {person.score}
                <small>/100</small>
              </strong>

              <span className="positive-change">
                {person.growth} <ArrowUpRight size={14} />
              </span>

              <button
                className="icon-button"
                aria-label={`More details for ${person.name}`}
              >
                <Ellipsis size={18} />
              </button>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}

// ========================================
// REPORTS - SAMPLE PREVIEW
// ========================================

function Reports() {
  const departmentRows = [
    { name: 'Engineering', people: 74, growth: '+14%', color: '#7563e8' },
    { name: 'Design', people: 42, growth: '+8%', color: '#ef8b67' },
    { name: 'Marketing', people: 36, growth: '+6%', color: '#52b69a' },
    { name: 'Product', people: 29, growth: '+11%', color: '#5599e8' },
  ];

  return (
    <>
      <div className="report-highlight">
        <div>
          <span className="highlight-star">✦</span>
          <span>YOUR PEOPLE, AT A GLANCE</span>
        </div>

        <h2>
          Better insights.
          <br />
          <em>More thoughtful decisions.</em>
        </h2>

        <p>
          Use a clearer picture of your team to make your next move a
          little more human.
        </p>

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
          label="Team growth"
          value="+18.4%"
          detail="Year over year"
          icon={ArrowUpRight}
          tone="violet"
        />

        <SummaryCard
          label="Retention rate"
          value="94.2%"
          detail="Healthy and growing"
          icon={Heart}
          tone="mint"
        />

        <SummaryCard
          label="Avg. time to hire"
          value="24 days"
          detail="Down 3 days this quarter"
          icon={Clock3}
          tone="blue"
        />
      </div>

      <div className="report-grid">
        <section className="panel report-chart-panel">
          <div className="panel-heading">
            <div>
              <div className="panel-kicker">A TEAM IN MOTION</div>
              <h2>Team growth</h2>
              <p>Our people, month by month.</p>
            </div>

            <button className="select-button">
              2026 <ChevronDown size={14} />
            </button>
          </div>

          <div className="report-chart">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={growthData}>
                <defs>
                  <linearGradient
                    id="reportFill"
                    x1="0"
                    y1="0"
                    x2="0"
                    y2="1"
                  >
                    <stop
                      offset="0%"
                      stopColor="#8978ed"
                      stopOpacity=".22"
                    />
                    <stop
                      offset="100%"
                      stopColor="#8978ed"
                      stopOpacity="0"
                    />
                  </linearGradient>
                </defs>

                <CartesianGrid
                  stroke="var(--chart-grid)"
                  vertical={false}
                />

                <XAxis
                  dataKey="month"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: 'var(--muted)', fontSize: 11 }}
                />

                <YAxis
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: 'var(--muted)', fontSize: 11 }}
                />

                <Tooltip
                  contentStyle={{
                    background: 'var(--surface)',
                    border: '1px solid var(--border)',
                    borderRadius: 12,
                  }}
                />

                <Area
                  type="monotone"
                  dataKey="employees"
                  stroke="#7665e8"
                  strokeWidth={2.5}
                  fill="url(#reportFill)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </section>

        <section className="panel report-department-panel">
          <div className="panel-heading">
            <div>
              <div className="panel-kicker">GROWING IN GOOD COMPANY</div>
              <h2>Teams by size</h2>
            </div>
          </div>

          {departmentRows.map((row) => (
            <div className="team-size-row" key={row.name}>
              <span>
                <i style={{ background: row.color }} />
                {row.name}
              </span>

              <div className="team-size-meter">
                <i
                  style={{
                    width: `${row.people}%`,
                    background: row.color,
                  }}
                />
              </div>

              <strong>{row.people}</strong>
              <small>{row.growth}</small>
            </div>
          ))}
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
