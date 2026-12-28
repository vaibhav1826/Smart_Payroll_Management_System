import React, { useState } from 'react';
import { useFetch } from '../../../controllers/hooks/useFetch';
import { api } from '../../../models/api';
import DataTable from '../../components/DataTable';
import Modal from '../../components/Modal';
import FormField from '../../components/FormField';
import ConfirmDialog from '../../components/ConfirmDialog';
import { useAuth } from '../../../controllers/context/AuthContext';
import toast from 'react-hot-toast';

const EMPTY = { user: '', department: '' };

export default function SupervisorList() {
    const { user: authUser } = useAuth();
    const { data, loading, refresh } = useFetch('/supervisors');
    const { data: usersData } = useFetch('/auth/users', { role: 'supervisor' });
    const { data: deptData } = useFetch('/departments');
    const { data: empData } = useFetch('/employees');

    const supervisors = data?.supervisors || [];
    const supervisorUsers = usersData?.users || [];
    const departments = deptData?.departments || [];
    const employees = empData?.employees || [];

    const [modal, setModal] = useState(false);
    const [form, setForm] = useState(EMPTY);
    const [editing, setEditing] = useState(null);
    const [assigning, setAssigning] = useState(null);
    const [selectedEmployees, setSelectedEmployees] = useState([]);
    const [deleting, setDeleting] = useState(null);
    const [saving, setSaving] = useState(false);

    const openCreate = () => { setForm(EMPTY); setEditing(null); setModal(true); };
    const openEdit = (row) => {
        setForm({ user: row.user?._id || row.user || '', department: row.department || '' });
        setEditing(row._id);
        setModal(true);
    };
    const openAssign = (row) => {
        setAssigning(row);
        setSelectedEmployees((row.employees || []).map(e => e._id || e));
    };

    const onSave = async (e) => {
        e.preventDefault();
        setSaving(true);
        try {
            if (editing) {
                await api.put(`/supervisors/${editing}`, { department: form.department });
                toast.success('Supervisor updated.');
            } else {
                await api.post('/supervisors', form);
                toast.success('Supervisor added.');
            }
            setModal(false);
            refresh();
        } catch (err) {
            toast.error(err.message);
        } finally {
            setSaving(false);
        }
    };

    const onAssignSave = async (e) => {
        e.preventDefault();
        setSaving(true);
        try {
            await api.put(`/supervisors/${assigning._id}/assign-employees`, { employeeIds: selectedEmployees });
            toast.success('Team employees assigned.');
            setAssigning(null);
            refresh();
        } catch (err) {
            toast.error(err.message);
        } finally {
            setSaving(false);
        }
    };

    const onDelete = async () => {
        setSaving(true);
        try {
            await api.delete(`/supervisors/${deleting}`);
            toast.success('Supervisor removed.');
            setDeleting(null);
            refresh();
        } catch (err) {
            toast.error(err.message);
        } finally {
            setSaving(false);
        }
    };

    const toggleEmployee = (id) => {
        setSelectedEmployees(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]);
    };

    const cols = [
        { key: 'user', label: 'Supervisor', render: r => r.user?.name || '—' },
        { key: 'email', label: 'Email', render: r => r.user?.email || '—' },
        { key: 'department', label: 'Department', render: r => r.department || '—' },
        { key: 'employees', label: 'Assigned Staff', render: r => <strong>{r.employees?.length || 0}</strong> },
        {
            key: 'actions', label: '', sortable: false, render: r => (
                <div style={{ display: 'flex', gap: 6 }}>
                    <button className="btn btn-sm btn-ghost" onClick={() => openAssign(r)}>Assign Team</button>
                    <button className="btn btn-sm btn-ghost" onClick={() => openEdit(r)}>Edit</button>
                    {authUser?.role === 'admin' && (
                        <button className="btn btn-sm btn-danger" onClick={() => setDeleting(r._id)}>Delete</button>
                    )}
                </div>
            )
        },
    ];

    return (
        <div>
            <div className="page-header">
                <div>
                    <h1 className="page-title">Supervisors</h1>
                    <p className="page-subtitle">Manage site supervisors and team assignments</p>
                </div>
                <button className="btn btn-primary" onClick={openCreate}>+ Add Supervisor</button>
            </div>

            <div className="card">
                <DataTable columns={cols} data={supervisors} loading={loading} searchable emptyText="No supervisors configured." />
            </div>

            {modal && (
                <Modal title={editing ? 'Edit Supervisor' : 'Add Supervisor'} onClose={() => setModal(false)} size="md">
                    <form onSubmit={onSave}>
                        <div className="form-grid">
                            {!editing && (
                                <FormField
                                    label="Supervisor User" name="user" type="select"
                                    value={form.user} onChange={e => setForm(p => ({ ...p, user: e.target.value }))} required
                                    options={supervisorUsers.map(u => ({ value: u._id, label: `${u.name} (${u.email})` }))}
                                />
                            )}
                            <FormField
                                label="Department" name="department" type="select"
                                value={form.department} onChange={e => setForm(p => ({ ...p, department: e.target.value }))}
                                options={departments.map(d => ({ value: d.name, label: d.name }))}
                            />
                        </div>
                        <div className="form-actions" style={{ marginTop: 16 }}>
                            <button type="button" className="btn btn-ghost" onClick={() => setModal(false)}>Cancel</button>
                            <button type="submit" className="btn btn-primary" disabled={saving}>{saving ? 'Saving…' : 'Save'}</button>
                        </div>
                    </form>
                </Modal>
            )}

            {assigning && (
                <Modal title={`Assign Team — ${assigning.user?.name || 'Supervisor'}`} onClose={() => setAssigning(null)} size="md">
                    <form onSubmit={onAssignSave}>
                        <div style={{ maxHeight: 300, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 8 }}>
                            {employees.map(emp => (
                                <label key={emp._id} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '6px 8px', borderRadius: 6, background: 'var(--bg-subtle, #f8fafc)', cursor: 'pointer' }}>
                                    <input
                                        type="checkbox"
                                        checked={selectedEmployees.includes(emp._id)}
                                        onChange={() => toggleEmployee(emp._id)}
                                    />
                                    <span><strong>{emp.name}</strong> <span className="text-muted text-sm">({emp.department || 'General'})</span></span>
                                </label>
                            ))}
                        </div>
                        <div className="form-actions" style={{ marginTop: 16 }}>
                            <button type="button" className="btn btn-ghost" onClick={() => setAssigning(null)}>Cancel</button>
                            <button type="submit" className="btn btn-primary" disabled={saving}>{saving ? 'Saving…' : 'Save Team'}</button>
                        </div>
                    </form>
                </Modal>
            )}

            {deleting && <ConfirmDialog message="Delete this supervisor record?" onConfirm={onDelete} onCancel={() => setDeleting(null)} loading={saving} />}
        </div>
    );
}
