package com.siemens.asset.management.controller;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.siemens.asset.management.model.dto.CreateAssetRequest;
import com.siemens.asset.management.model.dto.UpdateAssetRequest;
import com.siemens.asset.management.model.entity.Asset;
import com.siemens.asset.management.repository.AssetRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureWebMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.web.client.TestRestTemplate;
import org.springframework.boot.test.web.server.LocalServerPort;
import org.springframework.http.MediaType;
import org.springframework.test.context.DynamicPropertyRegistry;
import org.springframework.test.context.DynamicPropertySource;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import org.springframework.web.context.WebApplicationContext;
import org.testcontainers.containers.MongoDBContainer;
import org.testcontainers.junit.jupiter.Container;
import org.testcontainers.junit.jupiter.Testcontainers;

import java.time.LocalDateTime;
import java.util.Map;
import java.util.Optional;

import static org.hamcrest.Matchers.*;
import static org.junit.jupiter.api.Assertions.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

/**
 * Integration tests for AssetController using TestContainers
 */
@SpringBootTest(
    classes = com.siemens.asset.management.TestApplication.class,
    webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT
)
@Testcontainers
@AutoConfigureWebMvc
class AssetControllerIntegrationTest {

    @Container
    static MongoDBContainer mongoDBContainer = new MongoDBContainer("mongo:6.0")
            .withExposedPorts(27017);

    @DynamicPropertySource
    static void configureProperties(DynamicPropertyRegistry registry) {
        registry.add("spring.data.mongodb.uri", mongoDBContainer::getReplicaSetUrl);
        registry.add("spring.cache.type", () -> "none"); // Disable caching for tests
    }

    @Autowired
    private WebApplicationContext webApplicationContext;

    @Autowired
    private AssetRepository assetRepository;

    @Autowired
    private ObjectMapper objectMapper;

    @LocalServerPort
    private int port;

    private MockMvc mockMvc;
    private String baseUrl;

    @BeforeEach
    void setUp() {
        mockMvc = MockMvcBuilders.webAppContextSetup(webApplicationContext).build();
        baseUrl = "http://localhost:" + port + "/api/v1/assets";
        
        // Clean database before each test
        assetRepository.deleteAll();
    }

    @Test
    void createAsset_ValidCustomer_ReturnsCreated() throws Exception {
        // Given
        CreateAssetRequest request = CreateAssetRequest.builder()
                .categoryName("customer")
                .name("Test Customer")
                .data(Map.of(
                    "id", "CUST-001",
                    "description", "Test Customer Description",
                    "email", "test@example.com",
                    "country", "USA"
                ))
                .build();

        // When & Then
        mockMvc.perform(post("/api/v1/assets")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.categoryName", is("customer")))
                .andExpect(jsonPath("$.name", is("Test Customer")))
                .andExpect(jsonPath("$.data.id", is("CUST-001")))
                .andExpect(jsonPath("$.data.email", is("test@example.com")))
                .andExpect(jsonPath("$.assetId", notNullValue()))
                .andExpect(jsonPath("$.parentAssetId", nullValue()))
                .andExpect(jsonPath("$.isDeleted", is(false)));
    }

    @Test
    void createAsset_ValidDepotWithParent_ReturnsCreated() throws Exception {
        // Given - First create a customer
        Asset customer = createTestCustomer();
        assetRepository.save(customer);

        CreateAssetRequest depotRequest = CreateAssetRequest.builder()
                .categoryName("depot")
                .name("Test Depot")
                .parentAssetId(customer.getAssetId())
                .data(Map.of(
                    "id", "DEPOT-001",
                    "timezone", "America/New_York",
                    "address1", "123 Main St",
                    "city", "New York",
                    "state", "NY"
                ))
                .build();

        // When & Then
        mockMvc.perform(post("/api/v1/assets")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(depotRequest)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.categoryName", is("depot")))
                .andExpect(jsonPath("$.name", is("Test Depot")))
                .andExpect(jsonPath("$.parentAssetId", is(customer.getAssetId())))
                .andExpect(jsonPath("$.data.id", is("DEPOT-001")))
                .andExpect(jsonPath("$.data.timezone", is("America/New_York")));
    }

    @Test
    void createAsset_InvalidCategory_ReturnsBadRequest() throws Exception {
        // Given
        CreateAssetRequest request = CreateAssetRequest.builder()
                .categoryName("invalid-category")
                .name("Invalid Asset")
                .data(Map.of("id", "INVALID-001"))
                .build();

        // When & Then
        mockMvc.perform(post("/api/v1/assets")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.code", is("INVALID_ASSET_CATEGORY")))
                .andExpect(jsonPath("$.message", containsString("Invalid asset category")));
    }

    @Test
    void createAsset_HierarchyViolation_ReturnsConflict() throws Exception {
        // Given - Try to create depot without parent
        CreateAssetRequest request = CreateAssetRequest.builder()
                .categoryName("depot")
                .name("Orphan Depot")
                .data(Map.of("id", "DEPOT-001"))
                .build();

        // When & Then
        mockMvc.perform(post("/api/v1/assets")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.code", is("HIERARCHY_VIOLATION")));
    }

    @Test
    void createAsset_MissingRequiredFields_ReturnsBadRequest() throws Exception {
        // Given
        CreateAssetRequest request = CreateAssetRequest.builder()
                .categoryName("customer")
                // Missing name
                .data(Map.of("id", "CUST-001"))
                .build();

        // When & Then
        mockMvc.perform(post("/api/v1/assets")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.code", is("VALIDATION_ERROR")))
                .andExpect(jsonPath("$.fieldErrors.name", notNullValue()));
    }

    @Test
    void getAsset_ExistingAsset_ReturnsAsset() throws Exception {
        // Given
        Asset asset = createTestCustomer();
        assetRepository.save(asset);

        // When & Then
        mockMvc.perform(get("/api/v1/assets/{assetId}", asset.getAssetId()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.assetId", is(asset.getAssetId())))
                .andExpect(jsonPath("$.name", is("Test Customer")))
                .andExpect(jsonPath("$.categoryName", is("customer")));
    }

    @Test
    void getAsset_NonExistentAsset_ReturnsNotFound() throws Exception {
        // When & Then
        mockMvc.perform(get("/api/v1/assets/{assetId}", "non-existent-id"))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.code", is("ASSET_NOT_FOUND")));
    }

    @Test
    void updateAsset_ValidUpdate_ReturnsUpdatedAsset() throws Exception {
        // Given
        Asset asset = createTestCustomer();
        assetRepository.save(asset);

        UpdateAssetRequest updateRequest = UpdateAssetRequest.builder()
                .name("Updated Customer Name")
                .updateDataField("email", "updated@example.com")
                .build();

        // When & Then
        mockMvc.perform(put("/api/v1/assets/{assetId}", asset.getAssetId())
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(updateRequest)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.name", is("Updated Customer Name")))
                .andExpect(jsonPath("$.data.email", is("updated@example.com")));
    }

    @Test
    void deleteAsset_AssetWithoutChildren_ReturnsNoContent() throws Exception {
        // Given
        Asset asset = createTestCustomer();
        assetRepository.save(asset);

        // When & Then
        mockMvc.perform(delete("/api/v1/assets/{assetId}", asset.getAssetId()))
                .andExpect(status().isNoContent());

        // Verify asset is soft deleted
        Optional<Asset> deletedAsset = assetRepository.findByMetadataAssetId(asset.getAssetId());
        assertTrue(deletedAsset.isPresent());
        assertTrue(deletedAsset.get().getIsDeleted());
    }

    @Test
    void deleteAsset_AssetWithChildren_ReturnsConflict() throws Exception {
        // Given
        Asset customer = createTestCustomer();
        assetRepository.save(customer);

        Asset depot = createTestDepot(customer.getAssetId());
        assetRepository.save(depot);

        // When & Then
        mockMvc.perform(delete("/api/v1/assets/{assetId}", customer.getAssetId()))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.code", is("ASSET_DELETION_FAILED")))
                .andExpect(jsonPath("$.message", containsString("children")));
    }

    @Test
    void getAssetHierarchy_RootAssets_ReturnsHierarchy() throws Exception {
        // Given
        Asset customer1 = createTestCustomer("CUST-001", "Customer 1");
        Asset customer2 = createTestCustomer("CUST-002", "Customer 2");
        assetRepository.save(customer1);
        assetRepository.save(customer2);

        // When & Then
        mockMvc.perform(get("/api/v1/assets/hierarchy"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(2)))
                .andExpect(jsonPath("$[*].categoryName", everyItem(is("customer"))));
    }

    @Test
    void getAssetChildren_ValidParent_ReturnsChildren() throws Exception {
        // Given
        Asset customer = createTestCustomer();
        assetRepository.save(customer);

        Asset depot1 = createTestDepot(customer.getAssetId(), "DEPOT-001", "Depot 1");
        Asset depot2 = createTestDepot(customer.getAssetId(), "DEPOT-002", "Depot 2");
        assetRepository.save(depot1);
        assetRepository.save(depot2);

        // When & Then
        mockMvc.perform(get("/api/v1/assets/{assetId}/children", customer.getAssetId()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(2)))
                .andExpect(jsonPath("$[*].categoryName", everyItem(is("depot"))))
                .andExpect(jsonPath("$[*].parentAssetId", everyItem(is(customer.getAssetId()))));
    }

    @Test
    void searchAssets_ByCategoryName_ReturnsFilteredResults() throws Exception {
        // Given
        Asset customer = createTestCustomer();
        Asset depot = createTestDepot(customer.getAssetId());
        assetRepository.save(customer);
        assetRepository.save(depot);

        // When & Then
        mockMvc.perform(get("/api/v1/assets/search")
                .param("categoryName", "customer")
                .param("size", "10"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.content", hasSize(1)))
                .andExpect(jsonPath("$.content[0].categoryName", is("customer")))
                .andExpect(jsonPath("$.totalElements", is(1)));
    }

    @Test
    void searchAssets_ByName_ReturnsFilteredResults() throws Exception {
        // Given
        Asset customer1 = createTestCustomer("CUST-001", "ACME Customer");
        Asset customer2 = createTestCustomer("CUST-002", "Beta Customer");
        assetRepository.save(customer1);
        assetRepository.save(customer2);

        // When & Then
        mockMvc.perform(get("/api/v1/assets/search")
                .param("name", "ACME")
                .param("size", "10"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.content", hasSize(1)))
                .andExpect(jsonPath("$.content[0].name", containsString("ACME")));
    }

    @Test
    void searchAssets_BySearchText_ReturnsFilteredResults() throws Exception {
        // Given
        Asset customer = createTestCustomer();
        customer.getData().put("email", "search@test.com");
        assetRepository.save(customer);

        // When & Then
        mockMvc.perform(get("/api/v1/assets/search")
                .param("searchText", "search@test.com")
                .param("size", "10"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.content", hasSize(1)))
                .andExpect(jsonPath("$.content[0].data.email", is("search@test.com")));
    }

    @Test
    void getAllCategories_ReturnsAllCategories() throws Exception {
        // When & Then
        mockMvc.perform(get("/api/v1/assets/categories"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(9)))
                .andExpect(jsonPath("$", hasItem("customer")))
                .andExpect(jsonPath("$", hasItem("depot")))
                .andExpect(jsonPath("$", hasItem("location")))
                .andExpect(jsonPath("$", hasItem("chargepoint")))
                .andExpect(jsonPath("$", hasItem("evse")))
                .andExpect(jsonPath("$", hasItem("connector")))
                .andExpect(jsonPath("$", hasItem("fleet")))
                .andExpect(jsonPath("$", hasItem("vehicle")))
                .andExpect(jsonPath("$", hasItem("rfid")));
    }

    @Test
    void getHierarchyStatistics_ReturnsStatistics() throws Exception {
        // Given
        Asset customer = createTestCustomer();
        Asset depot = createTestDepot(customer.getAssetId());
        assetRepository.save(customer);
        assetRepository.save(depot);

        // When & Then
        mockMvc.perform(get("/api/v1/assets/statistics"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.customer", is(1)))
                .andExpect(jsonPath("$.depot", is(1)));
    }

    @Test
    void moveAsset_ValidMove_ReturnsUpdatedAsset() throws Exception {
        // Given
        Asset customer1 = createTestCustomer("CUST-001", "Customer 1");
        Asset customer2 = createTestCustomer("CUST-002", "Customer 2");
        assetRepository.save(customer1);
        assetRepository.save(customer2);

        Asset depot = createTestDepot(customer1.getAssetId());
        assetRepository.save(depot);

        // When & Then
        mockMvc.perform(post("/api/v1/assets/{assetId}/move", depot.getAssetId())
                .param("newParentAssetId", customer2.getAssetId()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.parentAssetId", is(customer2.getAssetId())));
    }

    @Test
    void healthCheck_ReturnsHealthStatus() throws Exception {
        // When & Then
        mockMvc.perform(get("/api/v1/assets/health"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status", is("UP")))
                .andExpect(jsonPath("$.service", is("Asset Management Service")))
                .andExpect(jsonPath("$.timestamp", notNullValue()));
    }

    // Helper methods
    private Asset createTestCustomer() {
        return createTestCustomer("CUST-001", "Test Customer");
    }

    private Asset createTestCustomer(String id, String name) {
        Asset asset = new Asset();
        Asset.AssetMetadata metadata = new Asset.AssetMetadata();
        metadata.setAssetId(generateAssetId());
        metadata.setCategoryName("customer");
        metadata.setName(name);
        metadata.setCreatedOn(LocalDateTime.now());
        metadata.setLastModifiedOn(LocalDateTime.now());
        metadata.setIsDeleted(false);
        metadata.setIsTestAsset(false);
        metadata.setOperationType("AssetInsert");
        asset.setMetadata(metadata);
        asset.setData(Map.of(
            "id", id,
            "description", name + " Description",
            "email", "test@example.com",
            "country", "USA"
        ));
        return asset;
    }

    private Asset createTestDepot(String parentAssetId) {
        return createTestDepot(parentAssetId, "DEPOT-001", "Test Depot");
    }

    private Asset createTestDepot(String parentAssetId, String id, String name) {
        Asset asset = new Asset();
        Asset.AssetMetadata metadata = new Asset.AssetMetadata();
        metadata.setAssetId(generateAssetId());
        metadata.setCategoryName("depot");
        metadata.setName(name);
        metadata.setParentAssetId(parentAssetId);
        metadata.setCreatedOn(LocalDateTime.now());
        metadata.setLastModifiedOn(LocalDateTime.now());
        metadata.setIsDeleted(false);
        metadata.setIsTestAsset(false);
        metadata.setOperationType("AssetInsert");
        asset.setMetadata(metadata);
        asset.setData(Map.of(
            "id", id,
            "timezone", "America/New_York",
            "address1", "123 Main St",
            "city", "New York",
            "state", "NY"
        ));
        return asset;
    }

    private String generateAssetId() {
        return java.util.UUID.randomUUID().toString().replace("-", "").substring(0, 8);
    }
}