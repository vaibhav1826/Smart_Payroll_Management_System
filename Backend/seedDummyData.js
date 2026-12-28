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

const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/shiv_enterprises';

const DEPARTMENTS_DATA = [
  { name: 'Human Resources', description: 'Manages employee relations, recruitment, and HR policies.' },
  { name: 'Engineering & IT', description: 'Handles software development, infrastructure, and IT support.' },
  { name: 'Finance & Payroll', description: 'Oversees company accounting, tax compliance, and payroll.' },
  { name: 'Operations', description: 'Manages day-to-day business processes and logistics.' },
  { name: 'Quality Assurance', description: 'Ensures quality control across products and services.' },
  { name: 'Sales & Marketing', description: 'Drives client acquisition, branding, and business growth.' }
];

const SHIFTS_DATA = [
  { name: 'General Shift', startTime: '09:00', endTime: '17:00', breakDuration: 60, requiredEmployees: 10, isActive: true },
  { name: 'Morning Shift', startTime: '07:00', endTime: '15:00', breakDuration: 45, requiredEmployees: 5, isActive: true },
  { name: 'Evening Shift', startTime: '15:00', endTime: '23:00', breakDuration: 45, requiredEmployees: 5, isActive: true },
  { name: 'Night Shift', startTime: '23:00', endTime: '07:00', breakDuration: 60, requiredEmployees: 3, isActive: true }
];

const SAMPLE_EMPLOYEES = [
  {
    name: 'Aarav Sharma',
    email: 'aarav.sharma@shiventerprises.com',
    phone: '9823011223',
    bloodGroup: 'A+',
    dob: new Date('1992-05-14'),
    gender: 'Male',
    employmentType: 'Full-time',
    branch: 'Headquarters',
    location: 'Mumbai',
    designation: 'Senior Software Engineer',
    department: 'Engineering & IT',
    permanentAddress: '102 Green Park, Andheri East, Mumbai, MH',
    currentAddress: '102 Green Park, Andheri East, Mumbai, MH',
    aadhaarCard: '4512-8921-3341',
    panCard: 'ABCPS1234F',
    bankDetails: { bankName: 'HDFC Bank', accountNumber: '501002341892', ifscCode: 'HDFC0001234' },
    salary: 85000,
    status: 'active'
  },
  {
    name: 'Priya Verma',
    email: 'priya.verma@shiventerprises.com',
    phone: '9712033445',
    bloodGroup: 'B+',
    dob: new Date('1994-08-22'),
    gender: 'Female',
    employmentType: 'Full-time',
    branch: 'Headquarters',
    location: 'Mumbai',
    designation: 'HR Manager',
    department: 'Human Resources',
    permanentAddress: '405 Sunshine Towers, Thane, Mumbai, MH',
    currentAddress: '405 Sunshine Towers, Thane, Mumbai, MH',
    aadhaarCard: '8821-3312-9901',
    panCard: 'BWVPV9876K',
    bankDetails: { bankName: 'ICICI Bank', accountNumber: '001105012398', ifscCode: 'ICIC0000011' },
    salary: 75000,
    status: 'active'
  },
  {
    name: 'Rohan Gupta',
    email: 'rohan.gupta@shiventerprises.com',
    phone: '9934122334',
    bloodGroup: 'O+',
    dob: new Date('1990-11-10'),
    gender: 'Male',
    employmentType: 'Full-time',
    branch: 'Branch Office',
    location: 'Pune',
    designation: 'Finance Lead',
    department: 'Finance & Payroll',
    permanentAddress: '12 Sector 4, Kothrud, Pune, MH',
    currentAddress: '12 Sector 4, Kothrud, Pune, MH',
    aadhaarCard: '3312-5544-7712',
    panCard: 'CPGRG4321L',
    bankDetails: { bankName: 'State Bank of India', accountNumber: '20331908712', ifscCode: 'SBIN0004012' },
    salary: 90000,
    status: 'active'
  },
  {
    name: 'Ananya Iyer',
    email: 'ananya.iyer@shiventerprises.com',
    phone: '9845011998',
    bloodGroup: 'AB+',
    dob: new Date('1996-03-05'),
    gender: 'Female',
    employmentType: 'Full-time',
    branch: 'Headquarters',
    location: 'Mumbai',
    designation: 'UI/UX Designer',
    department: 'Engineering & IT',
    permanentAddress: '802 Sagar Heights, Bandra West, Mumbai, MH',
    currentAddress: '802 Sagar Heights, Bandra West, Mumbai, MH',
    aadhaarCard: '9012-4411-2288',
    panCard: 'DPAAI7788M',
    bankDetails: { bankName: 'Axis Bank', accountNumber: '912010043219', ifscCode: 'UTIB0000210' },
    salary: 68000,
    status: 'active'
  },
  {
    name: 'Vikram Singh',
    email: 'vikram.singh@shiventerprises.com',
    phone: '9654123890',
    bloodGroup: 'O-',
    dob: new Date('1988-09-18'),
    gender: 'Male',
    employmentType: 'Full-time',
    branch: 'Branch Office',
    location: 'Delhi',
    designation: 'Operations Lead',
    department: 'Operations',
    permanentAddress: '55 Model Town, Delhi',
    currentAddress: '55 Model Town, Delhi',
    aadhaarCard: '1122-3344-5566',
    panCard: 'EPSVS5544N',
    bankDetails: { bankName: 'HDFC Bank', accountNumber: '501004455667', ifscCode: 'HDFC0000055' },
    salary: 82000,
    status: 'active'
  },
  {
    name: 'Sneha Kulkarni',
    email: 'sneha.kulkarni@shiventerprises.com',
    phone: '9765432109',
    bloodGroup: 'A-',
    dob: new Date('1995-12-30'),
    gender: 'Female',
    employmentType: 'Full-time',
    branch: 'Branch Office',
    location: 'Pune',
    designation: 'QA Automation Lead',
    department: 'Quality Assurance',
    permanentAddress: '78 Viman Nagar, Pune, MH',
    currentAddress: '78 Viman Nagar, Pune, MH',
    aadhaarCard: '7788-9900-1122',
    panCard: 'FPSK9988P',
    bankDetails: { bankName: 'ICICI Bank', accountNumber: '001109988776', ifscCode: 'ICIC0000078' },
    salary: 72000,
    status: 'active'
  },
  {
    name: 'Karan Mehta',
    email: 'karan.mehta@shiventerprises.com',
    phone: '9812345678',
    bloodGroup: 'B-',
    dob: new Date('1993-04-12'),
    gender: 'Male',
    employmentType: 'Full-time',
    branch: 'Headquarters',
    location: 'Mumbai',
    designation: 'Marketing Executive',
    department: 'Sales & Marketing',
    permanentAddress: '23 Malad West, Mumbai, MH',
    currentAddress: '23 Malad West, Mumbai, MH',
    aadhaarCard: '3344-5566-7788',
    panCard: 'GPSKM3322Q',
    bankDetails: { bankName: 'Kotak Mahindra Bank', accountNumber: '6611223344', ifscCode: 'KKBK0000661' },
    salary: 60000,
    status: 'active'
  },
  {
    name: 'Neha Nair',
    email: 'neha.nair@shiventerprises.com',
    phone: '9901234567',
    bloodGroup: 'O+',
    dob: new Date('1997-01-25'),
    gender: 'Female',
    employmentType: 'Full-time',
    branch: 'Headquarters',
    location: 'Mumbai',
    designation: 'Frontend Developer',
    department: 'Engineering & IT',
    permanentAddress: '15 Powai Lake Road, Mumbai, MH',
    currentAddress: '15 Powai Lake Road, Mumbai, MH',
    aadhaarCard: '5566-7788-9900',
    panCard: 'HPSNN1122R',
    bankDetails: { bankName: 'HDFC Bank', accountNumber: '501009988771', ifscCode: 'HDFC0000123' },
    salary: 65000,
    status: 'active'
  },
  {
    name: 'Aditya Deshmukh',
    email: 'aditya.deshmukh@shiventerprises.com',
    phone: '9123456789',
    bloodGroup: 'A+',
    dob: new Date('1991-07-07'),
    gender: 'Male',
    employmentType: 'Full-time',
    branch: 'Branch Office',
    location: 'Nagpur',
    designation: 'Payroll Specialist',
    department: 'Finance & Payroll',
    permanentAddress: '9 Civil Lines, Nagpur, MH',
    currentAddress: '9 Civil Lines, Nagpur, MH',
    aadhaarCard: '9900-1122-3344',
    panCard: 'IPSAD4455S',
    bankDetails: { bankName: 'State Bank of India', accountNumber: '30998877112', ifscCode: 'SBIN0000998' },
    salary: 62000,
    status: 'active'
  },
  {
    name: 'Pooja Reddy',
    email: 'pooja.reddy@shiventerprises.com',
    phone: '9234567890',
    bloodGroup: 'B+',
    dob: new Date('1995-10-15'),
    gender: 'Female',
    employmentType: 'Full-time',
    branch: 'Headquarters',
    location: 'Mumbai',
    designation: 'Talent Acquisition Specialist',
    department: 'Human Resources',
    permanentAddress: '304 Chembur Colony, Mumbai, MH',
    currentAddress: '304 Chembur Colony, Mumbai, MH',
    aadhaarCard: '2233-4455-6677',
    panCard: 'JPSPR6677T',
    bankDetails: { bankName: 'Axis Bank', accountNumber: '912010088776', ifscCode: 'UTIB0000304' },
    salary: 58000,
    status: 'active'
  },
  {
    name: 'Manish Joshi',
    email: 'manish.joshi@shiventerprises.com',
    phone: '9345678901',
    bloodGroup: 'AB-',
    dob: new Date('1989-02-28'),
    gender: 'Male',
    employmentType: 'Full-time',
    branch: 'Branch Office',
    location: 'Delhi',
    designation: 'DevOps Engineer',
    department: 'Engineering & IT',
    permanentAddress: '42 Connaught Place, New Delhi',
    currentAddress: '42 Connaught Place, New Delhi',
    aadhaarCard: '6677-8899-0011',
    panCard: 'KPSMJ8899U',
    bankDetails: { bankName: 'ICICI Bank', accountNumber: '001103344556', ifscCode: 'ICIC0000042' },
    salary: 88000,
    status: 'active'
  },
  {
    name: 'Kavita Patel',
    email: 'kavita.patel@shiventerprises.com',
    phone: '9456789012',
    bloodGroup: 'O+',
    dob: new Date('1996-06-19'),
    gender: 'Female',
    employmentType: 'Full-time',
    branch: 'Branch Office',
    location: 'Ahmedabad',
    designation: 'Business Development Manager',
    department: 'Sales & Marketing',
    permanentAddress: '10 CG Road, Ahmedabad, GJ',
    currentAddress: '10 CG Road, Ahmedabad, GJ',
    aadhaarCard: '8899-0011-2233',
    panCard: 'LPSKP1122V',
    bankDetails: { bankName: 'HDFC Bank', accountNumber: '501007766554', ifscCode: 'HDFC0000010' },
    salary: 78000,
    status: 'active'
  },
  {
    name: 'Siddharth Rao',
    email: 'siddharth.rao@shiventerprises.com',
    phone: '9567890123',
    bloodGroup: 'A+',
    dob: new Date('1994-09-03'),
    gender: 'Male',
    employmentType: 'Full-time',
    branch: 'Headquarters',
    location: 'Mumbai',
    designation: 'System Administrator',
    department: 'Engineering & IT',
    permanentAddress: '67 Goregaon East, Mumbai, MH',
    currentAddress: '67 Goregaon East, Mumbai, MH',
    aadhaarCard: '4455-6677-8899',
    panCard: 'MPSSR3344W',
    bankDetails: { bankName: 'State Bank of India', accountNumber: '30112233445', ifscCode: 'SBIN0000067' },
    salary: 64000,
    status: 'active'
  },
  {
    name: 'Divya Agarwal',
    email: 'divya.agarwal@shiventerprises.com',
    phone: '9678901234',
    bloodGroup: 'B+',
    dob: new Date('1997-12-14'),
    gender: 'Female',
    employmentType: 'Full-time',
    branch: 'Headquarters',
    location: 'Mumbai',
    designation: 'Accounts Executive',
    department: 'Finance & Payroll',
    permanentAddress: '88 Borivali West, Mumbai, MH',
    currentAddress: '88 Borivali West, Mumbai, MH',
    aadhaarCard: '1122-4455-7788',
    panCard: 'NPSDA5566X',
    bankDetails: { bankName: 'Kotak Mahindra Bank', accountNumber: '6699887766', ifscCode: 'KKBK0000881' },
    salary: 55000,
    status: 'active'
  },
  {
    name: 'Rahul Saxena',
    email: 'rahul.saxena@shiventerprises.com',
    phone: '9789012345',
    bloodGroup: 'O-',
    dob: new Date('1992-01-08'),
    gender: 'Male',
    employmentType: 'Full-time',
    branch: 'Branch Office',
    location: 'Pune',
    designation: 'Logistics Supervisor',
    department: 'Operations',
    permanentAddress: '31 Hinjewadi Phase 1, Pune, MH',
    currentAddress: '31 Hinjewadi Phase 1, Pune, MH',
    aadhaarCard: '7788-1122-3344',
    panCard: 'OPSRS7788Y',
    bankDetails: { bankName: 'ICICI Bank', accountNumber: '001107788990', ifscCode: 'ICIC0000031' },
    salary: 59000,
    status: 'active'
  }
];

async function seedData({ closeConnection = true } = {}) {
  let openedHere = false;
  try {
    if (mongoose.connection.readyState !== 1) {
      const mongoUriToUse = MONGO_URI;
      console.log('🌱 Connecting to MongoDB for seeding...');
      await mongoose.connect(mongoUriToUse, { serverSelectionTimeoutMS: 10000 }).catch(async (err) => {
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

    // 3. Seed Admin User if not present
    let adminUser = await User.findOne({ role: 'admin' });
    if (!adminUser) {
      adminUser = await User.create({
        email: 'vaibhavbhatt145@gmail.com',
        password: 'Vai@1234',
        name: 'Vaibhav Bhatt',
        role: 'admin',
        phone: '9876543210'
      });
      console.log('✅ Seeded Admin User:', adminUser.email);
    }

    // 4. Seed Employees
    const createdEmployees = [];
    for (const empData of SAMPLE_EMPLOYEES) {
      let emp = await Employee.findOne({ email: empData.email });
      if (!emp) {
        emp = await Employee.create({
          ...empData,
          addedBy: adminUser._id
        });
        console.log(`  + Created Employee: ${emp.name} (${emp.designation})`);
      } else {
        // Update details
        Object.assign(emp, empData);
        await emp.save();
      }
      createdEmployees.push(emp);
    }
    console.log(`✅ Seeded ${createdEmployees.length} Employees total.`);

    // 5. Seed Attendance for last 10 days
    console.log('⏰ Generating 10 days of attendance for each employee...');
    const now = new Date();
    const statusesList = ['present', 'present', 'present', 'present', 'present', 'present', 'halfDay', 'absent'];

    let attendanceCount = 0;
    for (const emp of createdEmployees) {
      const generalShiftId = shiftsMap['General Shift'];
      for (let i = 0; i < 10; i++) {
        const attDate = new Date(now);
        attDate.setDate(now.getDate() - i);
        attDate.setHours(0, 0, 0, 0);

        // Skip weekends (Saturday=6, Sunday=0)
        const dayOfWeek = attDate.getDay();
        if (dayOfWeek === 0) continue; // Skip Sunday

        const status = dayOfWeek === 6 ? 'holiday' : statusesList[Math.floor(Math.random() * statusesList.length)];
        
        let checkIn = null;
        let checkOut = null;
        let overtime = 0;

        if (status === 'present') {
          checkIn = new Date(attDate);
          checkIn.setHours(9, Math.floor(Math.random() * 15), 0);
          checkOut = new Date(attDate);
          checkOut.setHours(17, Math.floor(Math.random() * 45), 0);
          overtime = Math.random() > 0.7 ? Math.floor(Math.random() * 3) + 1 : 0;
        } else if (status === 'halfDay') {
          checkIn = new Date(attDate);
          checkIn.setHours(9, 15, 0);
          checkOut = new Date(attDate);
          checkOut.setHours(13, 30, 0);
        }

        await Attendance.findOneAndUpdate(
          { employee: emp._id, date: attDate },
          {
            employee: emp._id,
            date: attDate,
            status,
            checkIn,
            checkOut,
            shift: generalShiftId,
            overtime,
            markedBy: adminUser._id,
            notes: status === 'absent' ? 'Uninformed absence' : 'Regular workday'
          },
          { upsert: true, new: true }
        );
        attendanceCount++;
      }
    }
    console.log(`✅ Seeded ${attendanceCount} Attendance records.`);

    // 6. Seed Payroll for current & last month
    console.log('💰 Generating Payroll records...');
    const currentMonth = now.getMonth() + 1;
    const currentYear = now.getFullYear();
    const prevMonth = currentMonth === 1 ? 12 : currentMonth - 1;
    const prevYear = currentMonth === 1 ? currentYear - 1 : currentYear;

    let payrollCount = 0;
    for (const emp of createdEmployees) {
      const basic = Math.round(emp.salary * 0.5);
      const hra = Math.round(emp.salary * 0.25);
      const da = Math.round(emp.salary * 0.15);
      const pf = Math.round(basic * 0.12);
      const esi = Math.round(emp.salary * 0.0075);
      const tds = Math.round(emp.salary * 0.05);

      const gross = basic + hra + da;
      const deductions = pf + esi + tds;
      const net = gross - deductions;

      // Current Month Payroll (draft/generated)
      await Payroll.findOneAndUpdate(
        { employee: emp._id, month: currentMonth, year: currentYear },
        {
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
          netPay: (gross + 2000) - deductions,
          status: 'generated',
          generatedBy: adminUser._id,
          generatedAt: new Date()
        },
        { upsert: true, new: true }
      );
      payrollCount++;

      // Previous Month Payroll (locked)
      await Payroll.findOneAndUpdate(
        { employee: emp._id, month: prevMonth, year: prevYear },
        {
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
          generatedBy: adminUser._id,
          generatedAt: new Date(prevYear, prevMonth - 1, 28),
          lockedAt: new Date(prevYear, prevMonth - 1, 30)
        },
        { upsert: true, new: true }
      );
      payrollCount++;
    }
    console.log(`✅ Seeded ${payrollCount} Payroll records.`);

    // 7. Seed Leave requests (only if none exist to keep seeding idempotent)
    console.log('📝 Generating Leave requests...');
    const leaveTypes = ['sick', 'casual', 'earned', 'unpaid'];
    const leaveStatuses = ['approved', 'pending', 'rejected'];

    let leaveCount = 0;
    const existingLeaves = await Leave.countDocuments();
    if (existingLeaves === 0) {
      for (let i = 0; i < 12; i++) {
        const emp = createdEmployees[i % createdEmployees.length];
        const leaveType = leaveTypes[i % leaveTypes.length];
        const leaveStatus = leaveStatuses[i % leaveStatuses.length];

        const startDate = new Date();
        startDate.setDate(now.getDate() + (i * 2) - 10);
        const endDate = new Date(startDate);
        endDate.setDate(startDate.getDate() + (i % 3));

        await Leave.create({
          employee: emp._id,
          type: leaveType,
          startDate,
          endDate,
          days: (i % 3) + 1,
          reason: `Personal ${leaveType} leave application for testing.`,
          status: leaveStatus,
          approvedBy: leaveStatus === 'approved' ? adminUser._id : undefined,
          rejectionReason: leaveStatus === 'rejected' ? 'Insufficient balance or busy sprint schedule' : ''
        });
        leaveCount++;
      }
    }
    console.log(`✅ Seeded ${leaveCount} Leave records.`);

    console.log('\n🎉 ALL DUMMY DATA SEEDED SUCCESSFULLY! 🎉\n');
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
