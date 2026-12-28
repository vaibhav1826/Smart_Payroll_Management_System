const Attendance = require('../models/Attendance');
const { success, fail, serverError } = require('../utils/response');

/** Normalize YYYY-MM-DD or Date input to UTC midnight */
function normalizeDate(input) {
    if (!input) return null;
    if (typeof input === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(input.trim())) {
        const [y, m, d] = input.trim().split('-').map(Number);
        return new Date(Date.UTC(y, m - 1, d, 0, 0, 0, 0));
    }
    const d = new Date(input);
    if (Number.isNaN(d.getTime())) return null;
    return new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate(), 0, 0, 0, 0));
}

/** Convert "HH:mm" or ISO date string into Date on the given attendance day, or null */
function parseCheckTime(val, dateObj) {
    if (!val || typeof val !== 'string' && !(val instanceof Date)) return null;
    if (val instanceof Date) return Number.isNaN(val.getTime()) ? null : val;
    const trimmed = val.trim();
    if (!trimmed) return null;
    const hm = trimmed.match(/^(\d{1,2}):(\d{2})$/);
    if (hm && dateObj) {
        const hours = Number(hm[1]);
        const mins = Number(hm[2]);
        const d = new Date(dateObj);
        d.setHours(hours, mins, 0, 0);
        return d;
    }
    const parsed = new Date(trimmed);
    return Number.isNaN(parsed.getTime()) ? null : parsed;
}

exports.list = async (req, res) => {
    try {
        const { employee, date, month, year, status } = req.query;
        const filter = {};
        if (employee) filter.employee = employee;
        if (status) filter.status = status;
        if (date) {
            const start = normalizeDate(date);
            if (start) {
                const end = new Date(start);
                end.setUTCHours(23, 59, 59, 999);
                filter.date = { $gte: start, $lte: end };
            }
        } else if (month && year) {
            const start = new Date(Date.UTC(Number(year), Number(month) - 1, 1, 0, 0, 0, 0));
            const end = new Date(Date.UTC(Number(year), Number(month), 0, 23, 59, 59, 999));
            filter.date = { $gte: start, $lte: end };
        }
        const records = await Attendance.find(filter)
            .populate('employee', 'name email department')
            .populate('shift', 'name startTime endTime')
            .populate('markedBy', 'name')
            .sort({ date: -1 });
        return success(res, { attendance: records });
    } catch (err) { return serverError(res, err); }
};

exports.mark = async (req, res) => {
    try {
        const { employee, date, status, checkIn, checkOut, shift, overtime, notes } = req.body;
        if (!employee || !date) return fail(res, 'Employee and date are required.');
        const dateObj = normalizeDate(date);
        if (!dateObj) return fail(res, 'Invalid date.');

        const normalizedShift = shift && shift !== '' ? shift : null;
        const parsedCheckIn = parseCheckTime(checkIn, dateObj);
        const parsedCheckOut = parseCheckTime(checkOut, dateObj);
        const parsedOvertime = Number(overtime) || 0;

        const existing = await Attendance.findOne({ employee, date: dateObj });
        if (existing) {
            Object.assign(existing, {
                status: status || existing.status,
                checkIn: parsedCheckIn,
                checkOut: parsedCheckOut,
                shift: normalizedShift,
                overtime: parsedOvertime,
                notes: notes ?? existing.notes,
                markedBy: req.user.userId,
            });
            await existing.save();
            return success(res, { attendance: existing }, 'Attendance updated.');
        }
        const record = await Attendance.create({
            employee,
            date: dateObj,
            status: status || 'present',
            checkIn: parsedCheckIn,
            checkOut: parsedCheckOut,
            shift: normalizedShift,
            overtime: parsedOvertime,
            notes: notes || '',
            markedBy: req.user.userId,
        });
        return success(res, { attendance: record }, 'Attendance marked.', 201);
    } catch (err) {
        if (err.code === 11000) return fail(res, 'Attendance already marked for this date.', 409);
        return serverError(res, err);
    }
};

exports.bulkMark = async (req, res) => {
    try {
        const { entries } = req.body; // [{ employee, date, status, checkIn, checkOut }]
        if (!Array.isArray(entries) || entries.length === 0) return fail(res, 'Entries array is required.');
        const results = [];
        for (const entry of entries) {
            const dateObj = normalizeDate(entry.date);
            if (!dateObj) continue;
            const record = await Attendance.findOneAndUpdate(
                { employee: entry.employee, date: dateObj },
                {
                    status: entry.status || 'present',
                    checkIn: parseCheckTime(entry.checkIn, dateObj),
                    checkOut: parseCheckTime(entry.checkOut, dateObj),
                    overtime: Number(entry.overtime) || 0,
                    markedBy: req.user.userId,
                },
                { upsert: true, new: true, runValidators: true }
            );
            results.push(record);
        }
        return success(res, { attendance: results, count: results.length }, `${results.length} records processed.`);
    } catch (err) { return serverError(res, err); }
};

exports.remove = async (req, res) => {
    try {
        const record = await Attendance.findByIdAndDelete(req.params.id);
        if (!record) return fail(res, 'Record not found.', 404);
        return success(res, {}, 'Attendance record deleted.');
    } catch (err) { return serverError(res, err); }
};
