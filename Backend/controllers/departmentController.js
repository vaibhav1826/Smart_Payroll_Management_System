const Department = require('../models/Department');
const Employee = require('../models/Employee');
const { escapeRegex } = require('../utils/validators');

exports.getDepartments = async (req, res) => {
    try {
        const departments = await Department.find().populate('headOfDepartment', 'name email');

        const departmentsWithCounts = await Promise.all(departments.map(async (dept) => {
            const count = await Employee.countDocuments({ department: dept.name, status: 'active' });
            return {
                ...dept.toObject(),
                employeeCount: count
            };
        }));

        res.json({ ok: true, departments: departmentsWithCounts });
    } catch (error) {
        res.status(500).json({ ok: false, message: error.message, error: error.message });
    }
};

exports.getDepartmentEmployees = async (req, res) => {
    try {
        const department = await Department.findById(req.params.id);
        if (!department) return res.status(404).json({ ok: false, message: 'Department not found', error: 'Department not found' });

        const employees = await Employee.find({ department: department.name })
            .select('name email designation branch employmentType status')
            .sort({ name: 1 });

        res.json({ ok: true, departmentName: department.name, employees });
    } catch (err) {
        res.status(500).json({ ok: false, message: err.message, error: err.message });
    }
};

exports.createDepartment = async (req, res) => {
    try {
        const { name, description, headOfDepartment } = req.body;
        const cleanName = typeof name === 'string' ? name.trim() : '';
        if (!cleanName) return res.status(400).json({ ok: false, message: 'Department name is required.', error: 'Department name is required.' });

        const exists = await Department.findOne({ name: new RegExp('^' + escapeRegex(cleanName) + '$', 'i') });
        if (exists) return res.status(400).json({ ok: false, message: 'Department name already exists.', error: 'Department name already exists.' });

        const dept = await Department.create({
            name: cleanName,
            description: description || '',
            headOfDepartment: headOfDepartment || null
        });
        res.status(201).json({ ok: true, department: dept });
    } catch (error) {
        res.status(500).json({ ok: false, message: error.message, error: error.message });
    }
};

exports.updateDepartment = async (req, res) => {
    try {
        const oldDept = await Department.findById(req.params.id);
        if (!oldDept) return res.status(404).json({ ok: false, message: 'Department not found', error: 'Not found' });

        const { name, description, headOfDepartment } = req.body;
        const cleanName = typeof name === 'string' ? name.trim() : oldDept.name;
        if (!cleanName) return res.status(400).json({ ok: false, message: 'Department name is required.', error: 'Department name is required.' });

        if (cleanName !== oldDept.name) {
            const exists = await Department.findOne({ name: new RegExp('^' + escapeRegex(cleanName) + '$', 'i') });
            if (exists && exists._id.toString() !== oldDept._id.toString()) {
                return res.status(400).json({ ok: false, message: 'Department name already exists.', error: 'Department name already exists.' });
            }
            await Employee.updateMany({ department: oldDept.name }, { department: cleanName });
        }

        const dept = await Department.findByIdAndUpdate(
            req.params.id,
            { name: cleanName, description: description ?? oldDept.description, headOfDepartment: headOfDepartment || null },
            { new: true, runValidators: true }
        );
        res.json({ ok: true, department: dept });
    } catch (error) {
        res.status(500).json({ ok: false, message: error.message, error: error.message });
    }
};

exports.deleteDepartment = async (req, res) => {
    try {
        const dept = await Department.findById(req.params.id);
        if (!dept) return res.status(404).json({ ok: false, message: 'Department not found', error: 'Not found' });

        await Employee.updateMany({ department: dept.name }, { department: '' });

        await Department.findByIdAndDelete(req.params.id);
        res.json({ ok: true, message: 'Deleted and employees unassigned' });
    } catch (error) {
        res.status(500).json({ ok: false, message: error.message, error: error.message });
    }
};
