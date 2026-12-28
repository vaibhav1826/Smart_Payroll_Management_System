const path = require('path');
const mongoose = require('mongoose');
require('dotenv').config({ path: path.resolve(__dirname, '.env') });

const User = require('./models/User');
const Employee = require('./models/Employee');
const Department = require('./models/Department');
const Shift = require('./models/Shift');
const Attendance = require('./models/Attendance');
const Payroll = require('./models/Payroll');
const Leave = require('./models/Leave');
const SalaryStructure = require('./models/SalaryStructure');
const Supervisor = require('./models/Supervisor');
const Notification = require('./models/Notification');

const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/shiv_enterprises';

const DEPARTMENTS_DATA = [
  { name: 'Human Resources', description: 'Manages employee relations, recruitment, and HR policies.' },
  { name: 'Engineering & IT', description: 'Handles software development, infrastructure, and IT support.' },
  { name: 'Finance & Payroll', description: 'Oversees company accounting, tax compliance, and payroll.' },
  { name: 'Operations', description: 'Manages day-to-day business processes and logistics.' },
  { name: 'Quality Assurance', description: 'Ensures quality control across products and services.' },
  { name: 'Sales & Marketing', description: 'Drives client acquisition, branding, and business growth.' },
];

const SHIFTS_DATA = [
  { name: 'General Shift', startTime: '09:00', endTime: '17:00', breakDuration: 60, requiredEmployees: 40, isActive: true },
  { name: 'Morning Shift', startTime: '07:00', endTime: '15:00', breakDuration: 45, requiredEmployees: 25, isActive: true },
  { name: 'Evening Shift', startTime: '15:00', endTime: '23:00', breakDuration: 45, requiredEmployees: 20, isActive: true },
  { name: 'Night Shift', startTime: '23:00', endTime: '07:00', breakDuration: 60, requiredEmployees: 15, isActive: true },
];

const SALARY_STRUCTURES_DATA = [
  { designation: 'Software Engineer', basicPercent: 50, hraPercent: 25, daPercent: 15, pfPercent: 12, otherAllowances: 3000 },
  { designation: 'Operations Executive', basicPercent: 50, hraPercent: 20, daPercent: 10, pfPercent: 12, otherAllowances: 2000 },
  { designation: 'QA Analyst', basicPercent: 50, hraPercent: 20, daPercent: 15, pfPercent: 12, otherAllowances: 2500 },
  { designation: 'HR Specialist', basicPercent: 50, hraPercent: 25, daPercent: 10, pfPercent: 12, otherAllowances: 2000 },
  { designation: 'Finance Analyst', basicPercent: 50, hraPercent: 25, daPercent: 15, pfPercent: 12, otherAllowances: 2500 },
  { designation: 'Site Supervisor', basicPercent: 55, hraPercent: 20, daPercent: 10, pfPercent: 12, otherAllowances: 3500 },
];

const FIRST_NAMES_MALE = [
  'Aarav', 'Rohan', 'Vikram', 'Karan', 'Aditya', 'Manish', 'Siddharth', 'Rahul', 'Arjun', 'Vivaan',
  'Kabir', 'Ishaan', 'Dev', 'Nikhil', 'Pranav', 'Harsh', 'Gaurav', 'Deepak', 'Suresh', 'Rajesh',
  'Amit', 'Ankit', 'Varun', 'Tarun', 'Yash', 'Akash', 'Rishabh', 'Tushar', 'Pankaj', 'Mohit',
  'Kunal', 'Shubham', 'Abhishek', 'Neeraj', 'Naveen', 'Dinesh', 'Mahesh', 'Ramesh', 'Ashish', 'Alok',
  'Saurabh', 'Sumit', 'Hemant', 'Lokesh', 'Vikas', 'Prakash', 'Santosh', 'Manoj', 'Rakesh', 'Arvind',
];

const FIRST_NAMES_FEMALE = [
  'Priya', 'Ananya', 'Sneha', 'Neha', 'Pooja', 'Kavita', 'Divya', 'Meera', 'Riya', 'Aishwarya',
  'Shruti', 'Nidhi', 'Swati', 'Komal', 'Anjali', 'Bhavna', 'Tanvi', 'Simran', 'Kriti', 'Aditi',
  'Nandini', 'Sakshi', 'Radhika', 'Rashmi', 'Shreya', 'Pallavi', 'Sonal', 'Garima', 'Mansi', 'Deepika',
  'Jyoti', 'Rekha', 'Sunita', 'Archana', 'Vandana', 'Preeti', 'Monika', 'Kajal', 'Payal', 'Smita',
  'Ritu', 'Sapna', 'Nisha', 'Vidya', 'Lakshmi', 'Geeta', 'Aarti', 'Kiran', 'Madhu', 'Tanya',
];

const LAST_NAMES = [
  'Sharma', 'Verma', 'Gupta', 'Iyer', 'Singh', 'Kulkarni', 'Mehta', 'Nair', 'Deshmukh', 'Reddy',
  'Joshi', 'Patel', 'Rao', 'Agarwal', 'Saxena', 'Bhatt', 'Tiwari', 'Mishra', 'Pandey', 'Chauhan',
  'Kapoor', 'Malhotra', 'Bansal', 'Jain', 'Sinha', 'Chatterjee', 'Mukherjee', 'Das', 'Menon', 'Pillai',
  'Kaur', 'Gill', 'Thakur', 'Yadav', 'Choudhary', 'Goyal', 'Khanna', 'Bhatia', 'Sethi', 'Dubey',
];

const DEPT_ROLES = [
  { department: 'Engineering & IT', designations: ['Software Engineer', 'Senior Software Engineer', 'Frontend Developer', 'DevOps Engineer', 'UI/UX Designer', 'System Administrator'], salaryRange: [55000, 115000] },
  { department: 'Human Resources', designations: ['HR Manager', 'Talent Acquisition Specialist', 'HR Executive', 'HR Specialist'], salaryRange: [45000, 80000] },
  { department: 'Finance & Payroll', designations: ['Finance Lead', 'Payroll Specialist', 'Accounts Executive', 'Finance Analyst'], salaryRange: [48000, 95000] },
  { department: 'Operations', designations: ['Operations Lead', 'Logistics Supervisor', 'Operations Executive', 'Site Coordinator', 'Shift Incharge'], salaryRange: [38000, 85000] },
  { department: 'Quality Assurance', designations: ['QA Automation Lead', 'QA Analyst', 'Quality Inspector', 'Test Engineer'], salaryRange: [45000, 78000] },
  { department: 'Sales & Marketing', designations: ['Business Development Manager', 'Marketing Executive', 'Client Relations Officer', 'Field Executive'], salaryRange: [42000, 88000] },
];

const LOCATIONS = [
  { branch: 'Headquarters', location: 'Mumbai', state: 'MH' },
  { branch: 'Regional Office', location: 'Rudrapur', state: 'UK' },
  { branch: 'Branch Office', location: 'Pune', state: 'MH' },
  { branch: 'Branch Office', location: 'Delhi', state: 'DL' },
  { branch: 'Branch Office', location: 'Ahmedabad', state: 'GJ' },
  { branch: 'Branch Office', location: 'Bengaluru', state: 'KA' },
];

const BANKS = [
  { bankName: 'HDFC Bank', prefix: 'HDFC000' },
  { bankName: 'ICICI Bank', prefix: 'ICIC000' },
  { bankName: 'State Bank of India', prefix: 'SBIN000' },
  { bankName: 'Axis Bank', prefix: 'UTIB000' },
  { bankName: 'Kotak Mahindra Bank', prefix: 'KKBK000' },
];

const BLOOD_GROUPS = ['A+', 'A-', 'B+', 'B-', 'O+', 'O-', 'AB+', 'AB-'];

function build100Employees(demoUserId) {
  const employees = [];
  for (let i = 0; i < 100; i++) {
    const isFemale = i % 2 === 1;
    const firstName = isFemale
      ? FIRST_NAMES_FEMALE[Math.floor(i / 2) % FIRST_NAMES_FEMALE.length]
      : FIRST_NAMES_MALE[Math.floor(i / 2) % FIRST_NAMES_MALE.length];
    const lastName = LAST_NAMES[(i * 7 + 3) % LAST_NAMES.length];
    const name = `${firstName} ${lastName}`;
    const empNum = String(i + 1).padStart(3, '0');
    const email = `${firstName.toLowerCase()}.${lastName.toLowerCase()}.${empNum}@shiventerprises.com`;

    const deptInfo = DEPT_ROLES[i % DEPT_ROLES.length];
    const designation = deptInfo.designations[i % deptInfo.designations.length];
    const [minSal, maxSal] = deptInfo.salaryRange;
    const salary = Math.round((minSal + ((i * 37) % 10) * ((maxSal - minSal) / 10)) / 500) * 500;

    const loc = LOCATIONS[i % LOCATIONS.length];
    const bank = BANKS[i % BANKS.length];
    const isInactive = i >= 94; // 94 active + 6 inactive employees
    const joiningYear = 2022 + (i % 4);
    const joiningMonth = (i * 3) % 12;
    const joiningDay = 1 + ((i * 5) % 25);

    employees.push({
      name,
      email,
      phone: `98${String(10000000 + i * 7919).slice(0, 8)}`,
      bloodGroup: BLOOD_GROUPS[i % BLOOD_GROUPS.length],
      dob: new Date(Date.UTC(1986 + (i % 14), (i * 2) % 12, 1 + (i % 27))),
      gender: isFemale ? 'Female' : 'Male',
      employmentType: i % 5 === 0 ? 'Contract' : 'Full-time',
      branch: loc.branch,
      location: loc.location,
      joiningDate: new Date(Date.UTC(joiningYear, joiningMonth, joiningDay)),
      exitDate: isInactive ? new Date(Date.UTC(2026, 10, 15 + (i - 94) * 2)) : undefined,
      designation,
      department: deptInfo.department,
      permanentAddress: `${100 + i} Sector ${(i % 12) + 1}, ${loc.location}, ${loc.state}`,
      currentAddress: `${100 + i} Sector ${(i % 12) + 1}, ${loc.location}, ${loc.state}`,
      aadhaarCard: `${4000 + i}-${5100 + i}-${6200 + i}`,
      panCard: `SHIV${String.fromCharCode(65 + (i % 26))}${String(1000 + i)}F`,
      bankDetails: {
        bankName: bank.bankName,
        accountNumber: `50100${String(1000000 + i * 4321).slice(0, 7)}`,
        ifscCode: `${bank.prefix}${String(1001 + i).slice(0, 4)}`,
      },
      salary,
      status: isInactive ? 'inactive' : 'active',
      addedBy: demoUserId,
    });
  }
  return employees;
}

async function seedData({ closeConnection = true } = {}) {
  let openedHere = false;
  try {
    if (mongoose.connection.readyState !== 1) {
      console.log('🌱 Connecting to MongoDB for seeding...');
      await mongoose.connect(MONGO_URI, { serverSelectionTimeoutMS: 10000 }).catch(async (err) => {
        if (process.env.NODE_ENV === 'production') throw err;
        console.log('Primary Mongo failed, attempting local fallback...');
        await mongoose.connect('mongodb://127.0.0.1:27017/shiv_enterprises', { serverSelectionTimeoutMS: 5000 });
      });
      openedHere = true;
      console.log('✅ Connected to MongoDB!');
    }

    // 1. Seed Departments
    for (const d of DEPARTMENTS_DATA) {
      await Department.findOneAndUpdate(
        { name: d.name },
        { name: d.name, description: d.description },
        { upsert: true, new: true }
      );
    }
    console.log(`✅ Seeded ${DEPARTMENTS_DATA.length} Departments.`);

    // 2. Seed Shifts
    const shiftsMap = {};
    for (const s of SHIFTS_DATA) {
      const shiftDoc = await Shift.findOneAndUpdate(
        { name: s.name },
        s,
        { upsert: true, new: true }
      );
      shiftsMap[s.name] = shiftDoc._id;
    }
    console.log(`✅ Seeded ${SHIFTS_DATA.length} Shifts.`);

    // 3. Seed Salary Structures
    for (const ss of SALARY_STRUCTURES_DATA) {
      await SalaryStructure.findOneAndUpdate(
        { designation: ss.designation },
        ss,
        { upsert: true, new: true }
      );
    }
    console.log(`✅ Seeded ${SALARY_STRUCTURES_DATA.length} Salary Structures.`);

    // 4. Ensure Admin & Demo Users exist
    let adminUser = await User.findOne({ email: 'vaibhavbhatt145@gmail.com' });
    if (!adminUser) {
      adminUser = await User.create({
        email: 'vaibhavbhatt145@gmail.com',
        password: 'Vai@1234',
        name: 'Vaibhav Bhatt',
        role: 'admin',
        phone: '9876543210',
      });
    }

    let demoUser = await User.findOne({ email: 'demo@shiventerprises.com' });
    if (!demoUser) {
      demoUser = await User.create({
        email: 'demo@shiventerprises.com',
        password: 'Demo@2026',
        name: 'Demo Explorer',
        role: 'admin',
        phone: '9800000000',
      });
      console.log('✅ Seeded Demo User:', demoUser.email);
    }

    // 5. Seed 100 Employees for Demo Account via bulkWrite
    const sampleEmployees = build100Employees(demoUser._id);
    await Employee.bulkWrite(
      sampleEmployees.map((emp) => ({
        updateOne: {
          filter: { email: emp.email },
          update: { $set: emp },
          upsert: true,
        },
      }))
    );

    const createdEmployees = await Employee.find({ email: { $in: sampleEmployees.map((e) => e.email) } });
    console.log(`✅ Seeded ${createdEmployees.length} Demo Employees.`);

    // 6. Seed Supervisors & assign teams
    const supervisorSeeds = [
      { email: 'sup.ops@shiventerprises.com', name: 'Rajeev Tiwari', department: 'Operations', slice: [0, 34] },
      { email: 'sup.eng@shiventerprises.com', name: 'Meenakshi Nair', department: 'Engineering & IT', slice: [34, 67] },
      { email: 'sup.qa@shiventerprises.com', name: 'Harpreet Gill', department: 'Quality Assurance', slice: [67, 100] },
    ];
    for (const s of supervisorSeeds) {
      let supUser = await User.findOne({ email: s.email });
      if (!supUser) {
        supUser = await User.create({
          email: s.email,
          password: 'Demo@2026',
          name: s.name,
          role: 'supervisor',
          department: s.department,
        });
      }
      await Supervisor.findOneAndUpdate(
        { user: supUser._id },
        {
          user: supUser._id,
          department: s.department,
          employees: createdEmployees.slice(s.slice[0], s.slice[1]).map((e) => e._id),
        },
        { upsert: true, new: true }
      );
    }
    console.log(`✅ Seeded ${supervisorSeeds.length} Supervisors.`);

    // 7. Seed 10 days of Attendance for all 100 employees via bulkWrite
    console.log('⏰ Generating 10 days of attendance for 100 employees...');
    const now = new Date();
    const shiftIds = Object.values(shiftsMap);
    const statusesList = ['present', 'present', 'present', 'present', 'present', 'present', 'halfDay', 'absent', 'leave'];
    const attendanceOps = [];

    for (let idx = 0; idx < createdEmployees.length; idx++) {
      const emp = createdEmployees[idx];
      const shiftId = shiftIds[idx % shiftIds.length];
      for (let i = 0; i < 10; i++) {
        const d = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() - i));
        if (d.getUTCDay() === 0) continue; // Skip Sunday

        const status = d.getUTCDay() === 6 ? 'holiday' : statusesList[(idx + i * 3) % statusesList.length];
        let checkIn = null;
        let checkOut = null;
        let overtime = 0;

        if (status === 'present') {
          checkIn = new Date(d);
          checkIn.setHours(9, (idx + i) % 15, 0, 0);
          checkOut = new Date(d);
          checkOut.setHours(17, (idx * 3 + i) % 45, 0, 0);
          overtime = (idx + i) % 5 === 0 ? 2 : 0;
        } else if (status === 'halfDay') {
          checkIn = new Date(d);
          checkIn.setHours(9, 15, 0, 0);
          checkOut = new Date(d);
          checkOut.setHours(13, 30, 0, 0);
        }

        attendanceOps.push({
          updateOne: {
            filter: { employee: emp._id, date: d },
            update: {
              $set: {
                employee: emp._id,
                date: d,
                status,
                checkIn,
                checkOut,
                shift: shiftId,
                overtime,
                markedBy: demoUser._id,
                notes: status === 'absent' ? 'Uninformed absence' : 'Regular workday',
              },
            },
            upsert: true,
          },
        });
      }
    }
    if (attendanceOps.length > 0) {
      await Attendance.bulkWrite(attendanceOps, { ordered: false });
    }
    console.log(`✅ Seeded ${attendanceOps.length} Attendance records.`);

    // 8. Seed Payroll for current & previous month for all 100 employees
    console.log('💰 Generating Payroll records for 100 employees...');
    const currentMonth = now.getMonth() + 1;
    const currentYear = now.getFullYear();
    const prevMonth = currentMonth === 1 ? 12 : currentMonth - 1;
    const prevYear = currentMonth === 1 ? currentYear - 1 : currentYear;
    const payrollOps = [];

    for (const emp of createdEmployees) {
      const basic = Math.round(emp.salary * 0.5);
      const hra = Math.round(emp.salary * 0.25);
      const da = Math.round(emp.salary * 0.15);
      const pf = Math.round(basic * 0.12);
      const esi = emp.salary <= 21000 ? Math.round(emp.salary * 0.0075) : 0;
      const tds = emp.salary > 50000 ? Math.round(emp.salary * 0.1) : 0;

      const gross = basic + hra + da;
      const deductions = pf + esi + tds;
      const net = gross - deductions;

      payrollOps.push({
        updateOne: {
          filter: { employee: emp._id, month: currentMonth, year: currentYear },
          update: {
            $set: {
              employee: emp._id,
              month: currentMonth,
              year: currentYear,
              workingDays: 22,
              presentDays: 20,
              basicSalary: basic,
              da,
              hra,
              regularBonuses: 2000,
              pf,
              esi,
              tds,
              advancePayment: 0,
              emiAdjustments: 0,
              grossPay: gross + 2000,
              totalDeductions: deductions,
              netPay: gross + 2000 - deductions,
              status: 'generated',
              generatedBy: demoUser._id,
              generatedAt: new Date(),
            },
          },
          upsert: true,
        },
      });

      payrollOps.push({
        updateOne: {
          filter: { employee: emp._id, month: prevMonth, year: prevYear },
          update: {
            $set: {
              employee: emp._id,
              month: prevMonth,
              year: prevYear,
              workingDays: 24,
              presentDays: 23,
              basicSalary: basic,
              da,
              hra,
              regularBonuses: 0,
              pf,
              esi,
              tds,
              advancePayment: 0,
              emiAdjustments: 0,
              grossPay: gross,
              totalDeductions: deductions,
              netPay: net,
              status: 'locked',
              generatedBy: demoUser._id,
              generatedAt: new Date(prevYear, prevMonth - 1, 28),
              lockedAt: new Date(prevYear, prevMonth - 1, 30),
            },
          },
          upsert: true,
        },
      });
    }
    if (payrollOps.length > 0) {
      await Payroll.bulkWrite(payrollOps, { ordered: false });
    }
    console.log(`✅ Seeded ${payrollOps.length} Payroll records.`);

    // 9. Seed Leave requests (only if none exist)
    const existingLeaves = await Leave.countDocuments();
    let leaveCount = 0;
    if (existingLeaves === 0) {
      const leaveTypes = ['sick', 'casual', 'earned', 'unpaid'];
      const leaveStatuses = ['pending', 'approved', 'rejected', 'pending'];
      const leavesToInsert = [];

      for (let i = 0; i < 25; i++) {
        const emp = createdEmployees[(i * 4) % createdEmployees.length];
        const leaveType = leaveTypes[i % leaveTypes.length];
        const leaveStatus = leaveStatuses[i % leaveStatuses.length];

        const startDate = new Date();
        startDate.setDate(now.getDate() + i - 10);
        const endDate = new Date(startDate);
        endDate.setDate(startDate.getDate() + (i % 3));

        leavesToInsert.push({
          employee: emp._id,
          type: leaveType,
          startDate,
          endDate,
          days: (i % 3) + 1,
          reason: `Personal ${leaveType} leave request for demo workspace.`,
          status: leaveStatus,
          approvedBy: leaveStatus === 'approved' ? demoUser._id : undefined,
          rejectionReason: leaveStatus === 'rejected' ? 'Project deadline coverage required' : '',
        });
      }
      await Leave.insertMany(leavesToInsert);
      leaveCount = leavesToInsert.length;
    }
    console.log(`✅ Seeded ${leaveCount} Leave records.`);

    // 10. Seed sample notifications for Demo User
    const existingNotifs = await Notification.countDocuments({ user: demoUser._id });
    if (existingNotifs === 0) {
      await Notification.insertMany([
        { user: demoUser._id, title: 'Demo Workspace Ready', message: '100 employees, attendance, and payroll records are loaded.', type: 'success', isRead: false },
        { user: demoUser._id, title: 'Pending Leave Approvals', message: 'Several team leave requests are awaiting review.', type: 'warning', isRead: false },
        { user: demoUser._id, title: 'Monthly Payroll Generated', message: 'Current month salary slips are ready for review and PDF export.', type: 'info', isRead: false },
      ]);
    }

    console.log('\n🎉 ALL 100-EMPLOYEE DEMO DATA SEEDED SUCCESSFULLY! 🎉\n');
    if (closeConnection && openedHere) {
      await mongoose.disconnect();
    }
  } catch (err) {
    console.error('❌ Error seeding dummy data:', err);
    if (require.main === module) {
      process.exit(1);
    }
    throw err;
  }
}

if (require.main === module) {
  seedData({ closeConnection: true }).then(() => process.exit(0));
}

module.exports = { seedData };
