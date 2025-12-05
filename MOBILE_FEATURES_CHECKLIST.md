# Mobile App Features Checklist
## Features to Implement Based on Website Functionality

This document lists all features available on the website that need to be implemented in the mobile app.

---

## ✅ Already Implemented

### Authentication
- [x] Login Screen
- [x] Biometric Authentication Setup
- [x] Forgot Password Screen
- [x] JWT Token Management
- [x] Secure Storage

### Core Navigation
- [x] Root Navigator (Auth/Main)
- [x] Main Tab Navigator (Dashboard, Attendance, Leave, Chat, Profile)
- [x] Stack Navigators for nested screens
- [x] Leave Stack Navigator

### Attendance
- [x] Attendance Screen (List)
- [x] Check In/Out Screen
- [x] Attendance History Screen
- [x] Location Verification
- [x] Photo Capture

### Dashboard
- [x] Basic Dashboard Screen
- [x] Leave stats integration
- [x] Quick actions for Leave

### Chat
- [x] Chat List Screen
- [x] Chat Detail Screen
- [x] WebSocket Integration

### Profile
- [x] Basic Profile Screen

---

## ❌ Missing Features to Implement

### 1. LEAVE MANAGEMENT ✅ PARTIALLY IMPLEMENTED

#### Employee Features
- [x] Leave Request Creation
  - [x] Leave type selection (Sick, Vacation, Personal, etc.)
  - [x] Date range picker (start/end date) - *Note: Requires @react-native-community/datetimepicker*
  - [x] Reason/description input
  - [x] Days calculation
  - [x] Submit leave request

- [x] Leave Request List
  - [x] View own leave requests
  - [x] Filter by status (Pending, Approved, Rejected, Cancelled)
  - [x] Filter by leave type (via API params)
  - [x] View request details (navigation ready)
  - [ ] Cancel pending requests (API ready, UI pending)

- [ ] Leave Balance View
  - [ ] Available leave balance by type
  - [ ] Used leave days
  - [ ] Remaining balance
  - [ ] Leave history calendar view

- [ ] Leave Calendar
  - [ ] Calendar view of leave requests
  - [ ] Color-coded leave types
  - [ ] Team member leaves (if public)

#### Manager/Admin Features
- [ ] Leave Approval Screen
  - [ ] List of pending leave requests
  - [ ] Employee details
  - [ ] Leave request details
  - [ ] Approve/Reject actions
  - [ ] Add approval comments
  - [ ] Bulk approval

- [ ] Leave Statistics
  - [ ] Total requests
  - [ ] Pending requests count
  - [ ] Approved/Rejected counts
  - [ ] Department-wise leave utilization

- [ ] Leave Policies View
  - [ ] View company leave policies
  - [ ] Leave accrual rules
  - [ ] Maximum leave limits

---

### 2. SALARY MANAGEMENT

#### Employee Features
- [ ] My Salary Screen
  - [ ] View current salary structure
  - [ ] View salary breakdown (basic, allowances, deductions)
  - [ ] Download payslips (PDF)
  - [ ] View payment history
  - [ ] Tax information
  - [ ] Year-to-date earnings

- [ ] Payslip Viewer
  - [ ] View/download payslips
  - [ ] Filter by month/year
  - [ ] Share payslip (email/print)

#### Admin/HR Features
- [ ] Salary Structure Management
  - [ ] Create/edit salary structures
  - [ ] Assign to employees
  - [ ] View all salary structures

- [ ] Payroll Generation
  - [ ] Generate payroll for period
  - [ ] Review before processing
  - [ ] Process payments

- [ ] Payment History
  - [ ] View all employee payments
  - [ ] Filter by date range
  - [ ] Export reports

---

### 3. REPORTS & ANALYTICS

#### Attendance Reports
- [ ] Attendance Summary Report
  - [ ] Total employees
  - [ ] Attendance rate percentage
  - [ ] Present days count
  - [ ] Overtime hours
  - [ ] Export to Excel/CSV/PDF

- [ ] Individual Attendance Report
  - [ ] Monthly attendance view
  - [ ] Late arrivals
  - [ ] Early departures
  - [ ] Absences
  - [ ] Overtime details

- [ ] Department Attendance Report
  - [ ] Department-wise statistics
  - [ ] Comparison charts
  - [ ] Performance metrics

#### Leave Reports
- [ ] Leave Summary Report
  - [ ] Total leave requests
  - [ ] Approved/Pending/Rejected counts
  - [ ] Total days taken
  - [ ] Export functionality

- [ ] Leave Utilization Report
  - [ ] By employee
  - [ ] By department
  - [ ] By leave type

#### Analytics Dashboard
- [ ] Attendance Trends
  - [ ] Charts and graphs
  - [ ] Weekly/Monthly trends
  - [ ] Comparison periods

- [ ] Performance Metrics
  - [ ] Department performance scores
  - [ ] Attendance rate trends
  - [ ] Overtime analysis

---

### 4. DOCUMENT MANAGEMENT

#### Document Viewing
- [ ] Document List Screen
  - [ ] View all accessible documents
  - [ ] Filter by category (Contracts, Policies, Forms, Reports, Certificates)
  - [ ] Search documents
  - [ ] Sort by date/size/type

- [ ] Document Categories
  - [ ] Category-wise organization
  - [ ] Color-coded categories
  - [ ] Document count per category

- [ ] Document Viewer
  - [ ] View PDFs
  - [ ] View images
  - [ ] View office documents (if supported)
  - [ ] Download documents
  - [ ] Share documents

#### Document Actions
- [ ] Download Documents
  - [ ] Download to device
  - [ ] Share via email/apps
  - [ ] Print documents

- [ ] Document Upload (Admin/HR)
  - [ ] Upload new documents
  - [ ] Select category
  - [ ] Add description and tags
  - [ ] Set visibility (public/private)
  - [ ] Assign to employees

---

### 5. EMPLOYEE MANAGEMENT (Admin/HR/Manager)

#### Employee Directory
- [ ] Employee List Screen
  - [ ] View all employees
  - [ ] Search employees
  - [ ] Filter by department
  - [ ] Filter by role
  - [ ] Employee cards/list view

- [ ] Employee Profile View
  - [ ] Personal information
  - [ ] Contact details
  - [ ] Department and role
  - [ ] Employment history
  - [ ] Attendance summary
  - [ ] Leave balance
  - [ ] Documents

#### Employee Actions (Admin/HR)
- [ ] Add New Employee
  - [ ] Employee creation form
  - [ ] Upload profile photo
  - [ ] Assign department
  - [ ] Set role and permissions
  - [ ] Set salary structure

- [ ] Edit Employee
  - [ ] Update information
  - [ ] Change department/role
  - [ ] Update salary

- [ ] Employee Status Management
  - [ ] Activate/Deactivate
  - [ ] Terminate employee

---

### 6. DEPARTMENT MANAGEMENT (Admin)

- [ ] Department List
  - [ ] View all departments
  - [ ] Department details
  - [ ] Employee count per department

- [ ] Create/Edit Department
  - [ ] Department creation form
  - [ ] Assign manager
  - [ ] Set department settings

---

### 7. NOTIFICATIONS

- [ ] Notification Center
  - [ ] List all notifications
  - [ ] Mark as read/unread
  - [ ] Filter by type
  - [ ] Clear all notifications

- [ ] Push Notifications
  - [ ] Leave request approvals/rejections
  - [ ] Attendance reminders
  - [ ] Payroll notifications
  - [ ] Document uploads
  - [ ] System announcements

- [ ] Notification Settings
  - [ ] Enable/disable notification types
  - [ ] Sound preferences
  - [ ] Quiet hours

---

### 8. SETTINGS

#### User Settings
- [ ] Profile Settings
  - [ ] Edit personal information
  - [ ] Change profile photo
  - [ ] Update contact details
  - [ ] Change password

- [ ] App Settings
  - [ ] Theme (Light/Dark mode)
  - [ ] Language selection
  - [ ] Biometric authentication toggle
  - [ ] Location services
  - [ ] Camera permissions

- [ ] Notification Settings
  - [ ] Configure notification preferences
  - [ ] Email notifications
  - [ ] Push notification settings

#### Admin Settings
- [ ] Organization Settings
  - [ ] Company information
  - [ ] Working hours
  - [ ] Holiday calendar
  - [ ] Attendance policies

- [ ] System Settings
  - [ ] Feature toggles
  - [ ] Integration settings
  - [ ] Backup and restore

---

### 9. ENHANCED ATTENDANCE FEATURES

- [ ] Break Tracking
  - [ ] Start/End break
  - [ ] Break duration tracking
  - [ ] Break history

- [ ] Advanced Check-in/Check-out
  - [ ] Face recognition (if available)
  - [ ] QR code scanning
  - [ ] Multiple location support
  - [ ] Geofencing

- [ ] Attendance Regularization
  - [ ] Request attendance correction
  - [ ] Add missing check-in/out
  - [ ] Manager approval workflow

- [ ] Overtime Management
  - [ ] Overtime request
  - [ ] Overtime approval
  - [ ] Overtime history

---

### 10. ROLE-BASED DASHBOARDS

#### Employee Dashboard
- [ ] Personal stats
  - [ ] Today's attendance status
  - [ ] Leave balance
  - [ ] Upcoming leaves
  - [ ] Recent activity

#### Manager Dashboard
- [ ] Team overview
  - [ ] Team attendance status
  - [ ] Pending approvals count
  - [ ] Team leave calendar
  - [ ] Team performance metrics

#### Admin/HR Dashboard
- [ ] Organization overview
  - [ ] Total employees
  - [ ] Departments count
  - [ ] Pending requests
  - [ ] Attendance rate
  - [ ] Quick actions

---

### 11. PERMISSIONS & ROLE MANAGEMENT

- [ ] Permission-based UI
  - [ ] Show/hide features based on role
  - [ ] Disable actions based on permissions
  - [ ] Permission error messages

- [ ] Role Information
  - [ ] Display current role
  - [ ] View role permissions

---

### 12. SEARCH FUNCTIONALITY

- [ ] Global Search
  - [ ] Search employees
  - [ ] Search documents
  - [ ] Search attendance records
  - [ ] Search leave requests

---

### 13. OFFLINE SUPPORT

- [ ] Offline Mode
  - [ ] Cache attendance data
  - [ ] Queue actions for sync
  - [ ] Offline indicator
  - [ ] Sync when online

---

### 14. EXPORT & SHARING

- [ ] Export Reports
  - [ ] Export to PDF
  - [ ] Export to Excel
  - [ ] Export to CSV
  - [ ] Share reports

- [ ] Share Functionality
  - [ ] Share attendance records
  - [ ] Share leave requests
  - [ ] Share documents
  - [ ] Share via email/messaging apps

---

### 15. ADDITIONAL FEATURES

#### Calendar Integration
- [ ] Calendar View
  - [ ] Monthly calendar
  - [ ] Mark attendance days
  - [ ] Mark leave days
  - [ ] Holiday calendar

#### Analytics & Charts
- [ ] Attendance Charts
  - [ ] Line charts for trends
  - [ ] Bar charts for comparisons
  - [ ] Pie charts for distribution

#### Multi-tenant Support
- [ ] Tenant Switching
  - [ ] Switch between organizations
  - [ ] Tenant-specific data

#### Audit Logs (Admin)
- [ ] Activity Logs
  - [ ] View user activities
  - [ ] System changes
  - [ ] Security events

---

## Priority Implementation Order

### Phase 1: Critical Features (High Priority)
1. Leave Management (Employee & Manager)
2. Salary/Payslip Viewing (Employee)
3. Enhanced Dashboard (Role-based)
4. Notifications
5. Settings

### Phase 2: Important Features (Medium Priority)
6. Reports & Analytics
7. Document Management
8. Employee Management (Admin/HR)
9. Enhanced Attendance Features
10. Search Functionality

### Phase 3: Nice-to-Have Features (Low Priority)
11. Department Management
12. Offline Support
13. Advanced Analytics & Charts
14. Calendar Integration
15. Audit Logs

---

## Technical Considerations

### API Integration
- [ ] Leave Service API
- [ ] Salary Service API
- [ ] Reports Service API
- [ ] Document Service API
- [ ] Employee Service API
- [ ] Notification Service API

### State Management
- [ ] Leave Store (Zustand/Redux)
- [ ] Salary Store
- [ ] Reports Store
- [ ] Document Store
- [ ] Employee Store
- [ ] Notification Store

### UI Components Needed
- [ ] Date Range Picker
- [ ] Calendar Component
- [ ] File Picker/Uploader
- [ ] PDF Viewer
- [ ] Chart Components
- [ ] Export/Share Dialogs
- [ ] Filter Components
- [ ] Search Components

### Permissions Required
- [ ] Camera (for document scanning)
- [ ] File System (for downloads)
- [ ] Location (already implemented)
- [ ] Notifications (push notifications)

---

## Notes

- All features should follow the existing mobile app architecture
- Use React Native best practices
- Implement proper error handling
- Add loading states for all async operations
- Follow the design system from the website
- Ensure role-based access control
- Test on both iOS and Android
- Consider offline-first approach where applicable

