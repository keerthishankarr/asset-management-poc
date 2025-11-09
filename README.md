# Asset Management System - EV Charging Infrastructure POC

A comprehensive, full-stack asset management system designed specifically for managing hierarchical assets in EV (Electric Vehicle) charging infrastructure. Built with Spring Boot, MongoDB, and Angular.

![Main Assets Page](docs/screenshots/01-assets-main-page.png)

## Table of Contents

- [Overview](#overview)
- [Features](#features)
- [Architecture](#architecture)
- [Asset Hierarchy](#asset-hierarchy)
- [Technology Stack](#technology-stack)
- [Getting Started](#getting-started)
- [API Documentation](#api-documentation)
- [UI Components](#ui-components)
- [Technical Implementation](#technical-implementation)
- [Screenshots](#screenshots)

## Overview

This Proof of Concept (POC) demonstrates a robust asset management system tailored for EV charging infrastructure. It manages complex hierarchical relationships between different types of assets, from high-level customers down to individual charging connectors, fleets, vehicles, and RFID tags.

**Key Objectives:**
- Manage hierarchical asset structures with strict parent-child relationships
- Provide dynamic schema-based validation for different asset types
- Enable real-time asset searching, filtering, and visualization
- Maintain audit trails for all asset operations
- Support soft deletes for data integrity

## Features

### 1. Hierarchical Asset Management

- **Strict Hierarchy Enforcement**: Validates parent-child relationships at creation/update time
- **Multiple Hierarchy Branches**: Supports both infrastructure (Customer → Depot → Location → Chargepoint → EVSE → Connector) and fleet management (Customer → Fleet → Vehicle → RFID)
- **Nested Tree Visualization**: Interactive tree view with expand/collapse functionality
- **Breadcrumb Navigation**: Easy traversal through asset hierarchy

### 2. Asset CRUD Operations

#### Create
- Dedicated creation forms for each asset category
- Parent asset selection with validation
- Real-time schema validation
- Unique asset ID generation (UUID-based)

#### Read
- Paginated asset listing (configurable page size: 10, 25, 50, 100)
- Individual asset detail views
- Side drawer for quick asset inspection
- Full-screen detail pages for comprehensive views

#### Update
- In-place editing for asset properties
- Parent asset modification with hierarchy validation
- Update timestamps and user tracking
- Optimistic locking with ETags

#### Delete
- Soft delete implementation (assets marked as deleted, not removed)
- Child asset dependency checking
- Cascade delete prevention
- Visual confirmation dialogs

### 3. Search & Filtering

**Multi-dimensional Filtering:**
- **Text Search**: Search by asset name, ID, or description
- **Category Filter**: Filter by one or multiple asset categories
- **Customer Filter**: Filter by parent customer(s)
- **Hierarchy Filter**: Filter by clicking nodes in the tree view
- **Combined Filters**: Apply multiple filters simultaneously
- **Clear Filters**: Reset all filters with one click

**Search Features:**
- Real-time search as you type
- Search across all asset properties
- Highlighted search results
- Filter persistence during navigation

### 4. Tree Hierarchy View

- **Customer-Based Root**: All trees start from Customer assets
- **Expandable Nodes**: Click to expand/collapse branches
- **Category Icons**: Visual indicators for each asset type
- **Color-Coded Categories**: Easy visual identification
- **Expand/Collapse All**: Bulk operations for tree navigation
- **Node Selection**: Click to filter table view
- **Synchronized Views**: Tree and table stay in sync

### 5. Data Table Features

**Table Capabilities:**
- **Sortable Columns**: Sort by name, category, created date, etc.
- **Pagination**: Navigate large datasets efficiently
- **Resizable Columns**: Adjust column widths as needed
- **Copy to Clipboard**: Quick copy of asset IDs
- **Clickable Asset IDs**: Open detail drawer for quick inspection
- **Delete Actions**: Context-aware delete with validation
- **Empty States**: Friendly messages when no data exists

**Columns Displayed:**
- Asset ID (clickable)
- Asset Name
- Category (color-coded badge)
- Parent Asset Name (with lookup)
- Created Date (formatted)
- Actions (Edit, Delete)

### 6. Schema Validation

- **Dynamic Schema Loading**: Schemas defined per asset category
- **Field Type Validation**: String, number, boolean, date, array, object
- **Required Field Checking**: Ensures mandatory fields are populated
- **Custom Validation Rules**: Regex patterns, min/max values, enum values
- **Nested Object Validation**: Supports complex data structures
- **Validation Error Messages**: Clear, actionable error feedback

### 7. Audit & Tracking

- **Creation Tracking**: Records who created the asset and when
- **Modification Tracking**: Tracks all updates with timestamps
- **User Information**: Stores user ID and name for accountability
- **Operation History**: Maintains operation type (Insert, Update, Delete, Move)
- **Document Timestamps**: Separate MongoDB document timestamps
- **ETags**: Optimistic concurrency control

### 8. Asset Detail Drawer

**Quick-View Features:**
- Opens from asset table by clicking asset ID
- **Metadata Section**: ID, category, parent, dates
- **Custom Data Section**: All asset-specific fields
- **Asset Links Section**: Relationships to other assets
- **Action Buttons**: Edit, Delete, Refresh
- **Close/Navigate**: Easy dismissal or navigation

### 9. Advanced Features

**Parent Asset Lookup:**
- Dynamic resolution of parent asset names
- Caches asset mappings for performance
- Handles missing parents gracefully

**Child Asset Validation:**
- Prevents deletion of assets with active children
- Lists child assets in error messages
- Cascade validation on hierarchy changes

**Real-time Updates:**
- Event-driven architecture (prepared for WebSocket integration)
- Automatic refresh after create/update/delete operations
- Optimistic UI updates

**Error Handling:**
- Global exception handler
- Detailed error responses
- User-friendly error messages
- Validation error aggregation

## Architecture

### System Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                     Frontend (Angular 16)                    │
│  ┌──────────────┐  ┌──────────────┐  ┌─────────────────┐  │
│  │ Components   │  │  Services    │  │   State Mgmt    │  │
│  │ - Asset List │  │ - AssetSvc   │  │ - LayoutState   │  │
│  │ - Tree View  │  │ - HTTP       │  │ - RxJS Subjects │  │
│  │ - Forms      │  │              │  │                 │  │
│  └──────────────┘  └──────────────┘  └─────────────────┘  │
└─────────────────────────────────────────────────────────────┘
                            ↕ HTTP/REST
┌─────────────────────────────────────────────────────────────┐
│               Backend (Spring Boot 3.2)                      │
│  ┌──────────────┐  ┌──────────────┐  ┌─────────────────┐  │
│  │ Controllers  │  │  Services    │  │   Repositories  │  │
│  │ - AssetCtrl  │  │ - AssetMgmt  │  │ - AssetRepo     │  │
│  │ - SchemaCtrl │  │ - Hierarchy  │  │ - SchemaRepo    │  │
│  │              │  │ - Validation │  │ - Custom Impl   │  │
│  └──────────────┘  └──────────────┘  └─────────────────┘  │
└─────────────────────────────────────────────────────────────┘
                            ↕ MongoDB Driver
┌─────────────────────────────────────────────────────────────┐
│                    MongoDB Database                          │
│  ┌──────────────────────────┐  ┌───────────────────────┐   │
│  │  AdpAssets Collection    │  │ AssetSchemas Collection│  │
│  │  - Documents             │  │ - Schema Definitions   │  │
│  │  - Indexes               │  │ - Validation Rules     │  │
│  └──────────────────────────┘  └───────────────────────┘   │
└─────────────────────────────────────────────────────────────┘
```

### Data Flow

**Asset Creation Flow:**
```
User Input → Angular Form → Validation → HTTP POST → Spring Controller
    → Schema Validation → Hierarchy Validation → Save to MongoDB
    → Publish Event → Return Response → Update UI
```

**Asset Search Flow:**
```
User Search → Angular Component → Build Query Parameters → HTTP GET
    → Spring Controller → Build MongoDB Query → Execute Search
    → Map to Response → Return Paginated Data → Render Table
```

## Asset Hierarchy

The system manages two parallel hierarchies:

### Infrastructure Hierarchy
```
Customer (root)
  └─ Depot
      └─ Location
          └─ Chargepoint
              └─ EVSE (Electric Vehicle Supply Equipment)
                  └─ Connector
```

### Fleet Management Hierarchy
```
Customer (root)
  └─ Fleet
      └─ Vehicle
          └─ RFID / IdTag
```

**Hierarchy Rules:**
- Each asset (except Customer) must have exactly one parent
- Parent-child relationships are strictly enforced
- Customers are root-level assets with no parent
- Deletion blocked if asset has active children
- Moving assets between parents is restricted by category rules

## Technology Stack

### Backend

| Technology | Version | Purpose |
|------------|---------|---------|
| Java | 17 | Programming language |
| Spring Boot | 3.2.0 | Application framework |
| Spring Data MongoDB | 3.2.0 | Data persistence |
| Spring Security | 3.2.0 | Security (OAuth2/JWT ready) |
| Spring Cache | 3.2.0 | Caching abstraction |
| MongoDB | 4.11+ | NoSQL database |
| Redis | N/A | Distributed caching (configured) |
| MapStruct | 1.5.5 | Object mapping |
| SpringDoc OpenAPI | 2.2.0 | API documentation |
| Micrometer | Latest | Metrics & monitoring |
| Testcontainers | 1.19.3 | Integration testing |
| Maven | 3.9+ | Build tool |

### Frontend

| Technology | Version | Purpose |
|------------|---------|---------|
| Angular | 16.2.0 | Frontend framework |
| TypeScript | 5.1.0 | Type-safe JavaScript |
| RxJS | 7.8.0 | Reactive programming |
| Ng-Zorro (Ant Design) | 16.2.0 | UI component library |
| Playwright | 1.54.1 | E2E testing |
| npm | 8.0+ | Package manager |

### Development Tools

- **Spring Boot DevTools**: Hot reload
- **Angular CLI**: Development server, build tools
- **MongoDB Compass**: Database GUI
- **Postman/Swagger UI**: API testing

## Getting Started

### Prerequisites

- **Java 17+** (check with `java -version`)
- **Maven 3.9+** (check with `mvn -version`)
- **Node.js 16+** (check with `node -version`)
- **npm 8+** (check with `npm -version`)
- **MongoDB 4.4+** (running on localhost:27017)

### Quick Start

1. **Clone the Repository**
   ```bash
   git clone <repository-url>
   cd asset-management-poc
   ```

2. **Start MongoDB**
   ```bash
   # macOS (Homebrew)
   brew services start mongodb-community

   # Linux
   sudo systemctl start mongod

   # Windows
   net start MongoDB
   ```

3. **Start Backend**
   ```bash
   # Compile and run
   mvn clean compile
   mvn spring-boot:run

   # Backend will start on http://localhost:8080
   ```

4. **Start Frontend**
   ```bash
   cd frontend/shell
   npm install
   npm start

   # Frontend will start on http://localhost:4200
   ```

5. **Access Application**
   - **Frontend**: http://localhost:4200
   - **Backend API**: http://localhost:8080/api/v1/assets
   - **API Documentation**: http://localhost:8080/swagger-ui.html
   - **Health Check**: http://localhost:8080/actuator/health

### Running Tests

**Backend Tests:**
```bash
# Run all tests
mvn test

# Run with coverage
mvn clean test jacoco:report

# Run integration tests
mvn verify
```

**Frontend Tests:**
```bash
cd frontend/shell

# Run unit tests
ng test

# Run E2E tests with Playwright
npx playwright test
```

## API Documentation

### Base URL
```
http://localhost:8080/api/v1
```

### Key Endpoints

#### Assets Management

**Get All Assets** (Paginated)
```http
GET /assets?page=0&size=20&sort=name,asc
```

**Search Assets**
```http
POST /assets/search
Content-Type: application/json

{
  "categories": ["Customer", "Depot"],
  "searchTerm": "Toronto",
  "parentAssetIds": ["customer-uuid"],
  "page": 0,
  "size": 25,
  "sortBy": "createdOn",
  "sortDirection": "DESC"
}
```

**Get Asset by ID**
```http
GET /assets/{assetId}
```

**Create Asset**
```http
POST /assets
Content-Type: application/json

{
  "categoryName": "Customer",
  "name": "Acme Corporation",
  "parentAssetId": null,
  "data": {
    "address": "123 Main St",
    "contactEmail": "contact@acme.com"
  },
  "createdBy": {
    "id": "user123",
    "name": "John Doe"
  }
}
```

**Update Asset**
```http
PUT /assets/{assetId}
Content-Type: application/json

{
  "name": "Acme Corp (Updated)",
  "data": {
    "address": "456 New St",
    "contactEmail": "info@acme.com"
  }
}
```

**Delete Asset**
```http
DELETE /assets/{assetId}
```

**Get Asset Descendants**
```http
GET /assets/{assetId}/descendants
```

#### Schema Management

**Get All Schemas**
```http
GET /assets/schemas
```

**Get Schema by Category**
```http
GET /assets/schemas/{categoryName}
```

### Response Formats

**Success Response (Asset)**
```json
{
  "assetId": "550e8400-e29b-41d4-a716-446655440000",
  "categoryName": "Customer",
  "name": "Acme Corporation",
  "parentAssetId": null,
  "parentAssetName": null,
  "data": {
    "address": "123 Main St",
    "contactEmail": "contact@acme.com"
  },
  "assetLinks": {},
  "createdOn": "2024-01-15T10:30:00",
  "lastModifiedOn": "2024-01-15T10:30:00",
  "createdBy": {
    "id": "user123",
    "name": "John Doe"
  },
  "isDeleted": false,
  "etag": "abc123"
}
```

**Error Response**
```json
{
  "timestamp": "2024-01-15T10:30:00",
  "status": 400,
  "error": "Bad Request",
  "message": "Validation failed: Invalid parent-child relationship",
  "path": "/api/v1/assets"
}
```

## UI Components

### Main Components

#### 1. Asset List Component
- **File**: `frontend/shell/src/app/components/asset-list/asset-list.component.ts`
- **Purpose**: Main table view with pagination, sorting, filtering
- **Features**:
  - Paginated data table
  - Multi-column sorting
  - Real-time search
  - Category and customer filters
  - Hierarchy tree integration
  - Asset deletion with validation

#### 2. Asset Hierarchy Component
- **File**: `frontend/shell/src/app/components/asset-hierarchy/asset-hierarchy.component.ts`
- **Purpose**: Tree view of asset hierarchy
- **Features**:
  - Expandable/collapsible nodes
  - Click to filter table
  - Search within tree
  - Expand/collapse all
  - Visual node selection

#### 3. Asset Detail Drawer
- **File**: `frontend/shell/src/app/components/asset-detail-drawer/asset-detail-drawer.component.ts`
- **Purpose**: Quick-view side panel for asset details
- **Features**:
  - Slide-in panel
  - Metadata display
  - Custom data rendering
  - Edit/delete actions
  - Close/navigate options

#### 4. Create Asset Forms
- **Files**: `create-customer`, `create-depot`, `create-location`, etc.
- **Purpose**: Category-specific creation forms
- **Features**:
  - Parent asset selection
  - Custom field inputs
  - Real-time validation
  - Error handling
  - Success navigation

### Services

#### Asset Service
- **File**: `frontend/shell/src/app/services/asset.service.ts`
- **Purpose**: HTTP communication with backend API
- **Methods**:
  - `getAssets(page, size)`: Fetch paginated assets
  - `getAssetsWithFilters(...)`: Advanced search
  - `getAssetById(id)`: Fetch single asset
  - `createAsset(request)`: Create new asset
  - `updateAsset(id, request)`: Update existing
  - `deleteAsset(id)`: Soft delete asset
  - `getAssetDescendants(id)`: Get children
  - `getCustomers()`: Get all customers

#### Layout State Service
- **File**: `frontend/shell/src/app/services/layout-state.service.ts`
- **Purpose**: Cross-component state management
- **Features**:
  - Selected asset tracking
  - Hierarchy filter synchronization
  - Tree-table coordination
  - RxJS Subjects for reactivity

## Technical Implementation

### Backend Architecture

#### 1. Repository Layer

**Custom Repository Implementation**
```java
@Repository
public class AssetRepositoryCustomImpl implements AssetRepositoryCustom {

    @Override
    public Page<Asset> searchAssets(AssetSearchCriteria criteria, Pageable pageable) {
        Query query = new Query();

        // Text search
        if (criteria.getSearchTerm() != null) {
            Criteria searchCriteria = new Criteria().orOperator(
                Criteria.where("metadata.name").regex(criteria.getSearchTerm(), "i"),
                Criteria.where("metadata.assetId").regex(criteria.getSearchTerm(), "i")
            );
            query.addCriteria(searchCriteria);
        }

        // Category filter
        if (criteria.getCategories() != null && !criteria.getCategories().isEmpty()) {
            query.addCriteria(Criteria.where("metadata.categoryName").in(criteria.getCategories()));
        }

        // Exclude deleted
        query.addCriteria(Criteria.where("metadata.isDeleted").is(false));

        // Pagination & sorting
        query.with(pageable);

        return PageableExecutionUtils.getPage(
            mongoTemplate.find(query, Asset.class),
            pageable,
            () -> mongoTemplate.count(query, Asset.class)
        );
    }
}
```

#### 2. Service Layer

**Hierarchy Validation**
```java
@Service
public class HierarchyService {

    public void validateParentChild(String parentAssetId, String childCategory) {
        // Root validation (Customers)
        if (parentAssetId == null || parentAssetId.isEmpty()) {
            if (!childCategory.equalsIgnoreCase("Customer")) {
                throw new HierarchyViolationException(
                    "Only Customer assets can be root-level assets"
                );
            }
            return;
        }

        // Get parent asset
        Asset parent = assetRepository.findByMetadataAssetId(parentAssetId)
            .orElseThrow(() -> new AssetNotFoundException(
                "Parent asset not found: " + parentAssetId
            ));

        // Validate relationship
        if (!AssetCategory.isValidParentChild(
                parent.getCategoryName(),
                childCategory)) {
            throw new HierarchyViolationException(
                String.format("Invalid hierarchy: %s cannot be child of %s",
                    childCategory, parent.getCategoryName())
            );
        }
    }
}
```

**Schema Validation**
```java
@Service
public class SchemaValidationService {

    public void validateAssetData(String categoryName, Map<String, Object> data) {
        AssetSchema schema = schemaRepository.findByCategoryName(categoryName)
            .orElseThrow(() -> new ValidationException(
                "Schema not found for category: " + categoryName
            ));

        List<String> errors = new ArrayList<>();

        // Validate required fields
        for (Map.Entry<String, FieldDefinition> entry : schema.getFields().entrySet()) {
            String fieldName = entry.getKey();
            FieldDefinition field = entry.getValue();

            if (field.isRequired() && !data.containsKey(fieldName)) {
                errors.add("Required field missing: " + fieldName);
            }

            if (data.containsKey(fieldName)) {
                Object value = data.get(fieldName);
                validateFieldType(fieldName, value, field, errors);
                validateFieldConstraints(fieldName, value, field, errors);
            }
        }

        if (!errors.isEmpty()) {
            throw new ValidationException("Validation failed: " +
                String.join(", ", errors));
        }
    }
}
```

#### 3. Caching Strategy

**Cache Configuration**
```java
@EnableCaching
@Configuration
public class CacheConfig {

    @Bean
    public CacheManager cacheManager() {
        SimpleCacheManager cacheManager = new SimpleCacheManager();
        cacheManager.setCaches(Arrays.asList(
            new ConcurrentMapCache("assets"),
            new ConcurrentMapCache("schemas"),
            new ConcurrentMapCache("hierarchies")
        ));
        return cacheManager;
    }
}

// Usage in service
@Cacheable(value = "assets", key = "#assetId")
public AssetResponse getAsset(String assetId) {
    // ...
}

@CacheEvict(value = "assets", key = "#assetId")
public void deleteAsset(String assetId) {
    // ...
}
```

#### 4. Event-Driven Architecture

**Asset Events**
```java
// Event definition
public class AssetCreatedEvent extends ApplicationEvent {
    private final Asset asset;

    public AssetCreatedEvent(Object source, Asset asset) {
        super(source);
        this.asset = asset;
    }
}

// Publishing events
@Service
public class AssetManagementService {

    @Autowired
    private ApplicationEventPublisher eventPublisher;

    public AssetResponse createAsset(CreateAssetRequest request) {
        Asset savedAsset = assetRepository.save(asset);

        // Publish event for real-time notifications
        eventPublisher.publishEvent(
            new AssetCreatedEvent(this, savedAsset)
        );

        return mapper.toResponse(savedAsset);
    }
}

// Event listeners (prepared for WebSocket integration)
@Component
public class AssetEventListener {

    @EventListener
    public void handleAssetCreated(AssetCreatedEvent event) {
        // Broadcast to WebSocket clients
        // Update caches
        // Trigger workflows
    }
}
```

### Frontend Architecture

#### 1. Component Communication

**Layout State Service (RxJS)**
```typescript
@Injectable({ providedIn: 'root' })
export class LayoutStateService {
  private selectedAssetSubject = new BehaviorSubject<Asset | null>(null);
  private hierarchyFilterSubject = new BehaviorSubject<string>('');
  private hierarchyNodeFilterSubject = new BehaviorSubject<Asset | null>(null);

  selectedAsset$ = this.selectedAssetSubject.asObservable();
  hierarchyFilter$ = this.hierarchyFilterSubject.asObservable();
  hierarchyNodeFilter$ = this.hierarchyNodeFilterSubject.asObservable();

  setSelectedAsset(asset: Asset | null): void {
    this.selectedAssetSubject.next(asset);
  }

  setHierarchyFilter(filter: string): void {
    this.hierarchyFilterSubject.next(filter);
  }

  setHierarchyNodeFilter(asset: Asset | null): void {
    this.hierarchyNodeFilterSubject.next(asset);
  }
}
```

#### 2. HTTP Interceptors

**Error Handling**
```typescript
@Injectable()
export class ErrorInterceptor implements HttpInterceptor {
  intercept(req: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {
    return next.handle(req).pipe(
      catchError((error: HttpErrorResponse) => {
        let errorMessage = 'An error occurred';

        if (error.error instanceof ErrorEvent) {
          // Client-side error
          errorMessage = error.error.message;
        } else {
          // Server-side error
          errorMessage = error.error.message || error.statusText;
        }

        this.messageService.error(errorMessage);
        return throwError(() => error);
      })
    );
  }
}
```

#### 3. State Management Patterns

**Component State**
```typescript
export class AssetListComponent implements OnInit, OnDestroy {
  // Data state
  assets: Asset[] = [];
  loading = false;
  total = 0;

  // UI state
  pageIndex = 0;
  pageSize = 25;
  searchTerm = '';
  selectedCategories: string[] = [];

  // Pending state (for apply/cancel pattern)
  pendingSearchTerm = '';
  pendingSelectedCategories: string[] = [];

  // Subscriptions
  private destroy$ = new Subject<void>();

  ngOnInit(): void {
    // Subscribe to state changes
    this.layoutStateService.hierarchyNodeFilter$
      .pipe(takeUntil(this.destroy$))
      .subscribe(asset => {
        if (asset) {
          this.applyHierarchyFilter(asset);
        }
      });

    this.loadAssets();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }
}
```

### Database Design

#### MongoDB Schema

**AdpAssets Collection**
```javascript
{
  "_id": ObjectId("..."),
  "metadata": {
    "assetId": "550e8400-e29b-41d4-a716-446655440000", // UUID
    "categoryName": "Customer",
    "name": "Acme Corporation",
    "parentAssetId": null,
    "parentAssetName": null,
    "createdOn": ISODate("2024-01-15T10:30:00Z"),
    "lastModifiedOn": ISODate("2024-01-15T10:30:00Z"),
    "operationType": "AssetInsert",
    "isTestAsset": false,
    "isDeleted": false,
    "parentPending": false,
    "etag": "abc123",
    "createdBy": {
      "Id": "user123",
      "name": "John Doe"
    }
  },
  "data": {
    "address": "123 Main St",
    "city": "Toronto",
    "province": "ON",
    "postalCode": "M5H 2N2",
    "contactEmail": "contact@acme.com",
    "contactPhone": "+1-416-555-0100"
  },
  "assetLinks": {},
  "messageDigest": "sha256-hash",
  "docCreatedDate": ISODate("2024-01-15T10:30:00Z"),
  "docUpdatedDate": ISODate("2024-01-15T10:30:00Z")
}
```

**Indexes**
```javascript
db.AdpAssets.createIndex({ "metadata.assetId": 1 }, { unique: true });
db.AdpAssets.createIndex({ "metadata.categoryName": 1 });
db.AdpAssets.createIndex({ "metadata.parentAssetId": 1 });
db.AdpAssets.createIndex({ "metadata.isDeleted": 1 });
db.AdpAssets.createIndex({
  "metadata.categoryName": 1,
  "metadata.parentAssetId": 1
});
db.AdpAssets.createIndex({
  "metadata.parentAssetId": 1,
  "metadata.createdOn": -1
});
db.AdpAssets.createIndex({
  "metadata.isDeleted": 1,
  "metadata.createdOn": -1
});
```

**AssetSchemas Collection**
```javascript
{
  "_id": ObjectId("..."),
  "categoryName": "Customer",
  "description": "Customer asset schema",
  "fields": {
    "address": {
      "type": "string",
      "required": true,
      "description": "Physical address"
    },
    "contactEmail": {
      "type": "string",
      "required": true,
      "pattern": "^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\\.[a-zA-Z]{2,}$"
    }
  },
  "hierarchyRules": {
    "allowedParents": [],
    "allowedChildren": ["Depot", "Fleet"],
    "maxChildren": null
  },
  "validationRules": {
    "customValidations": []
  }
}
```

### Performance Optimizations

1. **Database Indexing**: Strategic indexes on frequently queried fields
2. **Pagination**: All list APIs return paginated data
3. **Caching**: Redis-backed caching for frequently accessed assets
4. **Lazy Loading**: Tree nodes load children on expansion
5. **Debounced Search**: Search triggers after user stops typing
6. **Virtual Scrolling**: Handles large lists efficiently (ready for implementation)
7. **Change Detection**: OnPush strategy for Angular components (where applicable)

### Security Considerations

**Prepared Security Features** (Currently disabled for POC):

1. **Authentication**: OAuth2/JWT integration ready
2. **Authorization**: Role-based access control (RBAC) prepared
3. **CORS**: Configured for specific origins
4. **SQL Injection**: N/A (NoSQL database)
5. **XSS**: Angular's built-in sanitization
6. **CSRF**: Token-based protection ready
7. **Rate Limiting**: API throttling prepared
8. **Audit Logging**: User actions tracked

**Current State**: Security auto-configuration disabled for development convenience:
```java
@SpringBootApplication(exclude = {
    SecurityAutoConfiguration.class,
    UserDetailsServiceAutoConfiguration.class,
    ManagementWebSecurityAutoConfiguration.class
})
```

## Screenshots

### 1. Main Assets Page - Combined View
![Main Assets Page](docs/screenshots/01-assets-main-page.png)
*The main `/assets` page showing the combined layout with hierarchy tree on the left and asset table on the right. Features visible include search bar, filter controls, action buttons, and paginated data table.*

### 2. Hierarchy Tree Fully Expanded
![Hierarchy Tree Expanded](docs/screenshots/02-assets-tree-expanded.png)
*Asset hierarchy tree with all nodes expanded, showing the complete customer-depot-location structure. Tree nodes are color-coded by category and display icons for easy identification.*

### 3. Search Filter Applied
![Search Filter](docs/screenshots/03-assets-search-filter.png)
*Assets page with search filter applied, demonstrating real-time filtering of assets. The table dynamically updates to show only matching results.*

### 4. Create Customer Form
![Create Customer Form](docs/screenshots/05-create-customer.png)
*Customer asset creation form at `/assets/create/customer`. Shows form fields for customer details including name, address, contact information, and other customer-specific attributes.*

### 5. Create Depot Form
![Create Depot Form](docs/screenshots/06-create-depot.png)
*Depot asset creation form at `/assets/create/depot`. Includes parent customer selection dropdown and depot-specific fields like location and capacity information.*

### 6. Create Location Form
![Create Location Form](docs/screenshots/07-create-location.png)
*Location asset creation form at `/assets/create/location`. Features fields for physical location details and parent depot selection.*

### 7. Create Chargepoint Form
![Create Chargepoint Form](docs/screenshots/08-create-chargepoint.png)
*Chargepoint asset creation form at `/assets/create/chargepoint`. Displays chargepoint-specific fields including power capacity, connector types, and parent location selection.*

### 8. Create EVSE Form
![Create EVSE Form](docs/screenshots/09-create-evse.png)
*EVSE (Electric Vehicle Supply Equipment) creation form at `/assets/create/evse`. Shows comprehensive form with technical specifications, power ratings, communication protocols, and parent chargepoint selection.*

### 9. Create Fleet Form
![Create Fleet Form](docs/screenshots/10-create-fleet.png)
*Fleet asset creation form at `/assets/create/fleet`. Includes fields for fleet management details and parent customer association.*

### 10. Create Vehicle Form
![Create Vehicle Form](docs/screenshots/11-create-vehicle.png)
*Vehicle asset creation form at `/assets/create/vehicle`. Comprehensive form showing vehicle details including VIN, make, model, year, battery capacity, and parent fleet selection.*

### 11. Asset Detail Drawer
![Asset Detail Drawer](docs/screenshots/12-asset-detail-drawer.png)
*Side drawer showing detailed asset information. Opens when clicking on an asset ID in the table. Displays metadata, custom data fields, asset links, and action buttons (Edit, Delete, Refresh).*

### 12. Tree Node Selected with Filtered Table
![Tree Node Selected](docs/screenshots/13-tree-node-selected.png)
*Demonstration of tree-table synchronization. When a node is selected in the hierarchy tree, the table automatically filters to show only assets under that node and its descendants.*

### 13. Pagination Controls
![Pagination](docs/screenshots/14-pagination.png)
*Asset table pagination controls showing page size options (10, 25, 50, 100), current page indicator, and navigation buttons. Efficiently handles large datasets with server-side pagination.*

## Development Workflow

### Git Workflow

**Current Branch**: `feature/evse-view-and-edit`
**Main Branch**: `main`

```bash
# Create feature branch
git checkout -b feature/your-feature-name

# Make changes and commit
git add .
git commit -m "feat: add new feature description"

# Push to remote
git push origin feature/your-feature-name

# Create merge request to main
```

### Commit Message Convention

```
feat: Add new feature
fix: Fix bug in component
docs: Update documentation
style: Code formatting
refactor: Code refactoring
test: Add tests
chore: Build/config changes
```

## Testing

### Test Coverage

**Backend**:
- Unit tests for services and controllers
- Integration tests with Testcontainers
- Repository tests with embedded MongoDB
- Validation logic tests

**Frontend**:
- Component unit tests with Jasmine/Karma
- E2E tests with Playwright
- Service mocking with RxJS marble testing

### Running Specific Tests

```bash
# Backend: Run specific test class
mvn test -Dtest=AssetManagementServiceTest

# Backend: Run tests for specific package
mvn test -Dtest=com.siemens.asset.management.service.*

# Frontend: Run specific spec
ng test --include='**/asset-list.component.spec.ts'

# Frontend: Run Playwright tests in headed mode
npx playwright test --headed
```

## Troubleshooting

### Common Issues

**Issue**: Port already in use
```bash
# Kill process on port 8080 (backend)
lsof -ti:8080 | xargs kill -9

# Kill process on port 4200 (frontend)
lsof -ti:4200 | xargs kill -9
```

**Issue**: MongoDB connection refused
```bash
# Check if MongoDB is running
brew services list | grep mongodb

# Start MongoDB
brew services start mongodb-community
```

**Issue**: Angular compilation errors
```bash
cd frontend/shell
rm -rf node_modules .angular package-lock.json
npm install
npm start
```

**Issue**: Backend build fails
```bash
mvn clean install -DskipTests
```

## Future Enhancements

### Planned Features

1. **Real-time Notifications**: WebSocket integration for live updates
2. **Bulk Operations**: Multi-select for batch delete/update/move
3. **Asset Import/Export**: CSV/Excel import and export
4. **Advanced Search**: Full-text search with Elasticsearch
5. **Asset History**: View complete audit trail for each asset
6. **Asset Relationships**: Visualize connections between assets
7. **Map Integration**: Geographic visualization of depot/location assets
8. **Mobile App**: React Native or Flutter mobile application
9. **Reporting**: Pre-built reports and custom report builder
10. **Notifications**: Email/SMS alerts for asset events
11. **Multi-tenancy**: Support for multiple organizations
12. **Asset Templates**: Quick creation from templates
13. **Workflow Engine**: Approval workflows for asset operations
14. **Analytics Dashboard**: Insights and KPIs
15. **API Rate Limiting**: Prevent abuse with throttling

### Technical Debt

- Enable security features for production
- Add comprehensive error boundaries
- Implement proper logging strategy (ELK stack)
- Add performance monitoring (APM)
- Implement database migrations
- Add API versioning strategy
- Containerize with Docker/Kubernetes
- Set up CI/CD pipelines
- Add code coverage thresholds

## Contributing

### Setup Development Environment

1. Install prerequisites
2. Clone repository
3. Follow setup guide in [SETUP.md](SETUP.md)
4. Create feature branch
5. Make changes
6. Run tests
7. Submit pull request

### Code Style

**Java**: Follow Google Java Style Guide
**TypeScript/Angular**: Follow Angular Style Guide
**Formatting**: Use IDE formatters (provided configs)

## License

This is a Proof of Concept developed by Siemens. All rights reserved.

## Contact & Support

For questions, issues, or contributions, please contact the development team or create an issue in the repository.

---

**Built with** ❤️ **by the Siemens ETP Team**

Last Updated: November 2024
