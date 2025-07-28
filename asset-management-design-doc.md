# Asset Management Service - Design Document

## Table of Contents
1. [Overview](#overview)
2. [System Architecture](#system-architecture)
3. [Frontend Architecture](#frontend-architecture)
4. [Backend Architecture](#backend-architecture)
5. [Database Design](#database-design)
6. [API Design](#api-design)
7. [Security Architecture](#security-architecture)
8. [Development Guidelines](#development-guidelines)
9. [Deployment Strategy](#deployment-strategy)
10. [Monitoring & Observability](#monitoring--observability)
11. [Testing Strategy](#testing-strategy)
12. [Performance Considerations](#performance-considerations)

---

## Overview

### Purpose
The Asset Management Service provides a comprehensive solution for managing hierarchical assets in an EV charging infrastructure. The system supports CRUD operations, hierarchical navigation, search/filtering, and real-time updates across a distributed micro frontend architecture.

### Business Context
The service manages the complete asset hierarchy:
- **Customer** (root) → **Depot** → **Location** → **Chargepoint** → **EVSE** → **Connector**
- **Customer** (root) → **Fleet** → **Vehicle** → **RFID**

### Key Requirements
- **Hierarchical Asset Management**: Support for complex parent-child relationships
- **Micro Frontend Architecture**: Independent development and deployment
- **Real-time Updates**: Live data synchronization across components
- **Scalability**: Handle thousands of assets with responsive performance
- **Security**: Role-based access control and data protection
- **Extensibility**: Support for new asset types and fields

---

## System Architecture

### High-Level Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                  Micro Frontend Layer                       │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐        │
│  │ Shell App   │  │ Asset MFE   │  │ Search MFE  │        │
│  │ (Single-SPA)│  │ (Angular)   │  │ (Angular)   │        │
│  └─────────────┘  └─────────────┘  └─────────────┘        │
└─────────────────────────────────────────────────────────────┘
                              │
                    ┌─────────────────┐
                    │   API Gateway   │
                    │ (Spring Cloud)  │
                    └─────────────────┘
                              │
┌─────────────────────────────────────────────────────────────┐
│                   Backend Services Layer                    │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐        │
│  │ Asset Mgmt  │  │ Schema Svc  │  │ Auth Service│        │
│  │ Service     │  │ (Spring)    │  │ (Spring)    │        │
│  │ (Spring)    │  └─────────────┘  └─────────────┘        │
│  └─────────────┘                                           │
└─────────────────────────────────────────────────────────────┘
                              │
                    ┌─────────────────┐
                    │    MongoDB      │
                    │   (amsdb)       │
                    └─────────────────┘
```

### Technology Stack

**Frontend:**
- Single-SPA 6.x (Micro Frontend Orchestration)
- Angular 17+ (Individual Micro Frontends)
- NG-Zorro (UI Component Library)
- RxJS (State Management & Communication)
- Webpack Module Federation

**Backend:**
- Java 17+
- Spring Boot 3.x
- Spring Data MongoDB
- Spring Security
- Spring Cloud Gateway

**Database:**
- MongoDB 6.x+

**Infrastructure:**
- Docker & Kubernetes
- Redis (Caching)
- Nginx (Load Balancing)

---

## Frontend Architecture

### Micro Frontend Structure

#### Shell Application (Root Config)
```typescript
// root-config/src/main.ts
import { registerApplication, start } from 'single-spa';

registerApplication({
  name: '@asset-mgmt/shell',
  app: () => import('@asset-mgmt/shell'),
  activeWhen: ['/'],
});

registerApplication({
  name: '@asset-mgmt/asset-management',
  app: () => import('@asset-mgmt/asset-management'),
  activeWhen: ['/assets'],
});

registerApplication({
  name: '@asset-mgmt/search-filter',
  app: () => import('@asset-mgmt/search-filter'),
  activeWhen: ['/search'],
});

start();
```

#### Asset Management Micro Frontend
```typescript
// apps/asset-management/src/app/app.module.ts
@NgModule({
  imports: [
    CommonModule,
    HttpClientModule,
    NgZorroAntdModule,
    SharedModule, // Shared utilities and services
  ],
  declarations: [
    AssetTreeComponent,
    AssetFormComponent,
    AssetDetailComponent,
  ],
  providers: [
    AssetService,
    HierarchyService,
  ],
})
export class AssetManagementModule {}
```

#### Search & Filter Micro Frontend
```typescript
// apps/search-filter/src/app/search.module.ts
@NgModule({
  imports: [
    CommonModule,
    ReactiveFormsModule,
    NgZorroAntdModule,
    SharedModule,
  ],
  declarations: [
    SearchComponent,
    FilterComponent,
    ResultsComponent,
  ],
  providers: [
    SearchService,
  ],
})
export class SearchModule {}
```

### Inter-MFE Communication

#### Event Bus Implementation
```typescript
// shared/src/lib/event-bus.service.ts
@Injectable({ providedIn: 'root' })
export class EventBusService {
  private eventSubject = new Subject<MFEEvent>();
  public events$ = this.eventSubject.asObservable();

  emit(event: MFEEvent): void {
    this.eventSubject.next(event);
    // Also emit as custom DOM event for non-Angular MFEs
    window.dispatchEvent(new CustomEvent('mfe-event', { detail: event }));
  }

  subscribe(eventType: string): Observable<any> {
    return this.events$.pipe(
      filter(event => event.type === eventType),
      map(event => event.payload)
    );
  }
}

interface MFEEvent {
  type: string;
  payload: any;
  source: string;
  timestamp: number;
}
```

#### Shared State Management
```typescript
// shared/src/lib/state/asset-state.service.ts
@Injectable({ providedIn: 'root' })
export class AssetStateService {
  private selectedAssetSubject = new BehaviorSubject<Asset | null>(null);
  public selectedAsset$ = this.selectedAssetSubject.asObservable();

  private hierarchySubject = new BehaviorSubject<Asset[]>([]);
  public hierarchy$ = this.hierarchySubject.asObservable();

  selectAsset(asset: Asset): void {
    this.selectedAssetSubject.next(asset);
    this.eventBus.emit({
      type: 'ASSET_SELECTED',
      payload: asset,
      source: 'asset-state',
      timestamp: Date.now()
    });
  }

  updateHierarchy(assets: Asset[]): void {
    this.hierarchySubject.next(assets);
    this.eventBus.emit({
      type: 'HIERARCHY_UPDATED',
      payload: assets,
      source: 'asset-state',
      timestamp: Date.now()
    });
  }
}
```

---

## Backend Architecture

### Service Layer Design

#### Asset Management Service
```java
// AssetManagementService.java
@Service
@Transactional
public class AssetManagementService {
    
    private final AssetRepository assetRepository;
    private final SchemaValidationService schemaValidationService;
    private final HierarchyService hierarchyService;
    private final ApplicationEventPublisher eventPublisher;
    
    public AssetResponse createAsset(CreateAssetRequest request) {
        // Validate asset data against schema
        schemaValidationService.validate(request);
        
        // Check hierarchy constraints
        hierarchyService.validateParentChild(request.getParentAssetId(), 
                                           request.getCategoryName());
        
        Asset asset = buildAsset(request);
        Asset savedAsset = assetRepository.save(asset);
        
        // Publish event for real-time updates
        eventPublisher.publishEvent(new AssetCreatedEvent(savedAsset));
        
        return AssetMapper.toResponse(savedAsset);
    }
    
    public List<AssetResponse> getAssetHierarchy(String parentAssetId) {
        return assetRepository.findHierarchyByParentId(parentAssetId)
                .stream()
                .map(AssetMapper::toResponse)
                .collect(Collectors.toList());
    }
    
    public Page<AssetResponse> searchAssets(AssetSearchCriteria criteria, 
                                          Pageable pageable) {
        return assetRepository.findByCriteria(criteria, pageable)
                .map(AssetMapper::toResponse);
    }
}
```

#### Schema Service
```java
// SchemaService.java
@Service
public class SchemaService {
    
    private final SchemaRepository schemaRepository;
    private final CacheManager cacheManager;
    
    @Cacheable("asset-schemas")
    public AssetSchema getSchemaByType(String assetType) {
        return schemaRepository.findByAssetType(assetType)
                .orElseThrow(() -> new SchemaNotFoundException(assetType));
    }
    
    public void validateAssetData(String assetType, Map<String, Object> data) {
        AssetSchema schema = getSchemaByType(assetType);
        
        for (FieldDefinition field : schema.getFields()) {
            validateField(field, data.get(field.getName()));
        }
    }
    
    private void validateField(FieldDefinition field, Object value) {
        if (field.isRequired() && value == null) {
            throw new ValidationException("Required field missing: " + field.getName());
        }
        
        if (value != null && !field.getType().isValidValue(value)) {
            throw new ValidationException("Invalid value for field: " + field.getName());
        }
    }
}
```

### Repository Layer

#### Custom MongoDB Repository
```java
// AssetRepositoryCustomImpl.java
@Repository
public class AssetRepositoryCustomImpl implements AssetRepositoryCustom {
    
    private final MongoTemplate mongoTemplate;
    
    @Override
    public List<Asset> findHierarchyByParentId(String parentAssetId) {
        Aggregation aggregation = Aggregation.newAggregation(
            Aggregation.match(Criteria.where("metadata.parentAssetId").is(parentAssetId)),
            Aggregation.graphLookup("AdpAssets")
                .startWith("metadata.assetId")
                .connectFrom("metadata.assetId")
                .connectTo("metadata.parentAssetId")
                .as("children"),
            Aggregation.sort(Sort.by("metadata.createdOn").ascending())
        );
        
        return mongoTemplate.aggregate(aggregation, "AdpAssets", Asset.class)
                .getMappedResults();
    }
    
    @Override
    public Page<Asset> findByCriteria(AssetSearchCriteria criteria, Pageable pageable) {
        Criteria mongoCriteria = new Criteria();
        
        if (criteria.getName() != null) {
            mongoCriteria.and("metadata.name")
                    .regex(criteria.getName(), "i");
        }
        
        if (criteria.getCategoryName() != null) {
            mongoCriteria.and("metadata.categoryName")
                    .is(criteria.getCategoryName());
        }
        
        if (criteria.getParentAssetId() != null) {
            mongoCriteria.and("metadata.parentAssetId")
                    .is(criteria.getParentAssetId());
        }
        
        Query query = new Query(mongoCriteria).with(pageable);
        
        List<Asset> assets = mongoTemplate.find(query, Asset.class);
        long total = mongoTemplate.count(Query.of(query).limit(-1).skip(-1), Asset.class);
        
        return PageableExecutionUtils.getPage(assets, pageable, () -> total);
    }
}
```

### Event-Driven Architecture

#### Asset Events
```java
// AssetCreatedEvent.java
public class AssetCreatedEvent extends ApplicationEvent {
    private final Asset asset;
    
    public AssetCreatedEvent(Object source, Asset asset) {
        super(source);
        this.asset = asset;
    }
    
    public Asset getAsset() {
        return asset;
    }
}

// AssetEventListener.java
@EventListener
@Async
public class AssetEventListener {
    
    private final WebSocketService webSocketService;
    private final NotificationService notificationService;
    
    @EventListener
    public void handleAssetCreated(AssetCreatedEvent event) {
        // Send real-time update to connected clients
        webSocketService.broadcastAssetUpdate(event.getAsset());
        
        // Send notifications if needed
        notificationService.notifyAssetCreated(event.getAsset());
    }
    
    @EventListener
    public void handleAssetUpdated(AssetUpdatedEvent event) {
        webSocketService.broadcastAssetUpdate(event.getAsset());
    }
}
```

---

## Database Design

### MongoDB Schema

#### Asset Document Structure
```javascript
// AdpAssets Collection
{
  "_id": ObjectId("..."),
  "metadata": {
    "parentAssetName": "CMS-DFW",
    "categoryName": "Chargepoint",
    "name": "CP-001",
    "createdOn": ISODate("2024-03-22T15:14:28.000Z"),
    "lastModifiedOn": ISODate("2024-06-13T20:53:10.000Z"),
    "operationType": "AssetUpdate",
    "assetId": "E7tQU8r2",
    "parentAssetId": "I8jc65Zi",
    "isTestAsset": false,
    "isDeleted": false
  },
  "data": {
    "id": "CMSCharger1",
    "numberofEVSE": 1,
    "nominalVoltage": 120,
    "nominalCurrent": 32,
    "connectionProtocol": "135",
    "OCPPURL": "wss://chargers.qa1.depotco.siemens.cloud/ChargingStations",
    "lifecycleStatus": "Commissioned",
    "maxCurrent": 40,
    "latitude": 32.755431,
    "longitude": -97.342367,
    "serialNo": "cmsdp1ac1",
    "manufacturer": "SiemensCharger"
    // ... additional asset-specific fields
  },
  "assetLinks": {},
  "messageDigest": "4MDG/dueLphyycV81aBUJDQAFElK8p/hUphEK+FlHFE=",
  "docCreatedDate": ISODate("2024-06-12T20:15:03.762Z"),
  "docUpdatedDate": ISODate("2024-06-17T18:45:13.228Z")
}
```

#### Schema Collection
```javascript
// AssetSchemas Collection
{
  "_id": ObjectId("..."),
  "assetType": "chargepoint",
  "version": "1.0",
  "fields": [
    {
      "name": "id",
      "label": "Chargepoint ID",
      "type": "string",
      "required": true,
      "section": "data",
      "validation": {
        "pattern": "^[A-Za-z0-9]+$",
        "maxLength": 50
      }
    },
    {
      "name": "manufacturer",
      "label": "Manufacturer",
      "type": "select",
      "required": true,
      "section": "data",
      "options": ["SiemensCharger", "ABB", "ChargePoint", "EVBox", "Tesla"]
    }
    // ... more field definitions
  ],
  "hierarchyRules": {
    "allowedParents": ["location"],
    "allowedChildren": ["evse"],
    "maxChildren": 10
  },
  "createdAt": ISODate("2024-01-01T00:00:00.000Z"),
  "updatedAt": ISODate("2024-01-01T00:00:00.000Z")
}
```

### Indexing Strategy

#### Performance Indexes
```javascript
// Asset Collection Indexes
db.AdpAssets.createIndex({ "metadata.assetId": 1 }, { unique: true });
db.AdpAssets.createIndex({ "metadata.parentAssetId": 1 });
db.AdpAssets.createIndex({ "metadata.categoryName": 1 });
db.AdpAssets.createIndex({ "metadata.name": "text", "data.id": "text" });
db.AdpAssets.createIndex({ 
  "metadata.categoryName": 1, 
  "metadata.parentAssetId": 1 
});
db.AdpAssets.createIndex({ 
  "metadata.isDeleted": 1, 
  "metadata.createdOn": -1 
});

// Schema Collection Indexes
db.AssetSchemas.createIndex({ "assetType": 1 }, { unique: true });
db.AssetSchemas.createIndex({ "version": 1 });
```

---

## API Design

### REST Endpoints

#### Asset Management API
```yaml
# Asset CRUD Operations
GET    /api/v1/assets                    # List assets with pagination and filtering
POST   /api/v1/assets                    # Create new asset
GET    /api/v1/assets/{assetId}          # Get asset by ID
PUT    /api/v1/assets/{assetId}          # Update asset
DELETE /api/v1/assets/{assetId}          # Delete asset

# Hierarchy Operations
GET    /api/v1/assets/hierarchy          # Get full hierarchy
GET    /api/v1/assets/{assetId}/children # Get direct children
GET    /api/v1/assets/{assetId}/ancestors # Get asset path to root
POST   /api/v1/assets/{assetId}/move     # Move asset to new parent

# Search and Filter
GET    /api/v1/assets/search             # Search assets
GET    /api/v1/assets/categories         # Get all categories

# Schema Operations
GET    /api/v1/schemas                   # List all schemas
GET    /api/v1/schemas/{assetType}       # Get schema for asset type
POST   /api/v1/schemas                   # Create/update schema
```

#### Request/Response Models

```java
// CreateAssetRequest.java
@Valid
public class CreateAssetRequest {
    @NotNull
    private String categoryName;
    
    @NotBlank
    private String name;
    
    private String parentAssetId; // null for root assets (customers)
    
    @NotNull
    private Map<String, Object> data;
    
    // getters, setters, validation
}

// AssetResponse.java
public class AssetResponse {
    private String assetId;
    private String categoryName;
    private String name;
    private String parentAssetId;
    private String parentAssetName;
    private Map<String, Object> data;
    private List<AssetResponse> children;
    private LocalDateTime createdOn;
    private LocalDateTime lastModifiedOn;
    private boolean isDeleted;
    
    // getters, setters
}

// AssetSearchCriteria.java
public class AssetSearchCriteria {
    private String name;
    private String categoryName;
    private String parentAssetId;
    private Boolean isDeleted = false;
    private LocalDateTime createdAfter;
    private LocalDateTime createdBefore;
    
    // getters, setters
}
```

### Error Handling

#### Global Exception Handler
```java
@RestControllerAdvice
public class GlobalExceptionHandler {
    
    @ExceptionHandler(AssetNotFoundException.class)
    public ResponseEntity<ErrorResponse> handleAssetNotFound(AssetNotFoundException ex) {
        ErrorResponse error = ErrorResponse.builder()
                .code("ASSET_NOT_FOUND")
                .message(ex.getMessage())
                .timestamp(LocalDateTime.now())
                .build();
        return ResponseEntity.status(HttpStatus.NOT_FOUND).body(error);
    }
    
    @ExceptionHandler(HierarchyViolationException.class)
    public ResponseEntity<ErrorResponse> handleHierarchyViolation(HierarchyViolationException ex) {
        ErrorResponse error = ErrorResponse.builder()
                .code("HIERARCHY_VIOLATION")
                .message(ex.getMessage())
                .timestamp(LocalDateTime.now())
                .build();
        return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(error);
    }
    
    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ResponseEntity<ValidationErrorResponse> handleValidation(MethodArgumentNotValidException ex) {
        ValidationErrorResponse error = ValidationErrorResponse.builder()
                .code("VALIDATION_ERROR")
                .message("Invalid request data")
                .fieldErrors(extractFieldErrors(ex))
                .timestamp(LocalDateTime.now())
                .build();
        return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(error);
    }
}
```

---

## Security Architecture

### Authentication & Authorization

#### Spring Security Configuration
```java
@Configuration
@EnableWebSecurity
@EnableMethodSecurity(prePostEnabled = true)
public class SecurityConfig {
    
    @Bean
    public SecurityFilterChain filterChain(HttpSecurity http) throws Exception {
        http
            .cors(cors -> cors.configurationSource(corsConfigurationSource()))
            .csrf(csrf -> csrf.disable())
            .sessionManagement(session -> 
                session.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
            .authorizeHttpRequests(authz -> authz
                .requestMatchers("/api/v1/auth/**").permitAll()
                .requestMatchers(HttpMethod.GET, "/api/v1/assets/**").hasRole("VIEWER")
                .requestMatchers(HttpMethod.POST, "/api/v1/assets/**").hasRole("EDITOR")
                .requestMatchers(HttpMethod.PUT, "/api/v1/assets/**").hasRole("EDITOR")
                .requestMatchers(HttpMethod.DELETE, "/api/v1/assets/**").hasRole("ADMIN")
                .requestMatchers("/api/v1/schemas/**").hasRole("ADMIN")
                .anyRequest().authenticated()
            )
            .oauth2ResourceServer(oauth2 -> oauth2.jwt(jwt -> 
                jwt.jwtAuthenticationConverter(jwtAuthenticationConverter())));
        
        return http.build();
    }
    
    @Bean
    public JwtAuthenticationConverter jwtAuthenticationConverter() {
        JwtGrantedAuthoritiesConverter authoritiesConverter = 
            new JwtGrantedAuthoritiesConverter();
        authoritiesConverter.setAuthorityPrefix("ROLE_");
        authoritiesConverter.setAuthoritiesClaimName("roles");
        
        JwtAuthenticationConverter converter = new JwtAuthenticationConverter();
        converter.setJwtGrantedAuthoritiesConverter(authoritiesConverter);
        return converter;
    }
}
```

#### Method-Level Security
```java
@RestController
@RequestMapping("/api/v1/assets")
public class AssetController {
    
    @GetMapping("/{assetId}")
    @PreAuthorize("hasRole('VIEWER') or @assetPermissionService.canViewAsset(#assetId, authentication)")
    public ResponseEntity<AssetResponse> getAsset(@PathVariable String assetId) {
        // implementation
    }
    
    @PutMapping("/{assetId}")
    @PreAuthorize("hasRole('EDITOR') or @assetPermissionService.canEditAsset(#assetId, authentication)")
    public ResponseEntity<AssetResponse> updateAsset(@PathVariable String assetId, 
                                                   @RequestBody UpdateAssetRequest request) {
        // implementation
    }
}

@Service
public class AssetPermissionService {
    
    public boolean canViewAsset(String assetId, Authentication auth) {
        // Check if user has permission to view this specific asset
        // Based on customer assignment, role hierarchy, etc.
        return assetSecurityService.hasViewPermission(assetId, auth.getName());
    }
    
    public boolean canEditAsset(String assetId, Authentication auth) {
        // Check if user has permission to edit this specific asset
        return assetSecurityService.hasEditPermission(assetId, auth.getName());
    }
}
```

---

## Development Guidelines

### Code Organization

#### Backend Package Structure
```
com.siemens.asset.management
├── config/                 # Configuration classes
├── controller/            # REST controllers
├── service/              # Business logic services
├── repository/           # Data access layer
├── model/               # Domain models
│   ├── entity/         # Database entities
│   ├── dto/            # Data transfer objects
│   └── enums/          # Enumerations
├── exception/           # Custom exceptions
├── security/           # Security configurations
├── validation/         # Custom validators
└── util/              # Utility classes
```

#### Frontend Module Structure
```
apps/
├── shell/              # Single-SPA root config
├── asset-management/   # Asset management MFE
│   ├── src/
│   │   ├── app/
│   │   │   ├── components/
│   │   │   ├── services/
│   │   │   ├── models/
│   │   │   └── utils/
│   │   └── assets/
├── search-filter/      # Search & filter MFE
└── shared/            # Shared libraries
    ├── ui-components/ # Shared UI components
    ├── models/       # Shared TypeScript models
    ├── services/     # Shared services
    └── utils/        # Shared utilities
```

### Coding Standards

#### Java Coding Standards
```java
// Service classes should be stateless and focused
@Service
@Slf4j
public class AssetManagementService {
    
    private final AssetRepository assetRepository;
    private final SchemaValidationService schemaValidationService;
    
    // Constructor injection preferred over field injection
    public AssetManagementService(AssetRepository assetRepository,
                                SchemaValidationService schemaValidationService) {
        this.assetRepository = assetRepository;
        this.schemaValidationService = schemaValidationService;
    }
    
    // Use meaningful method names and proper error handling
    public AssetResponse createAsset(CreateAssetRequest request) {
        log.debug("Creating asset with name: {}", request.getName());
        
        try {
            validateRequest(request);
            Asset asset = buildAssetFromRequest(request);
            Asset savedAsset = assetRepository.save(asset);
            
            log.info("Successfully created asset with ID: {}", savedAsset.getAssetId());
            return AssetMapper.toResponse(savedAsset);
            
        } catch (ValidationException e) {
            log.warn("Validation failed for asset creation: {}", e.getMessage());
            throw e;
        } catch (Exception e) {
            log.error("Unexpected error during asset creation", e);
            throw new AssetCreationException("Failed to create asset", e);
        }
    }
}
```

#### TypeScript/Angular Standards
```typescript
// Use interfaces for type safety
interface Asset {
  assetId: string;
  categoryName: string;
  name: string;
  parentAssetId?: string;
  data: Record<string, any>;
  children?: Asset[];
}

// Services should be injectable and follow single responsibility
@Injectable({ providedIn: 'root' })
export class AssetService {
  private readonly apiUrl = '/api/v1/assets';
  
  constructor(
    private http: HttpClient,
    private errorHandler: ErrorHandlerService
  ) {}
  
  // Use RxJS operators for data transformation
  getAssetHierarchy(parentId?: string): Observable<Asset[]> {
    const url = parentId ? `${this.apiUrl}/hierarchy/${parentId}` : `${this.apiUrl}/hierarchy`;
    
    return this.http.get<Asset[]>(url).pipe(
      map(assets => this.transformAssets(assets)),
      catchError(error => this.errorHandler.handleError('getAssetHierarchy', error)),
      shareReplay(1)
    );
  }
  
  // Use proper error handling
  private transformAssets(assets: Asset[]): Asset[] {
    return assets.map(asset => ({
      ...asset,
      displayName: `${asset.name} (${asset.categoryName})`
    }));
  }
}
```

---

## Deployment Strategy

### Containerization

#### Backend Service Dockerfile
```dockerfile
# Multi-stage build for Java backend
FROM maven:3.9-eclipse-temurin-17 AS builder
WORKDIR /app
COPY pom.xml .
COPY src ./src
RUN mvn clean package -DskipTests

FROM eclipse-temurin:17-jre-alpine
WORKDIR /app
COPY --from=builder /app/target/asset-management-service.jar app.jar
EXPOSE 8080

# Health check
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD curl -f http://localhost:8080/actuator/health || exit 1

ENTRYPOINT ["java", "-jar", "app.jar"]
```

#### Frontend MFE Dockerfile
```dockerfile
# Multi-stage build for Angular MFE
FROM node:18-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production

COPY . .
RUN npm run build:asset-management

FROM nginx:alpine
COPY --from=builder /app/dist/asset-management /usr/share/nginx/html
COPY nginx.conf /etc/nginx/nginx.conf
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
```

### Kubernetes Deployment

#### Asset Management Service Deployment
```yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: asset-management-service
  labels:
    app: asset-management-service
spec:
  replicas: 3
  selector:
    matchLabels:
      app: asset-management-service
  template:
    metadata:
      labels:
        app: asset-management-service
    spec:
      containers:
      - name: asset-management-service
        image: asset-management-service:latest
        ports:
        - containerPort: 8080
        env:
        - name: SPRING_PROFILES_ACTIVE
          value: "production"
        - name: MONGODB_URI
          valueFrom:
            secretKeyRef:
              name: mongodb-secret
              key: uri
        - name: JWT_SECRET
          valueFrom:
            secretKeyRef:
              name: jwt-secret
              key: secret
        resources:
          requests:
            memory: "512Mi"
            cpu: "250m"
          limits:
            memory: "1Gi"
            cpu: "500m"
        livenessProbe:
          httpGet:
            path: /actuator/health
            port: 8080
          initialDelaySeconds: 30
          periodSeconds: 10
        readinessProbe:
          httpGet:
            path: /actuator/health/readiness
            port: 8080
          initialDelaySeconds: 5
          periodSeconds: 5
---
apiVersion: v1
kind: Service
metadata:
  name: asset-management-service
spec:
  selector:
    app: asset-management-service
  ports:
  - port: 80
    targetPort: 8080
  type: ClusterIP
```

#### Asset Management MFE Deployment
```yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: asset-management-mfe
  labels:
    app: asset-management-mfe
spec:
  replicas: 2
  selector:
    matchLabels:
      app: asset-management-mfe
  template:
    metadata:
      labels:
        app: asset-management-mfe
    spec:
      containers:
      - name: asset-management-mfe
        image: asset-management-mfe:latest
        ports:
        - containerPort: 80
        resources:
          requests:
            memory: "64Mi"
            cpu: "50m"
          limits:
            memory: "128Mi"
            cpu: "100m"
---
apiVersion: v1
kind: Service
metadata:
  name: asset-management-mfe
spec:
  selector:
    app: asset-management-mfe
  ports:
  - port: 80
    targetPort: 80
  type: ClusterIP
```

### CI/CD Pipeline

#### GitHub Actions Workflow
```yaml
name: Asset Management Service CI/CD

on:
  push:
    branches: [ main, develop ]
  pull_request:
    branches: [ main ]

jobs:
  backend-tests:
    runs-on: ubuntu-latest
    steps:
    - uses: actions/checkout@v3
    
    - name: Set up JDK 17
      uses: actions/setup-java@v3
      with:
        java-version: '17'
        distribution: 'temurin'
    
    - name: Cache Maven dependencies
      uses: actions/cache@v3
      with:
        path: ~/.m2
        key: ${{ runner.os }}-m2-${{ hashFiles('**/pom.xml') }}
    
    - name: Run tests
      run: mvn clean test
    
    - name: Run integration tests
      run: mvn clean verify -P integration-tests
    
    - name: Generate test report
      uses: dorny/test-reporter@v1
      if: success() || failure()
      with:
        name: Maven Tests
        path: target/surefire-reports/*.xml
        reporter: java-junit

  frontend-tests:
    runs-on: ubuntu-latest
    steps:
    - uses: actions/checkout@v3
    
    - name: Setup Node.js
      uses: actions/setup-node@v3
      with:
        node-version: '18'
        cache: 'npm'
    
    - name: Install dependencies
      run: npm ci
    
    - name: Run linting
      run: npm run lint
    
    - name: Run unit tests
      run: npm run test:ci
    
    - name: Run e2e tests
      run: npm run e2e:ci

  build-and-deploy:
    needs: [backend-tests, frontend-tests]
    runs-on: ubuntu-latest
    if: github.ref == 'refs/heads/main'
    
    steps:
    - uses: actions/checkout@v3
    
    - name: Build and push Docker images
      run: |
        docker build -t asset-management-service:${{ github.sha }} .
        docker push ${{ secrets.REGISTRY_URL }}/asset-management-service:${{ github.sha }}
    
    - name: Deploy to Kubernetes
      uses: azure/k8s-deploy@v1
      with:
        manifests: |
          k8s/deployment.yaml
          k8s/service.yaml
        images: |
          asset-management-service:${{ github.sha }}
        kubectl-version: 'latest'
```

---

## Monitoring & Observability

### Application Monitoring

#### Spring Boot Actuator Configuration
```yaml
# application.yml
management:
  endpoints:
    web:
      exposure:
        include: health,info,metrics,prometheus,loggers
  endpoint:
    health:
      show-details: always
      show-components: always
  metrics:
    export:
      prometheus:
        enabled: true
    distribution:
      percentiles-histogram:
        http.server.requests: true
      percentiles:
        http.server.requests: 0.50, 0.90, 0.95, 0.99
  tracing:
    sampling:
      probability: 1.0

# Custom metrics
@Component
public class AssetMetrics {
    
    private final Counter assetCreatedCounter;
    private final Timer assetSearchTimer;
    private final Gauge activeAssetsGauge;
    
    public AssetMetrics(MeterRegistry meterRegistry, AssetRepository assetRepository) {
        this.assetCreatedCounter = Counter.builder("assets.created")
                .description("Number of assets created")
                .tag("type", "total")
                .register(meterRegistry);
                
        this.assetSearchTimer = Timer.builder("assets.search")
                .description("Asset search duration")
                .register(meterRegistry);
                
        this.activeAssetsGauge = Gauge.builder("assets.active")
                .description("Number of active assets")
                .register(meterRegistry, assetRepository, repo -> repo.countByIsDeletedFalse());
    }
    
    @EventListener
    public void handleAssetCreated(AssetCreatedEvent event) {
        assetCreatedCounter.increment(Tags.of("category", event.getAsset().getCategoryName()));
    }
}
```

#### Prometheus Configuration
```yaml
# prometheus.yml
global:
  scrape_interval: 15s

scrape_configs:
  - job_name: 'asset-management-service'
    kubernetes_sd_configs:
      - role: endpoints
    relabel_configs:
      - source_labels: [__meta_kubernetes_service_name]
        action: keep
        regex: asset-management-service
      - source_labels: [__meta_kubernetes_endpoint_port_name]
        action: keep
        regex: http
    metrics_path: /actuator/prometheus
    scrape_interval: 30s
```

#### Grafana Dashboard
```json
{
  "dashboard": {
    "title": "Asset Management Service",
    "panels": [
      {
        "title": "Request Rate",
        "type": "graph",
        "targets": [
          {
            "expr": "rate(http_server_requests_seconds_count[5m])",
            "legendFormat": "{{method}} {{uri}}"
          }
        ]
      },
      {
        "title": "Response Time",
        "type": "graph",
        "targets": [
          {
            "expr": "histogram_quantile(0.95, rate(http_server_requests_seconds_bucket[5m]))",
            "legendFormat": "95th percentile"
          }
        ]
      },
      {
        "title": "Active Assets by Category",
        "type": "piechart",
        "targets": [
          {
            "expr": "assets_active",
            "legendFormat": "{{category}}"
          }
        ]
      }
    ]
  }
}
```

### Logging Strategy

#### Structured Logging Configuration
```yaml
# logback-spring.xml
<configuration>
    <springProfile name="production">
        <appender name="STDOUT" class="ch.qos.logback.core.ConsoleAppender">
            <encoder class="net.logstash.logback.encoder.LogstashEncoder">
                <includeContext>true</includeContext>
                <includeMdc>true</includeMdc>
                <customFields>{"service":"asset-management"}</customFields>
            </encoder>
        </appender>
    </springProfile>
    
    <logger name="com.siemens.asset.management" level="INFO"/>
    <logger name="org.springframework.data.mongodb" level="DEBUG"/>
    
    <root level="INFO">
        <appender-ref ref="STDOUT"/>
    </root>
</configuration>
```

#### Request Correlation
```java
@Component
@Slf4j
public class CorrelationIdFilter implements Filter {
    
    private static final String CORRELATION_ID_HEADER = "X-Correlation-ID";
    private static final String CORRELATION_ID_MDC_KEY = "correlationId";
    
    @Override
    public void doFilter(ServletRequest request, ServletResponse response, 
                        FilterChain chain) throws IOException, ServletException {
        
        HttpServletRequest httpRequest = (HttpServletRequest) request;
        String correlationId = httpRequest.getHeader(CORRELATION_ID_HEADER);
        
        if (correlationId == null) {
            correlationId = UUID.randomUUID().toString();
        }
        
        MDC.put(CORRELATION_ID_MDC_KEY, correlationId);
        
        try {
            chain.doFilter(request, response);
        } finally {
            MDC.remove(CORRELATION_ID_MDC_KEY);
        }
    }
}
```

---

## Testing Strategy

### Backend Testing

#### Unit Testing
```java
@ExtendWith(MockitoExtension.class)
class AssetManagementServiceTest {
    
    @Mock
    private AssetRepository assetRepository;
    
    @Mock
    private SchemaValidationService schemaValidationService;
    
    @Mock
    private HierarchyService hierarchyService;
    
    @InjectMocks
    private AssetManagementService assetManagementService;
    
    @Test
    void createAsset_ValidRequest_ReturnsAssetResponse() {
        // Given
        CreateAssetRequest request = CreateAssetRequest.builder()
                .categoryName("chargepoint")
                .name("CP-001")
                .parentAssetId("parent-id")
                .data(Map.of("serialNo", "12345"))
                .build();
        
        Asset savedAsset = Asset.builder()
                .assetId("asset-id")
                .categoryName("chargepoint")
                .name("CP-001")
                .build();
        
        when(assetRepository.save(any(Asset.class))).thenReturn(savedAsset);
        
        // When
        AssetResponse response = assetManagementService.createAsset(request);
        
        // Then
        assertThat(response.getAssetId()).isEqualTo("asset-id");
        assertThat(response.getName()).isEqualTo("CP-001");
        verify(schemaValidationService).validate(request);
        verify(hierarchyService).validateParentChild("parent-id", "chargepoint");
    }
    
    @Test
    void createAsset_InvalidHierarchy_ThrowsException() {
        // Given
        CreateAssetRequest request = CreateAssetRequest.builder()
                .categoryName("chargepoint")
                .parentAssetId("invalid-parent")
                .build();
        
        doThrow(new HierarchyViolationException("Invalid parent"))
                .when(hierarchyService)
                .validateParentChild("invalid-parent", "chargepoint");
        
        // When & Then
        assertThatThrownBy(() -> assetManagementService.createAsset(request))
                .isInstanceOf(HierarchyViolationException.class)
                .hasMessage("Invalid parent");
    }
}
```

#### Integration Testing
```java
@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT)
@Testcontainers
class AssetManagementIntegrationTest {
    
    @Container
    static MongoDBContainer mongoDBContainer = new MongoDBContainer("mongo:6.0")
            .withExposedPorts(27017);
    
    @Autowired
    private TestRestTemplate restTemplate;
    
    @Autowired
    private AssetRepository assetRepository;
    
    @DynamicPropertySource
    static void configureProperties(DynamicPropertyRegistry registry) {
        registry.add("spring.data.mongodb.uri", mongoDBContainer::getReplicaSetUrl);
    }
    
    @Test
    void createAsset_EndToEnd_Success() {
        // Given
        CreateAssetRequest request = CreateAssetRequest.builder()
                .categoryName("customer")
                .name("Test Customer")
                .data(Map.of("id", "CUST-001"))
                .build();
        
        // When
        ResponseEntity<AssetResponse> response = restTemplate.postForEntity(
                "/api/v1/assets", request, AssetResponse.class);
        
        // Then
        assertThat(response.getStatusCode()).isEqualTo(HttpStatus.CREATED);
        AssetResponse asset = response.getBody();
        assertThat(asset.getName()).isEqualTo("Test Customer");
        
        // Verify in database
        Optional<Asset> savedAsset = assetRepository.findByAssetId(asset.getAssetId());
        assertThat(savedAsset).isPresent();
        assertThat(savedAsset.get().getName()).isEqualTo("Test Customer");
    }
}
```

### Frontend Testing

#### Unit Testing (Angular)
```typescript
describe('AssetTreeComponent', () => {
  let component: AssetTreeComponent;
  let fixture: ComponentFixture<AssetTreeComponent>;
  let mockAssetService: jasmine.SpyObj<AssetService>;

  beforeEach(async () => {
    const spy = jasmine.createSpyObj('AssetService', ['getAssetHierarchy']);

    await TestBed.configureTestingModule({
      declarations: [AssetTreeComponent],
      providers: [
        { provide: AssetService, useValue: spy }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(AssetTreeComponent);
    component = fixture.componentInstance;
    mockAssetService = TestBed.inject(AssetService) as jasmine.SpyObj<AssetService>;
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should load asset hierarchy on init', () => {
    const mockAssets: Asset[] = [
      { assetId: '1', name: 'Customer 1', categoryName: 'customer' }
    ];
    mockAssetService.getAssetHierarchy.and.returnValue(of(mockAssets));

    component.ngOnInit();

    expect(mockAssetService.getAssetHierarchy).toHaveBeenCalled();
    expect(component.assets).toEqual(mockAssets);
  });

  it('should expand/collapse nodes', () => {
    const mockNode = { assetId: '1', expanded: false };
    
    component.toggleNode(mockNode);
    
    expect(mockNode.expanded).toBe(true);
  });
});
```

#### E2E Testing (Cypress)
```typescript
// cypress/e2e/asset-management.cy.ts
describe('Asset Management', () => {
  beforeEach(() => {
    cy.intercept('GET', '/api/v1/assets/hierarchy', { fixture: 'assets.json' });
    cy.visit('/assets');
  });

  it('should display asset hierarchy', () => {
    cy.get('[data-cy=asset-tree]').should('be.visible');
    cy.get('[data-cy=asset-node]').should('have.length.at.least', 1);
  });

  it('should create new customer', () => {
    cy.intercept('POST', '/api/v1/assets', { fixture: 'new-customer.json' }).as('createAsset');
    
    cy.get('[data-cy=new-customer-btn]').click();
    cy.get('[data-cy=asset-form]').should('be.visible');
    
    cy.get('[data-cy=name-input]').type('Test Customer');
    cy.get('[data-cy=id-input]').type('CUST-TEST');
    cy.get('[data-cy=save-btn]').click();
    
    cy.wait('@createAsset');
    cy.get('[data-cy=success-message]').should('contain', 'Asset created successfully');
  });

  it('should search assets', () => {
    cy.get('[data-cy=search-input]').type('Customer');
    cy.get('[data-cy=asset-node]').should('contain', 'Customer');
  });

  it('should filter by category', () => {
    cy.get('[data-cy=category-filter]').select('chargepoint');
    cy.get('[data-cy=asset-node]').each($node => {
      cy.wrap($node).should('contain', 'chargepoint');
    });
  });
});
```

---

## Performance Considerations

### Database Optimization

#### Query Optimization
```java
// Use aggregation pipeline for complex hierarchy queries
@Repository
public class AssetRepositoryCustomImpl implements AssetRepositoryCustom {
    
    @Override
    public List<Asset> findHierarchyWithChildren(String rootAssetId, int maxDepth) {
        Aggregation aggregation = Aggregation.newAggregation(
            // Start with root asset
            Aggregation.match(Criteria.where("metadata.assetId").is(rootAssetId)),
            
            // Use $graphLookup for efficient hierarchy traversal
            Aggregation.graphLookup("AdpAssets")
                .startWith("metadata.assetId")
                .connectFrom("metadata.assetId")
                .connectTo("metadata.parentAssetId")
                .maxDepth(maxDepth)
                .depthField("level")
                .as("descendants"),
            
            // Unwind and sort
            Aggregation.unwind("descendants", true),
            Aggregation.sort(Sort.by("descendants.level", "descendants.metadata.createdOn")),
            
            // Group back by root asset
            Aggregation.group("_id")
                .first("$$ROOT").as("root")
                .push("descendants").as("children")
        );
        
        return mongoTemplate.aggregate(aggregation, "AdpAssets", Asset.class)
                .getMappedResults();
    }
}
```

#### Caching Strategy
```java
@Configuration
@EnableCaching
public class CacheConfig {
    
    @Bean
    public CacheManager cacheManager() {
        RedisCacheManager.Builder builder = RedisCacheManager
                .RedisCacheManagerBuilder
                .fromConnectionFactory(redisConnectionFactory())
                .cacheDefaults(cacheConfiguration());
        
        return builder.build();
    }
    
    private RedisCacheConfiguration cacheConfiguration() {
        return RedisCacheConfiguration.defaultCacheConfig()
                .entryTtl(Duration.ofMinutes(10))
                .serializeKeysWith(RedisSerializationContext.SerializationPair
                        .fromSerializer(new StringRedisSerializer()))
                .serializeValuesWith(RedisSerializationContext.SerializationPair
                        .fromSerializer(new GenericJackson2JsonRedisSerializer()));
    }
}

@Service
public class AssetService {
    
    @Cacheable(value = "asset-hierarchy", key = "#parentAssetId")
    public List<AssetResponse> getAssetHierarchy(String parentAssetId) {
        // Implementation
    }
    
    @CacheEvict(value = "asset-hierarchy", key = "#asset.parentAssetId")
    public AssetResponse createAsset(CreateAssetRequest request) {
        // Implementation
    }
    
    @Caching(evict = {
        @CacheEvict(value = "asset-hierarchy", key = "#asset.parentAssetId"),
        @CacheEvict(value = "asset-hierarchy", key = "#asset.assetId")
    })
    public AssetResponse updateAsset(String assetId, UpdateAssetRequest request) {
        // Implementation
    }
}
```

### Frontend Performance

#### Lazy Loading and Code Splitting
```typescript
// app-routing.module.ts
const routes: Routes = [
  {
    path: 'assets',
    loadChildren: () => import('./asset-management/asset-management.module')
      .then(m => m.AssetManagementModule)
  },
  {
    path: 'search',
    loadChildren: () => import('./search-filter/search-filter.module')
      .then(m => m.SearchFilterModule)
  }
];

// Virtual scrolling for large asset lists
@Component({
  template: `
    <cdk-virtual-scroll-viewport itemSize="50" class="asset-list">
      <div *cdkVirtualFor="let asset of assets; trackBy: trackByAssetId" 
           class="asset-item">
        {{ asset.name }}
      </div>
    </cdk-virtual-scroll-viewport>
  `
})
export class AssetListComponent {
  trackByAssetId(index: number, asset: Asset): string {
    return asset.assetId;
  }
}
```

#### State Management Optimization
```typescript
// Use OnPush change detection for better performance
@Component({
  selector: 'app-asset-tree',
  templateUrl: './asset-tree.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class AssetTreeComponent implements OnInit {
  
  assets$ = this.assetService.getAssetHierarchy().pipe(
    // Use shareReplay to avoid multiple HTTP requests
    shareReplay(1),
    // Use startWith for immediate UI feedback
    startWith([]),
    // Handle errors gracefully
    catchError(error => {
      this.errorHandler.handleError(error);
      return of([]);
    })
  );
  
  constructor(
    private assetService: AssetService,
    private errorHandler: ErrorHandlerService,
    private cdr: ChangeDetectorRef
  ) {}
  
  // Use async pipe in template for automatic subscription management
  // Implement trackBy functions for ngFor loops
  trackByAssetId(index: number, asset: Asset): string {
    return asset.assetId;
  }
}
```

### Monitoring Performance

#### Custom Performance Metrics
```java
@Component
public class PerformanceMetrics {
    
    @EventListener
    @Async
    public void handleSlowQuery(SlowQueryEvent event) {
        if (event.getDuration() > Duration.ofSeconds(2)) {
            log.warn("Slow query detected: {} took {}ms", 
                    event.getQuery(), event.getDuration().toMillis());
            
            // Send alert or increment slow query counter
            Metrics.counter("mongodb.slow.queries",
                    "collection", event.getCollection(),
                    "operation", event.getOperation())
                    .increment();
        }
    }
}
```

This comprehensive design document provides a complete blueprint for implementing the Asset Management Service with Java backend and Angular micro frontend architecture. The document covers all aspects from high-level architecture to detailed implementation guidelines, ensuring a scalable, maintainable, and performant solution.