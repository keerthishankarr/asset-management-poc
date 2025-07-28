# Asset Management Service - Complete Implementation Prompt

## Overview
Please build a complete Asset Management Service with Java Spring Boot backend and Angular micro frontend using Single-SPA. This system manages hierarchical assets for EV charging infrastructure.

## Asset Hierarchy Structure
```
Customer (root, no parent)
├── Depot → Location → Chargepoint → EVSE → Connector
└── Fleet → Vehicle → RFID
```

## MongoDB Document Structure
```javascript
{
  "_id": ObjectId("..."),
  "metadata": {
    "parentAssetName": "parent-name",
    "categoryName": "chargepoint",
    "name": "asset-name",
    "createdOn": ISODate("..."),
    "lastModifiedOn": ISODate("..."),
    "operationType": "AssetInsert|AssetUpdate",
    "assetId": "unique-id",
    "parentAssetId": "parent-id", // null for customers
    "isTestAsset": false,
    "isDeleted": false
  },
  "data": {
    // Asset-specific fields based on categoryName
  },
  "assetLinks": {},
  "docCreatedDate": ISODate("..."),
  "docUpdatedDate": ISODate("...")
}
```

## Asset Type Field Definitions

### Customer Fields (data section):
- id, description, email, phoneNos, country, state, zipcode

### Depot Fields (data section):
- id, supplyVoltage, timezone, gridConnection, localGeneration, energySupplier, tariffID, chargingDuringNonOperatingHours, totalLoadLimit, primaryLoadLimit, chargingLoadLimit, geoFenceCoordinates, depotRadius, electricalSupply, allowGuestCharging, address1, city, state, country, zipcode, primaryContactName, primaryContactPhone, primaryContactEmail, secondaryContactName, secondaryContactPhone, secondaryContactEmail

### Location Fields (data section):
- id, chargingDuringNonOperatingHours, allowGuestCharging, operatingHours, loadLimit, address1, latitude, longitude, email, phoneNos, country, state, zipcode, city

### Chargepoint Fields (data section):
- id, numberofEVSE, nominalVoltage, nominalCurrent, connectionProtocol, OCPPURL, lifecycleStatus, maxCurrent, version, latitude, longitude, serialNo, manufacturer, efficiency, maxPower, powerFactor, powerBlockOutput, noOfPowerBlocks, commissioningDate, phases, subtype, chargingRateUnit, locationtype, model, productSerialNumber, authorizationState, firmwareVersion, type, LCFS_FSE_ID, Charger_Location_Type

### EVSE Fields (data section):
- id, images, nominalCurrent, locationtype, uid, evseId, manufacturer, serialNo, version, commissioningDate, lifecycleStatus, firmwareVersion, connectors (array), subtype, capabilities, parkingRestrictions, maxPower, efficiency, powerFactor, nominalVoltage, authorizationsSupported, type, latitude, longitude

### Fleet Fields (data section):
- id, timezone, primaryDepot, primaryContactName, primaryContactPhone, primaryContactEmail, secondaryContactName, secondaryContactPhone, secondaryContactEmail, email, phoneNos, country, state, zipcode, city

### Vehicle Fields (data section):
- id, vehicleType, homeDepotId, telemetryVendor, vehicleVendorModel, vehicleProductionMonthYearDate, vehicleFirmwareVersion, commissioningDate, consumptionFactor, lifecycleStatus, homeDepot, odometerReading, evid, vin, licensePlate, length, capacity, make, batteryCapacity, balancingSoC, balancingPower, balancingDuration, socketType, socketVariant, preConditioningEnabled, preConditioningType, maxSoc, maxPower, maxCurrent, primaryDepot, Home_Reimbursed, Depot_Managed, Cost_Center

## Requirements

### Backend (Java Spring Boot 3.x)
1. **Project Structure**: Standard Maven project with proper package organization
2. **Dependencies**: Spring Boot 3.x, Spring Data MongoDB, Spring Security, Spring Web, Validation, Actuator
3. **Database**: MongoDB with database "amsdb", collection "AdpAssets"
4. **APIs Required**:
   - `GET /api/v1/assets` - List assets with pagination and filtering
   - `POST /api/v1/assets` - Create new asset
   - `GET /api/v1/assets/{assetId}` - Get asset by ID
   - `PUT /api/v1/assets/{assetId}` - Update asset
   - `DELETE /api/v1/assets/{assetId}` - Delete asset (soft delete)
   - `GET /api/v1/assets/hierarchy` - Get full hierarchy
   - `GET /api/v1/assets/{assetId}/children` - Get direct children
   - `GET /api/v1/assets/search` - Search assets with name and category filters
   - `GET /api/v1/schemas/{assetType}` - Get schema for asset type

5. **Features**:
   - Dynamic validation based on asset type
   - Hierarchy validation (parent-child relationships)
   - Soft delete functionality
   - Search and filtering
   - Proper error handling with custom exceptions
   - Event publishing for real-time updates
   - Caching for schemas and frequently accessed data
   - Custom MongoDB repositories with aggregation queries
   - Request/Response DTOs with proper mapping
   - OpenAPI documentation

### Frontend (Angular 17+ with Single-SPA)
1. **Architecture**: 
   - Shell application (Single-SPA root config)
   - Asset Management micro frontend
   - Search & Filter micro frontend
   - Shared services library

2. **UI Requirements**:
   - Hierarchical tree navigation with expand/collapse
   - Search bar with real-time filtering
   - Category filter dropdown
   - Create new customer button (root asset)
   - Dynamic forms based on asset type schemas
   - Asset detail view with sections
   - CRUD operations with confirmation dialogs
   - Breadcrumb navigation
   - Loading states and error handling
   - Responsive design with NG-Zorro components

3. **Key Features**:
   - Inter-MFE communication via event bus
   - Shared state management
   - Real-time updates via WebSocket (optional)
   - Form validation matching backend schemas
   - Virtual scrolling for large lists
   - Optimistic updates
   - Error boundaries and retry mechanisms

## Technical Specifications

### Backend Implementation Details:
- Use Java 17+ with Spring Boot 3.x
- Implement proper service layer with @Service, @Repository, @Controller
- Use Spring Data MongoDB with custom repository methods
- Implement DTOs with validation annotations
- Use MapStruct or manual mapping for entity/DTO conversion
- Implement global exception handler
- Add Spring Security with JWT (basic setup)
- Include Actuator endpoints for monitoring
- Use proper logging with SLF4J
- Implement caching with @Cacheable
- Add proper CORS configuration
- Include comprehensive unit tests

### Frontend Implementation Details:
- Use Angular 17+ with standalone components where appropriate
- Implement Single-SPA configuration with proper module loading
- Use NG-Zorro for UI components (tree, forms, tables, modals)
- Implement reactive forms with dynamic validation
- Use RxJS for state management and HTTP communication
- Add proper TypeScript interfaces matching backend DTOs
- Implement error handling and loading states
- Use OnPush change detection for performance
- Add proper routing within micro frontends
- Include unit tests with Jasmine/Karma

### Database Considerations:
- Create proper indexes for performance (assetId, parentAssetId, categoryName)
- Use MongoDB aggregation pipelines for hierarchy queries
- Implement soft delete pattern
- Add proper connection pooling configuration

## Deliverables Requested:

### Backend Files:
1. **Main Application Class** with Spring Boot configuration
2. **Entity Classes** (Asset, AssetSchema) with MongoDB annotations
3. **Repository Classes** with custom query methods
4. **Service Classes** with business logic and validation
5. **Controller Classes** with REST endpoints
6. **DTO Classes** for requests and responses
7. **Exception Classes** and global exception handler
8. **Configuration Classes** (MongoDB, Security, CORS, Cache)
9. **Test Classes** (unit tests for key components)
10. **application.yml** with all necessary configuration
11. **pom.xml** with all dependencies

### Frontend Files:
1. **Single-SPA root config** application
2. **Asset Management MFE** (complete Angular application)
3. **Search Filter MFE** (complete Angular application)
4. **Shared library** with common services and models
5. **Component files** (.ts, .html, .scss) for all UI components
6. **Service files** for HTTP communication and state management
7. **Model/Interface files** for TypeScript types
8. **Module files** for proper Angular organization
9. **package.json** files for each application
10. **webpack.config.js** for module federation
11. **Unit test files** for key components

### Additional Files:
1. **Docker files** for containerization
2. **Kubernetes manifests** for deployment
3. **README.md** with setup and running instructions
4. **API documentation** (OpenAPI/Swagger)

## Implementation Guidelines:

### Code Quality:
- Follow SOLID principles and clean code practices
- Use proper naming conventions (camelCase for Java, kebab-case for Angular)
- Add comprehensive comments and documentation
- Implement proper error handling and validation
- Use dependency injection throughout
- Follow REST API best practices
- Implement proper logging levels

### Performance Considerations:
- Use pagination for large datasets
- Implement proper caching strategies
- Use lazy loading for Angular modules
- Optimize MongoDB queries with proper indexing
- Use virtual scrolling for large lists
- Implement proper connection pooling

### Security:
- Implement proper input validation
- Use parameterized queries to prevent injection
- Add CORS configuration for micro frontends
- Implement basic JWT authentication
- Add proper error messages without exposing sensitive data

## Sample Data:
Please include sample data creation scripts or fixtures for testing with a few customers, depots, locations, chargepoints, fleets, and vehicles to demonstrate the hierarchy.

---

**Please provide complete, production-ready code for all components. Start with the backend implementation first, then the frontend micro applications. Ensure all code is properly structured, documented, and follows best practices for enterprise applications.**