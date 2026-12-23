
import { useMemo, useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  BriefcaseBusiness,
  CirclePlus,
  Download,
  Users,
  Wallet,
  Calculator,
  ArrowRight,
} from 'lucide-react';
import {
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  Cell,
} from 'recharts';

import { useEmployees } from '../context/EmployeeContext';
import {
  Avatar,
  PageHeading,
  StatusBadge,
} from '../components/UI';
import { isSampleMode } from '../services/employeeService';
import { exportEmployees } from '../utils/export';

const palette = [
  '#7563e8',
  '#9a8cf3',
  '#b8aff8',
  '#52b69a',
  '#ef8b67',
  '#5599e8',
];

function LiveMetric({ label, value, icon: Icon, tone }) {
  return (
    <article className={`metric-card metric-${tone}`}>
      <div className="metric-top">
        <div className="metric-icon">
          <Icon size={18} strokeWidth={1.8} />
        </div>
      </div>
      <div className="metric-label">{label}</div>
      <div className="metric-value">{value}</div>
      <div className="metric-foot">
        <span>Live API data</span>
      </div>
    </article>
  );
}

const formatAmount = (amount) =>
  new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(Number(amount || 0));

function getGreeting() {
  const hour = Number(
    new Intl.DateTimeFormat('en-IN', {
      hour: 'numeric',
      hourCycle: 'h23',
      timeZone: 'Asia/Kolkata',
    }).format(new Date())
  );

  if (hour >= 5 && hour < 12) return 'Good Morning';
  if (hour >= 12 && hour < 17) return 'Good Afternoon';
  if (hour >= 17 && hour < 21) return 'Good Evening';

  return 'Good Night';
}

export default function Dashboard() {
  const { employees, loading, error } = useEmployees();

  const [greeting, setGreeting] = useState(getGreeting());

useEffect(() => {
  const interval = setInterval(() => {
    setGreeting(getGreeting());
  }, 60000);

  return () => clearInterval(interval);
}, []);


  const departmentData = useMemo(() => {
    const counts = employees.reduce((result, employee) => {
      const department = employee.department || 'Unassigned';
      result[department] = (result[department] || 0) + 1;
      return result;
    }, {});

    return Object.entries(counts).map(([name, value], index) => ({
      name,
      value,
      color: palette[index % palette.length],
    }));
  }, [employees]);

  const totalSalary = employees.reduce(
    (total, employee) => total + Number(employee.salary || 0),
    0
  );

  const averageSalary = employees.length
    ? totalSalary / employees.length
    : 0;

  const recentEmployees = [...employees].slice(0, 5);

  const today = new Intl.DateTimeFormat('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  }).format(new Date());

  return (
    <div className="page-stack">

      <div className="sample-notice">
        <span className="sample-sparkle">✦</span>
        <span>
          {isSampleMode
            ? 'Preview mode · Sample employee data'
            : 'Live dashboard · Employee information is loaded from your backend API.'}
        </span>
      </div>

      {error && (
        <div className="api-error" role="alert">
          {error}
        </div>
      )}

      <PageHeading
        eyebrow={today}
        title={`${greeting}, Ajit`}
        description="Here is your current employee overview."
        action={
          <>
            <button
              className="button button-secondary"
              onClick={() => exportEmployees(employees)}
              disabled={loading}
            >
              <Download size={16} />
              Export report
            </button>

            <Link
              className="button button-primary"
              to="/employees/new"
            >
              <CirclePlus size={17} />
              Add employee
            </Link>
          </>
        }
      />

      <section className="metric-grid" aria-label="Employee overview">

        <LiveMetric
          label="Total employees"
          value={loading ? '...' : employees.length}
          icon={Users}
          tone="violet"
        />

        <LiveMetric
          label="Departments"
          value={loading ? '...' : departmentData.length}
          icon={BriefcaseBusiness}
          tone="peach"
        />

        <LiveMetric
          label="Total salary"
          value={loading ? '...' : formatAmount(totalSalary)}
          icon={Wallet}
          tone="mint"
        />

        <LiveMetric
          label="Average salary"
          value={loading ? '...' : formatAmount(averageSalary)}
          icon={Calculator}
          tone="blue"
        />

      </section>

      <section className="analytics-grid">

        <article className="panel growth-panel">
          <div className="panel-heading">
            <div>
              <div className="panel-kicker">EMPLOYEE OVERVIEW</div>
              <h2>Department distribution</h2>
              <p>Current employee distribution by department.</p>
            </div>
          </div>

          {loading ? (
            <div className="empty-row">Loading department data...</div>
          ) : departmentData.length ? (
            <>
              <div className="donut-wrap">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={departmentData}
                      dataKey="value"
                      nameKey="name"
                      innerRadius="68%"
                      outerRadius="88%"
                      paddingAngle={4}
                      stroke="none"
                      cornerRadius={5}
                    >
                      {departmentData.map((item) => (
                        <Cell key={item.name} fill={item.color} />
                      ))}
                    </Pie>

                    <Tooltip
                      formatter={(value, name) => [
                        `${value} employees`,
                        name,
                      ]}
                    />
                  </PieChart>
                </ResponsiveContainer>

                <div className="donut-center">
                  <strong>{employees.length}</strong>
                  <span>people</span>
                </div>
              </div>

              <div className="department-legend">
                {departmentData.map((item) => (
                  <div key={item.name}>
                    <span>
                      <i style={{ backgroundColor: item.color }} />
                      {item.name}
                    </span>
                    <strong>{item.value}</strong>
                  </div>
                ))}
              </div>
            </>
          ) : (
            <div className="empty-row">
              No department data available yet.
            </div>
          )}

          <Link className="panel-link" to="/departments">
            View departments <ArrowRight size={15} />
          </Link>
        </article>

        <article className="panel department-panel">
          <div className="panel-heading">
            <div>
              <div className="panel-kicker">PAYROLL OVERVIEW</div>
              <h2>Salary summary</h2>
              <p>Calculated from current employee records.</p>
            </div>
          </div>

          <div className="salary-summary">
            <div>
              <span>Total salary amount</span>
              <strong>{formatAmount(totalSalary)}</strong>
            </div>

            <div>
              <span>Average salary per employee</span>
              <strong>{formatAmount(averageSalary)}</strong>
            </div>

            <div>
              <span>Employee records</span>
              <strong>{employees.length}</strong>
            </div>
          </div>

          <div className="chart-footnote">
            Calculated using employee salary values from the API.
          </div>
        </article>

      </section>

      <section className="bottom-grid">

        <article className="panel recent-panel">
          <div className="panel-heading panel-heading-inline">
            <div>
              <div className="panel-kicker">YOUR TEAM</div>
              <h2>Recent employees</h2>
            </div>

            <Link className="text-link" to="/employees">
              View directory <ArrowRight size={15} />
            </Link>
          </div>

          <div className="recent-list">
            {loading ? (
              <div className="empty-row">Loading employees...</div>
            ) : recentEmployees.length ? (
              recentEmployees.map((person) => (
                <Link
                  className="recent-person"
                  to={`/employees/${person.id}`}
                  key={person.id}
                >
                  <Avatar employee={person} />

                  <span className="person-summary">
                    <strong>{person.name}</strong>
                    <small>{person.department}</small>
                  </span>

                  <span className="person-department">
                    {person.department}
                  </span>

                  <span className="person-status">
                    <StatusBadge status="API record" />
                  </span>

                  <span className="person-chevron">↗</span>
                </Link>
              ))
            ) : (
              <div className="empty-row">
                No employee records available.
              </div>
            )}
          </div>
        </article>

      </section>

    </div>
  );
}
