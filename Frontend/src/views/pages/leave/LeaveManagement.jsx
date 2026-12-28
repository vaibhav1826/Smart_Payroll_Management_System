import React, { useState, useMemo } from 'react';
import { useLocation } from 'react-router-dom';
import { useFetch } from '../../../controllers/hooks/useFetch';
import { useAuth } from '../../../controllers/context/AuthContext';
import { api } from '../../../models/api';
import DataTable from '../../components/DataTable';
import Modal from '../../components/Modal';
import FormField from '../../components/FormField';
import StatusBadge from '../../components/StatusBadge';
import ConfirmDialog from '../../components/ConfirmDialog';
import { formatDate } from '../../../utils/formatters';
import toast from 'react-hot-toast';

const EMPTY = { employee: '', type: 'casual', startDate: '', endDate: '', days: 1, reason: '' };

export default function LeaveManagement() {
    const { user } = useAuth();
    const location = useLocation();
    const isApprovalView = location.pathname.includes('/approval');
    const canApprove = ['admin', 'manager', 'supervisor'].includes(user?.role);

    const [statusFilter, setStatusFilter] = useState(isApprovalView ? 'pending' : '');
    const { data, loading, refresh } = useFetch('/leaves', statusFilter ? { status: statusFilter } : {});
    const { data: empData } = useFetch('/employees');

    const leaves = data?.leaves || [];
    const employees = empData?.employees || [];
    const myEmployee = useMemo(() => employees.find(e => e.email === user?.email), [employees, user]);

    const [modal, setModal] = useState(false);
    const [form, setForm] = useState(EMPTY);
    const [saving, setSaving] = useState(false);
    const [rejectingId, setRejectingId] = useState(null);
    const [rejectReason, setRejectReason] = useState('');
    const [deleting, setDeleting] = useState(null);

    const openApply = () => {
        setForm({
            ...EMPTY,
            employee: myEmployee?._id || '',
        });
        setModal(true);
    };

    const onChange = (e) => {
        const { name, value } = e.target;
        setForm(p => {
            const next = { ...p, [name]: value };
            if ((name === 'startDate' || name === 'endDate') && next.startDate && next.endDate) {
                const diff = Math.round((new Date(next.endDate) - new Date(next.startDate)) / (1000 * 60 * 60 * 24)) + 1;
                if (diff > 0) next.days = diff;
            }
            return next;
        });
    };

    const onApply = async (e) => {
        e.preventDefault();
        setSaving(true);
        try {
            await api.post('/leaves', { ...form, days: Number(form.days) || 1 });
            toast.success('Leave application submitted.');
            setModal(false);
            refresh();
        } catch (err) {
            toast.error(err.message);
        } finally {
            setSaving(false);
        }
    };

    const onApprove = async (id) => {
        try {
            await api.put(`/leaves/${id}/approve`, {});
            toast.success('Leave approved.');
            refresh();
        } catch (err) {
            toast.error(err.message);
        }
    };

    const onReject = async (e) => {
        e.preventDefault();
        setSaving(true);
        try {
            await api.put(`/leaves/${rejectingId}/reject`, { reason: rejectReason });
            toast.success('Leave rejected.');
            setRejectingId(null);
            setRejectReason('');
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
            await api.delete(`/leaves/${deleting}`);
            toast.success('Leave record deleted.');
            setDeleting(null);
            refresh();
        } catch (err) {
            toast.error(err.message);
        } finally {
            setSaving(false);
        }
    };

    const visibleLeaves = useMemo(() => {
        if (user?.role === 'employee' && myEmployee) {
            return leaves.filter(l => (l.employee?._id || l.employee) === myEmployee._id);
        }
        return leaves;
    }, [leaves, user, myEmployee]);

    const cols = [
        { key: 'employee', label: 'Employee', render: r => r.employee?.name || '—' },
        { key: 'type', label: 'Type', render: r => <span style={{ textTransform: 'capitalize' }}>{r.type}</span> },
        { key: 'startDate', label: 'From', render: r => formatDate(r.startDate) },
        { key: 'endDate', label: 'To', render: r => formatDate(r.endDate) },
        { key: 'days', label: 'Days', render: r => <strong>{r.days}</strong> },
        { key: 'reason', label: 'Reason', render: r => <span className="text-muted text-sm">{r.reason || '—'}</span> },
        { key: 'status', label: 'Status', render: r => <StatusBadge value={r.status} /> },
        {
            key: 'actions', label: '', sortable: false, render: r => (
                <div style={{ display: 'flex', gap: 6 }}>
                    {canApprove && r.status === 'pending' && (
                        <>
                            <button className="btn btn-sm btn-primary" onClick={() => onApprove(r._id)}>Approve</button>
                            <button className="btn btn-sm btn-danger" onClick={() => { setRejectingId(r._id); setRejectReason(''); }}>Reject</button>
                        </>
                    )}
                    {user?.role === 'admin' && (
                        <button className="btn btn-sm btn-ghost" style={{ color: 'var(--danger)' }} onClick={() => setDeleting(r._id)}>Delete</button>
                    )}
                </div>
            )
        },
    ];

    return (
        <div>
            <div className="page-header">
                <div>
                    <h1 className="page-title">{isApprovalView ? 'Leave Approvals' : 'Leave Applications'}</h1>
                    <p className="page-subtitle">Manage employee leave requests and approvals</p>
                </div>
                <button className="btn btn-primary" onClick={openApply}>+ Apply for Leave</button>
            </div>

            <div className="card" style={{ marginBottom: 16 }}>
                <div style={{ display: 'flex', gap: 12, alignItems: 'center', flexWrap: 'wrap' }}>
                    <label className="form-label">Status:</label>
                    <select className="form-input" style={{ width: 160 }} value={statusFilter} onChange={e => setStatusFilter(e.target.value)}>
                        <option value="">All statuses</option>
                        <option value="pending">Pending</option>
                        <option value="approved">Approved</option>
                        <option value="rejected">Rejected</option>
                    </select>
                </div>
            </div>

            <div className="card">
                <DataTable columns={cols} data={visibleLeaves} loading={loading} emptyText="No leave records found." />
            </div>

            {modal && (
                <Modal title="Apply for Leave" onClose={() => setModal(false)} size="md">
                    <form onSubmit={onApply}>
                        <div className="form-grid">
                            <FormField
                                label="Employee" name="employee" type="select"
                                value={form.employee} onChange={onChange} required
                                disabled={user?.role === 'employee' && Boolean(myEmployee)}
                                options={employees.map(e => ({ value: e._id, label: `${e.name} (${e.department || 'General'})` }))}
                            />
                            <FormField
                                label="Leave Type" name="type" type="select"
                                value={form.type} onChange={onChange} required
                                options={[
                                    { value: 'casual', label: 'Casual Leave' },
                                    { value: 'sick', label: 'Sick Leave' },
                                    { value: 'earned', label: 'Earned Leave' },
                                    { value: 'unpaid', label: 'Unpaid Leave' },
                                ]}
                            />
                            <FormField label="Start Date" name="startDate" type="date" value={form.startDate} onChange={onChange} required />
                            <FormField label="End Date" name="endDate" type="date" value={form.endDate} onChange={onChange} required />
                            <FormField label="Total Days" name="days" type="number" value={form.days} onChange={onChange} required />
                        </div>
                        <FormField label="Reason" name="reason" type="textarea" value={form.reason} onChange={onChange} rows={3} />
                        <div className="form-actions" style={{ marginTop: 16 }}>
                            <button type="button" className="btn btn-ghost" onClick={() => setModal(false)}>Cancel</button>
                            <button type="submit" className="btn btn-primary" disabled={saving}>{saving ? 'Submitting…' : 'Submit'}</button>
                        </div>
                    </form>
                </Modal>
            )}

            {rejectingId && (
                <Modal title="Reject Leave Request" onClose={() => setRejectingId(null)} size="sm">
                    <form onSubmit={onReject}>
                        <FormField label="Rejection Reason" name="rejectReason" type="textarea" value={rejectReason} onChange={e => setRejectReason(e.target.value)} rows={3} placeholder="Optional reason..." />
                        <div className="form-actions" style={{ marginTop: 16 }}>
                            <button type="button" className="btn btn-ghost" onClick={() => setRejectingId(null)}>Cancel</button>
                            <button type="submit" className="btn btn-danger" disabled={saving}>{saving ? 'Rejecting…' : 'Confirm Reject'}</button>
                        </div>
                    </form>
                </Modal>
            )}

            {deleting && <ConfirmDialog message="Delete this leave record?" onConfirm={onDelete} onCancel={() => setDeleting(null)} loading={saving} />}
        </div>
    );
}
