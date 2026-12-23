import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, BriefcaseBusiness, CalendarDays, Mail, MapPin, Pencil, Wallet } from 'lucide-react';
import { useEmployees } from '../context/EmployeeContext';
import { Avatar, EmptyState, PageHeading, SampleNotice, StatusBadge } from '../components/UI';
import { employeeService, isSampleMode } from '../services/employeeService';

const money = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0,
});

export default function EmployeeProfile() {
  const { id } = useParams();
  const { employees } = useEmployees();
  const [employee, setEmployee] = useState(() => employees.find((person) => String(person.id) === String(id)) || null);
  const [loading, setLoading] = useState(!employee);
  const [error, setError] = useState('');

  useEffect(() => {
    const fromList = employees.find((person) => String(person.id) === String(id));
    if (fromList) {
      setEmployee(fromList);
      setLoading(false);
      setError('');
      return;
    }
    setEmployee(null);
    setError('');
    setLoading(true);
    if (isSampleMode) {
      setLoading(false);
      return;
    }
    let active = true;
    employeeService.get(id).then((person) => {
      if (active) setEmployee(person);
    }).catch((loadError) => {
      console.error('Unable to load employee profile.', loadError);
      if (active) setError(loadError.response?.data?.message || 'Could not load this employee profile.');
    }).finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [employees, id]);

  return (
    <div className="page-stack">
      {isSampleMode && <SampleNotice>Sample employee profile · Details are illustrative and are not real employee records.</SampleNotice>}
      <PageHeading eyebrow="YOUR TEAM" title="Employee profile" description="A little more about the people who make it happen." action={<Link className="back-link" to="/employees"><ArrowLeft size={16} />Back to directory</Link>} />
      {error && <div className="api-error" role="alert">{error}</div>}
      {loading ? <div className="panel loading-panel">Loading profile…</div> : !employee ? <div className="panel"><EmptyState title="We couldn’t find this person" description="They may have moved on, or this profile link may be out of date." action={<Link className="button button-secondary" to="/employees">Return to directory</Link>} /></div> : <>
        <section className="profile-hero panel">
          <div className="profile-main"><Avatar employee={employee} size="xl" /><div><div className="profile-kicker">{employee.department}</div><h2>{employee.name}</h2><p>{employee.role || 'Team member'}</p><div className="profile-status">{employee.status && <StatusBadge status={employee.status} />}<span className="profile-id">ID #{employee.id}</span></div></div></div>
          <Link className="button button-secondary" to={`/employees/${employee.id}/edit`}><Pencil size={15} />Edit profile</Link>
        </section>
        <div className="profile-grid">
          <section className="panel profile-details"><div className="panel-heading"><div><div className="panel-kicker">THE ESSENTIALS</div><h2>About {employee.name.split(' ')[0]}</h2></div></div>
            <Detail icon={Mail} label="Work email" value={employee.email} />
            <Detail icon={BriefcaseBusiness} label="Department" value={employee.department} />
            <Detail icon={Wallet} label="Annual salary" value={employee.salary == null ? 'Not provided' : money.format(Number(employee.salary))} />
            {isSampleMode && <Detail icon={MapPin} label="Location" value={employee.location || 'Remote'} />}
            {isSampleMode && <Detail icon={CalendarDays} label="Start date" value={employee.joined || 'Not provided'} />}
          </section>
          <section className="panel profile-welcome"><div className="welcome-orbit"><span /><i /></div><div className="panel-kicker">A LITTLE APPRECIATION</div><h2>Good people<br />make great things.</h2><p>Here’s to the curious minds, kind collaborators, and quiet achievers who make this team what it is.</p><div className="welcome-foot">✦ &nbsp; Better, together</div></section>
        </div>
      </>}
    </div>
  );
}

function Detail({ icon: Icon, label, value }) {
  return <div className="profile-detail"><span className="detail-icon"><Icon size={16} /></span><span><small>{label}</small><strong>{value}</strong></span></div>;
}
