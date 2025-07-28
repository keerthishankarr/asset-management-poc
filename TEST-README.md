# Asset Management Service - Test Documentation

This document provides comprehensive testing information for the Asset Management Service APIs.

## Test Structure

### Unit Tests
Located in `src/test/java/` with the following test classes:

1. **AssetManagementServiceTest** - Business logic tests
2. **HierarchyServiceTest** - Hierarchy validation tests  
3. **AssetControllerTest** - Controller unit tests
4. **AssetRepositoryTest** - Repository layer tests

### Integration Tests
- **AssetControllerIntegrationTest** - End-to-end API tests with TestContainers

### Test Configuration
- **TestApplication** - Test-specific Spring Boot application
- **application-test.yml** - Test environment configuration
- **api-tests.http** - Manual API testing collection

## Running Tests

### Prerequisites
- Java 17+
- Maven 3.6+
- Docker (for TestContainers)
- MongoDB (for manual testing)

### Execute Unit Tests
```bash
# Run all unit tests
mvn test

# Run specific test class
mvn test -Dtest=AssetManagementServiceTest

# Run tests with coverage
mvn test jacoco:report
```

### Execute Integration Tests
```bash
# Run integration tests (requires Docker)
mvn verify -P integration-tests

# Run specific integration test
mvn test -Dtest=AssetControllerIntegrationTest
```

### Manual API Testing
1. Start the application: `mvn spring-boot:run`
2. Use the `api-tests.http` file with an HTTP client
3. Replace placeholder values like `{ASSET_ID}` with actual IDs

## Test Coverage

### AssetManagementService Tests
- ✅ **Create Asset**: Valid requests, invalid categories, hierarchy violations, validation failures
- ✅ **Get Asset**: Existing assets, non-existent assets, deleted assets
- ✅ **Update Asset**: Valid updates, non-existent assets, parent changes with validation
- ✅ **Delete Asset**: Assets without children, assets with children, already deleted
- ✅ **Hierarchy Operations**: Get hierarchy, get children, search assets, get path
- ✅ **Move Asset**: Valid moves with hierarchy validation
- ✅ **Statistics**: Hierarchy statistics and category listings

### HierarchyService Tests
- ✅ **Parent-Child Validation**: Valid relationships, invalid relationships, non-existent parents
- ✅ **Circular Reference**: Self-reference detection, valid moves
- ✅ **Hierarchy Rules**: Max depth, allowed children, hierarchy paths
- ✅ **Category Validation**: Valid categories, invalid categories, leaf node detection

### AssetController Tests
- ✅ **HTTP Endpoints**: All REST endpoints with proper status codes
- ✅ **Request Validation**: Invalid requests, missing fields, malformed JSON
- ✅ **Response Format**: Correct JSON structure and data types
- ✅ **Error Handling**: Proper error responses with error codes

### AssetRepository Tests
- ✅ **CRUD Operations**: Create, read, update, delete operations
- ✅ **Search Functionality**: Name search, category filter, text search, pagination
- ✅ **Hierarchy Queries**: Parent-child relationships, path queries, descendant queries
- ✅ **Complex Aggregations**: Statistics, orphaned assets, bulk operations

## Test Data Scenarios

### Asset Hierarchy Creation
```
Customer (ACME Corp)
├── Depot (Main Depot)
│   └── Location (North Parking Lot)
│       └── Chargepoint (CP-001)
│           └── EVSE (EVSE-001)
└── Fleet (Delivery Fleet)
    └── Vehicle (Delivery Van 001)
```

### Test Categories Covered

#### 1. Happy Path Tests
- Creating complete asset hierarchies
- CRUD operations on all asset types
- Search and filtering functionality
- Hierarchy navigation

#### 2. Validation Tests
- Required field validation
- Data type validation
- Hierarchy constraint validation
- Business rule enforcement

#### 3. Error Scenarios
- Invalid asset categories
- Hierarchy violations (e.g., depot without customer parent)
- Circular reference attempts
- Deleting assets with children
- Non-existent asset operations

#### 4. Edge Cases
- Root asset operations
- Empty search results
- Maximum hierarchy depth
- Orphaned asset detection

## API Test Examples

### Creating Assets
```http
POST /api/v1/assets
{
  "categoryName": "customer",
  "name": "ACME Corporation",
  "data": {
    "id": "ACME-001",
    "email": "contact@acme.com",
    "country": "USA"
  }
}
```

### Searching Assets
```http
GET /api/v1/assets/search?categoryName=customer&name=ACME&size=10
```

### Hierarchy Operations
```http
GET /api/v1/assets/hierarchy?parentAssetId=customer-001&maxDepth=3
GET /api/v1/assets/customer-001/children
GET /api/v1/assets/evse-001/path
```

## Error Response Format

All error responses follow a consistent format:
```json
{
  "code": "ASSET_NOT_FOUND",
  "message": "Asset not found with ID: invalid-id",
  "timestamp": "2024-01-15T10:30:00",
  "path": "uri=/api/v1/assets/invalid-id"
}
```

### Error Codes Tested
- `ASSET_NOT_FOUND` - Asset does not exist
- `VALIDATION_ERROR` - Data validation failed
- `HIERARCHY_VIOLATION` - Invalid parent-child relationship
- `INVALID_ASSET_CATEGORY` - Unknown asset category
- `ASSET_CREATION_FAILED` - Asset creation error
- `ASSET_UPDATE_FAILED` - Asset update error
- `ASSET_DELETION_FAILED` - Asset deletion error (e.g., has children)

## Performance Test Considerations

### Load Testing Scenarios
1. **Bulk Asset Creation**: Create 1000+ assets in hierarchy
2. **Search Performance**: Search across large dataset
3. **Hierarchy Queries**: Deep hierarchy traversal
4. **Concurrent Operations**: Multiple users creating/updating assets

### Database Performance
- **Index Usage**: Verify compound indexes are used
- **Query Optimization**: Check aggregation pipeline performance
- **Connection Pooling**: Test under concurrent load

## Continuous Integration

### Test Pipeline
```yaml
# Example CI pipeline steps
- name: Unit Tests
  run: mvn test
  
- name: Integration Tests  
  run: mvn verify -P integration-tests
  
- name: Test Coverage Report
  run: mvn jacoco:report
  
- name: Quality Gate
  run: mvn sonar:sonar
```

### Test Reports
- **JUnit XML**: `target/surefire-reports/`
- **Coverage Report**: `target/site/jacoco/`
- **Integration Results**: `target/failsafe-reports/`

## Manual Testing Checklist

### Basic Operations
- [ ] Create customer asset
- [ ] Create depot under customer
- [ ] Create location under depot
- [ ] Create chargepoint under location
- [ ] Create EVSE under chargepoint
- [ ] Create fleet under customer
- [ ] Create vehicle under fleet

### Search and Navigation
- [ ] Search by category name
- [ ] Search by asset name
- [ ] Text search across data fields
- [ ] Get asset hierarchy
- [ ] Get direct children
- [ ] Get asset path to root

### Update Operations
- [ ] Update asset name
- [ ] Update asset data fields
- [ ] Move asset to new parent
- [ ] Soft delete asset

### Error Scenarios
- [ ] Create asset with invalid category
- [ ] Create asset with invalid parent
- [ ] Delete asset with children
- [ ] Update non-existent asset
- [ ] Create asset with missing required fields

### Performance Validation
- [ ] Create 100+ assets in hierarchy
- [ ] Search across large dataset
- [ ] Verify response times < 500ms for simple operations
- [ ] Check memory usage during bulk operations

## Test Data Cleanup

### Automated Cleanup
- Unit tests: @BeforeEach clears test data
- Integration tests: TestContainers provide isolated databases
- Repository tests: @BeforeEach with deleteAll()

### Manual Cleanup
```bash
# Connect to MongoDB and clear test data
mongo amsdb
db.AdpAssets.deleteMany({})
db.AssetSchemas.deleteMany({})
```

This comprehensive test suite ensures the Asset Management Service APIs are robust, reliable, and perform well under various scenarios.