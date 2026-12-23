import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Check, ChevronDown, UserRound } from 'lucide-react';
import { useEmployees } from '../context/EmployeeContext';
import { Avatar, PageHeading, SampleNotice } from '../components/UI';
import { employeeService, isSampleMode } from '../services/employeeService';

const emptyForm = { name: '', email: '', department: '', salary: '', role: '', location: '' };

export default function EmployeeForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { employees, createEmployee, updateEmployee } = useEmployees();
  const editing = Boolean(id);
  const [form, setForm] = useState(emptyForm);
  const [loading, setLoading] = useState(editing);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!editing) return;
    let active = true;
    const existing = employees.find((person) => String(person.id) === String(id));
    const loadEmployee = async () => {
      try {
        const person = existing || await employeeService.get(id);
        if (active) setForm({ name: person.name || '', email: person.email || '', department: person.department || '', salary: person.salary ?? '', role: person.role || '', location: person.location || '' });
      } catch (loadError) {
        console.error('Unable to load employee for editing.', loadError);
        if (active) setError(loadError.response?.data?.message || 'Could not load this employee. Please return to the directory and try again.');
      } finally {
        if (active) setLoading(false);
      }
    };
    loadEmployee();
    return () => { active = false; };
  }, [editing, employees, id]);

  const updateField = (event) => {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  };

  const submit = async (event) => {
    event.preventDefault();
    setError('');
    setSaving(true);
    const payload = {
      name: form.name.trim(),
      email: form.email.trim(),
      department: form.department.trim(),
      salary: Number(form.salary),
      ...(isSampleMode ? { role: form.role.trim() || 'Team member', location: form.location.trim() || 'Remote' } : {}),
    };
    try {
      const saved = editing ? await updateEmployee(id, payload) : await createEmployee(payload);
      navigate(`/employees/${saved.id}`);
    } catch (saveError) {
      console.error('Unable to save employee.', saveError);
      const validationErrors = saveError.response?.data?.validationErrors;
      setError(validationErrors ? Object.values(validationErrors).join(' ') : saveError.response?.data?.message || 'We couldn’t save those changes. Please check the details and try again.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="page-stack">
      {isSampleMode && <SampleNotice>Sample employee preview · This form is not connected to a live HR system.</SampleNotice>}
      <PageHeading eyebrow={editing ? 'TEAM DIRECTORY' : 'GROWING TOGETHER'} title={editing ? 'Edit employee' : 'Add a teammate'} description={editing ? 'Keep their details up to date.' : 'Every great team starts with a great welcome.'} action={<Link className="back-link" to="/employees"><ArrowLeft size={16} />Back to directory</Link>} />
      {loading ? <div className="panel loading-panel">Loading employee details…</div> : <form className="employee-form panel" onSubmit={submit}>
        <div className="form-intro"><div className="form-avatar"><UserRound size={23} /></div><div><h2>{editing ? 'A few details' : 'Let’s get to know them'}</h2><p>We’ll keep their information safe and sound.</p></div></div>
        {error && <div className="form-error" role="alert">{error}</div>}
        <div className="form-section-label">PERSONAL INFORMATION</div>
        <div className="form-grid">
          <label className="form-field"><span>Full name <b>*</b></span><input name="name" value={form.name} onChange={updateField} placeholder="e.g. Jamie Parker" required minLength="2" maxLength="100" autoComplete="name" /></label>
          <label className="form-field"><span>Work email <b>*</b></span><input name="email" type="email" value={form.email} onChange={updateField} placeholder="jamie@company.com" required maxLength="150" autoComplete="email" /></label>
          <label className="form-field"><span>Department <b>*</b></span><div className="input-select"><select name="department" value={form.department} onChange={updateField} required><option value="" disabled>Select a department</option>{['Engineering', 'Design', 'Marketing', 'Product', 'People', 'Finance', 'Operations'].map((name) => <option key={name}>{name}</option>)}</select><ChevronDown size={16} /></div></label>
          <label className="form-field"> <span>Annual salary (INR) <b>*</b></span> <div className="salary-input"><span>₹</span><input name="salary" type="number" value={form.salary} onChange={updateField} placeholder="80,000" required min="0.01" step="0.01" /></div></label>
          {isSampleMode && <>
            <label className="form-field"><span>Job title</span><input name="role" value={form.role} onChange={updateField} placeholder="e.g. Product Designer" /></label>
            <label className="form-field"><span>Location</span><input name="location" value={form.location} onChange={updateField} placeholder="e.g. New York or Remote" /></label>
          </>}
        </div>
        <div className="form-note"><span>✦</span><p>Employee profiles are only visible to your workspace administrators and People team.</p></div>
        <div className="form-actions"><Link className="button button-secondary" to="/employees">Cancel</Link><button type="submit" className="button button-primary" disabled={saving}>{saving ? 'Saving…' : <><Check size={16} />{editing ? 'Save changes' : 'Add employee'}</>}</button></div>
      </form>}
    </div>
  );
}
