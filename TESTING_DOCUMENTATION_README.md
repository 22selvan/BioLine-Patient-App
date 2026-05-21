# Unit Testing Documentation

## Overview
This testing documentation suite provides comprehensive test coverage for the Bioline_patient React Native healthcare application. The documentation is organized into multiple CSV files that can be opened in Excel or Google Sheets.

## Files Created

### 1. **Unit_Testing_Document.csv**
**Primary test case repository with 120+ test cases**

**Columns:**
- Test ID (TC001-TC120)
- Module/Component
- Function/Method
- Test Case Description
- Test Type (Unit/Integration)
- Priority (High/Medium/Low)
- Status (Not Started/In Progress/Completed/Failed/Blocked)
- Pre-Conditions
- Test Steps
- Expected Result
- Actual Result
- Tester
- Date
- Comments
- Dependencies

**Coverage:**
- Authentication (18 test cases)
- Booking Flow (28 test cases)
- Appointment Management (7 test cases)
- Payment Processing (5 test cases)
- Profile & Member Management (20 test cases)
- Address & Location (13 test cases)
- Common Components (18 test cases)
- Utilities & State Management (11 test cases)

### 2. **Component_Coverage_Summary.csv**
**Component-level testing coverage tracker**

Tracks testing progress for 37 major components including:
- File paths
- Total functions vs tested functions
- Coverage percentage
- Priority level
- Associated test IDs
- Assignment and status

### 3. **Test_Execution_Summary.csv**
**Phase-wise execution tracking**

Organizes testing into 10 phases:
- Phase 1: Authentication (24 test cases)
- Phase 2: Booking & Payment (41 test cases)
- Phase 3: Scheduling & Location (27 test cases)
- Phase 4: User Management (20 test cases)
- Phase 5-9: Components, Reports, Utilities, Integration

Tracks:
- Execution metrics (Passed/Failed/Blocked)
- Pass/Fail percentages
- Phase dates and status

### 4. **API_Integration_Tests.csv**
**Backend API testing - 43 API test cases**

Covers all major API endpoints:
- Authentication APIs (8 tests)
- Test/Package Catalog APIs (4 tests)
- Cart Management APIs (4 tests)
- Booking APIs (4 tests)
- Payment APIs (3 tests)
- Profile/Member/Address APIs (12 tests)
- Search, Notifications, Reports APIs (8 tests)

Includes:
- HTTP methods and endpoints
- Request payloads
- Expected responses
- Authentication requirements
- Dependencies between APIs

### 5. **Defect_Tracking.csv**
**Bug tracking and defect management**

Template for logging:
- Defect details and severity
- Root cause analysis
- Steps to reproduce
- Fix descriptions
- Retest status

### 6. **Test_Priority_Matrix.csv**
**Risk-based testing prioritization**

Maps business impact and risk:
- P0 Critical: Auth, Payment, Booking (38 tests)
- P1 High: Scheduling, Cart, Location (53 tests)
- P2 Medium: Profile, Search, Settings (26 tests)
- P3 Low: Notifications, Reports, Trends (9 tests)

## How to Use

### Step 1: Import to Excel
1. Open Microsoft Excel or Google Sheets
2. Go to File > Import or Open
3. Select all CSV files
4. Import each as a separate sheet in one workbook

**Or create one Excel workbook:**
```bash
# In Excel: Import all CSVs as separate sheets into one workbook
# Name the workbook: Sukraa_Unit_Testing_Master.xlsx
```

### Step 2: Start Testing
1. **Review Test Priority Matrix** - Understand what to test first
2. **Select Phase** - Start with Phase 1 (Authentication)
3. **Pick Test Cases** - From Unit_Testing_Document.csv
4. **Execute Tests** - Follow test steps
5. **Update Results** - Fill in Actual Result, Status, Date
6. **Log Defects** - Record bugs in Defect_Tracking.csv
7. **Update Coverage** - Update Component_Coverage_Summary.csv

### Step 3: Track Progress
1. Update **Status** column: Not Started → In Progress → Completed/Failed
2. Update **Test_Execution_Summary** with passed/failed counts
3. Calculate pass percentages
4. Update **Component_Coverage_Summary** percentages

### Step 4: API Testing
1. Use **API_Integration_Tests.csv**
2. Test with Postman or similar tool
3. Verify request/response formats
4. Test error scenarios
5. Check authentication flows

## Testing Framework

### For React Native Unit Tests:
```bash
# Install testing dependencies (already in package.json)
npm install --save-dev @testing-library/react-native
npm install --save-dev @testing-library/jest-native

# Run tests
npm test

# Run with coverage
npm test -- --coverage
```

### Sample Test File Structure:
```typescript
// __tests__/LoginScreen.test.tsx
import { render, fireEvent, waitFor } from '@testing-library/react-native';
import LoginScreen from '../app/screen/LoginScreen';

describe('LoginScreen - TC001', () => {
  it('should login with valid credentials', async () => {
    const { getByTestId } = render(<LoginScreen />);
    // Test implementation
  });
});
```

## Test Case Priorities

### P0 - Critical (Must Test First)
- **Authentication Flow** - Blocks all features
- **Payment Processing** - Financial risk
- **Booking Creation** - Core business logic

### P1 - High (Test Second)
- Appointment Scheduling
- Cart Management
- Location Services
- Address Management

### P2 - Medium (Test Third)
- Profile Management
- Search & Filter
- Network Handling
- File Operations

### P3 - Low (Test Last)
- Notifications
- PDF Reports
- Health Trends
- Analytics

## Coverage Goals

| Phase | Target Coverage | Current Coverage |
|-------|----------------|------------------|
| Phase 1 | 95% | 0% |
| Phase 2 | 90% | 0% |
| Phase 3 | 85% | 0% |
| Phase 4+ | 80% | 0% |
| Overall | 85% | 0% |

## Test Metrics to Track

1. **Test Coverage %** = (Functions Tested / Total Functions) × 100
2. **Pass Rate %** = (Passed / Executed) × 100
3. **Defect Density** = Defects Found / Test Cases Executed
4. **Test Execution Progress** = Executed / Total Test Cases

## Key Components Requiring Special Attention

### 🔴 Critical Priority
- `LoginScreen.tsx` - Authentication entry point
- `PaymentDetailsCard.tsx` - Financial transactions
- `BookingScreen.tsx` - Core business flow
- `MapScreen.tsx` - Location services
- `OtpVerification.tsx` - Security component

### 🟡 High Priority
- `BookingTestSummary.tsx` (1387 lines!) - Complex component
- `AppointmentBooking.tsx` - Scheduling logic
- `MyLabCartscreen.tsx` - Cart management
- Redux slices (45 files) - State management
- Redux services (62 files) - API integration

## Notes

1. **Current Test Coverage**: Only 1 test file exists (`__tests__/App.test.tsx`)
2. **Total Test Cases**: 120+ unit tests + 43 API tests
3. **Estimated Testing Effort**: 80-100 hours
4. **Jest Configuration**: Already setup in `jest.config.js`
5. **React Native Version**: 0.79.0 (latest)

## Best Practices

1. ✅ Write tests before fixing bugs (TDD)
2. ✅ Test one thing per test case
3. ✅ Use descriptive test names
4. ✅ Mock external dependencies
5. ✅ Test error scenarios
6. ✅ Achieve 80%+ code coverage
7. ✅ Run tests in CI/CD pipeline
8. ✅ Update tests when code changes

## Next Steps

1. ✅ Import CSVs to Excel - **DONE**
2. ⏳ Set up testing framework
3. ⏳ Assign test cases to team members
4. ⏳ Start Phase 1 (Authentication) testing
5. ⏳ Set up CI/CD for automated testing
6. ⏳ Integrate with GitLab CI (`.gitlab-ci.yml` exists)

## Contact & Support

For questions about test cases or clarifications:
- Review the `Pre-Conditions` and `Test Steps` columns
- Check `Dependencies` column for required setup
- Refer to component file paths in `Component_Coverage_Summary`

---

**Document Version**: 1.0  
**Created**: January 19, 2026  
**Last Updated**: January 19, 2026  
**Project**: Bioline_patient (Healthcare Lab Booking App)  
**Version**: 1.13.0
