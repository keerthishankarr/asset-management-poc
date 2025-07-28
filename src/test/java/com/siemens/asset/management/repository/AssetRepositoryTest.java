package com.siemens.asset.management.repository;

import com.siemens.asset.management.model.dto.AssetSearchCriteria;
import com.siemens.asset.management.model.entity.Asset;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.data.mongo.DataMongoTest;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.test.context.DynamicPropertyRegistry;
import org.springframework.test.context.DynamicPropertySource;
import org.testcontainers.containers.MongoDBContainer;
import org.testcontainers.junit.jupiter.Container;
import org.testcontainers.junit.jupiter.Testcontainers;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.junit.jupiter.api.Assertions.*;

/**
 * Repository tests for AssetRepository
 */
@DataMongoTest
@Testcontainers
class AssetRepositoryTest {

    @Container
    static MongoDBContainer mongoDBContainer = new MongoDBContainer("mongo:6.0")
            .withExposedPorts(27017);

    @DynamicPropertySource
    static void configureProperties(DynamicPropertyRegistry registry) {
        registry.add("spring.data.mongodb.uri", mongoDBContainer::getReplicaSetUrl);
    }

    @Autowired
    private AssetRepository assetRepository;

    private Asset customer;
    private Asset depot;
    private Asset location;
    private Asset chargepoint;

    @BeforeEach
    void setUp() {
        assetRepository.deleteAll();
        setupTestData();
    }

    void setupTestData() {
        // Create customer (root)
        customer = createAsset("customer-001", "customer", "ACME Customer", null);
        customer = assetRepository.save(customer);

        // Create depot under customer
        depot = createAsset("depot-001", "depot", "Main Depot", customer.getAssetId());
        depot = assetRepository.save(depot);

        // Create location under depot
        location = createAsset("location-001", "location", "Location 1", depot.getAssetId());
        location = assetRepository.save(location);

        // Create chargepoint under location
        chargepoint = createAsset("cp-001", "chargepoint", "Chargepoint 1", location.getAssetId());
        chargepoint = assetRepository.save(chargepoint);
    }

    @Test
    void findByMetadataAssetId_ExistingAsset_ReturnsAsset() {
        // When
        Optional<Asset> result = assetRepository.findByMetadataAssetId(customer.getAssetId());

        // Then
        assertTrue(result.isPresent());
        assertEquals(customer.getAssetId(), result.get().getAssetId());
        assertEquals("ACME Customer", result.get().getName());
    }

    @Test
    void findByMetadataAssetId_NonExistentAsset_ReturnsEmpty() {
        // When
        Optional<Asset> result = assetRepository.findByMetadataAssetId("non-existent");

        // Then
        assertFalse(result.isPresent());
    }

    @Test
    void findByMetadataCategoryNameAndMetadataIsDeletedFalse_ValidCategory_ReturnsAssets() {
        // When
        List<Asset> result = assetRepository.findByMetadataCategoryNameAndMetadataIsDeletedFalse("customer");

        // Then
        assertEquals(1, result.size());
        assertEquals(customer.getAssetId(), result.get(0).getAssetId());
    }

    @Test
    void findByMetadataParentAssetIdAndMetadataIsDeletedFalse_ValidParent_ReturnsChildren() {
        // When
        List<Asset> result = assetRepository.findByMetadataParentAssetIdAndMetadataIsDeletedFalse(customer.getAssetId());

        // Then
        assertEquals(1, result.size());
        assertEquals(depot.getAssetId(), result.get(0).getAssetId());
        assertEquals("depot", result.get(0).getCategoryName());
    }

    @Test
    void findRootAssets_ReturnsCustomersOnly() {
        // Given - Create another customer
        Asset customer2 = createAsset("customer-002", "customer", "Beta Customer", null);
        assetRepository.save(customer2);

        // When
        List<Asset> result = assetRepository.findRootAssets();

        // Then
        assertEquals(2, result.size());
        assertTrue(result.stream().allMatch(asset -> "customer".equals(asset.getCategoryName())));
        assertTrue(result.stream().allMatch(asset -> asset.getParentAssetId() == null || asset.getParentAssetId().isEmpty()));
    }

    @Test
    void findByNameContainingIgnoreCase_PartialMatch_ReturnsMatchingAssets() {
        // When
        List<Asset> result = assetRepository.findByNameContainingIgnoreCase("acme");

        // Then
        assertEquals(1, result.size());
        assertEquals(customer.getAssetId(), result.get(0).getAssetId());
    }

    @Test
    void existsByMetadataAssetId_ExistingAsset_ReturnsTrue() {
        // When
        boolean exists = assetRepository.existsByMetadataAssetId(customer.getAssetId());

        // Then
        assertTrue(exists);
    }

    @Test
    void existsByMetadataAssetId_NonExistentAsset_ReturnsFalse() {
        // When
        boolean exists = assetRepository.existsByMetadataAssetId("non-existent");

        // Then
        assertFalse(exists);
    }

    @Test
    void countByMetadataCategoryNameAndMetadataIsDeletedFalse_ValidCategory_ReturnsCount() {
        // When
        long count = assetRepository.countByMetadataCategoryNameAndMetadataIsDeletedFalse("customer");

        // Then
        assertEquals(1, count);
    }

    @Test
    void countByMetadataParentAssetIdAndMetadataIsDeletedFalse_ValidParent_ReturnsChildCount() {
        // When
        long count = assetRepository.countByMetadataParentAssetIdAndMetadataIsDeletedFalse(customer.getAssetId());

        // Then
        assertEquals(1, count);
    }

    @Test
    void countByMetadataIsDeletedFalse_ReturnsActiveAssetCount() {
        // When
        long count = assetRepository.countByMetadataIsDeletedFalse();

        // Then
        assertEquals(4, count); // customer, depot, location, chargepoint
    }

    @Test
    void findByDataField_ValidFieldAndValue_ReturnsMatchingAssets() {
        // When
        List<Asset> result = assetRepository.findByDataField("id", "CUST-001");

        // Then
        assertEquals(1, result.size());
        assertEquals(customer.getAssetId(), result.get(0).getAssetId());
    }

    @Test
    void findByMetadataIsDeletedTrue_DeletedAssets_ReturnsDeleted() {
        // Given - Mark an asset as deleted
        depot.getMetadata().setIsDeleted(true);
        assetRepository.save(depot);

        // When
        List<Asset> result = assetRepository.findByMetadataIsDeletedTrue();

        // Then
        assertEquals(1, result.size());
        assertEquals(depot.getAssetId(), result.get(0).getAssetId());
        assertTrue(result.get(0).getIsDeleted());
    }

    @Test
    void findByCriteria_NameFilter_ReturnsFilteredResults() {
        // Given
        AssetSearchCriteria criteria = AssetSearchCriteria.builder()
                .name("ACME")
                .build();
        Pageable pageable = PageRequest.of(0, 10);

        // When
        Page<Asset> result = assetRepository.findByCriteria(criteria, pageable);

        // Then
        assertEquals(1, result.getTotalElements());
        assertEquals(customer.getAssetId(), result.getContent().get(0).getAssetId());
    }

    @Test
    void findByCriteria_CategoryFilter_ReturnsFilteredResults() {
        // Given
        AssetSearchCriteria criteria = AssetSearchCriteria.builder()
                .categoryName("depot")
                .build();
        Pageable pageable = PageRequest.of(0, 10);

        // When
        Page<Asset> result = assetRepository.findByCriteria(criteria, pageable);

        // Then
        assertEquals(1, result.getTotalElements());
        assertEquals(depot.getAssetId(), result.getContent().get(0).getAssetId());
    }

    @Test
    void findByCriteria_ParentFilter_ReturnsFilteredResults() {
        // Given
        AssetSearchCriteria criteria = AssetSearchCriteria.builder()
                .parentAssetId(customer.getAssetId())
                .build();
        Pageable pageable = PageRequest.of(0, 10);

        // When
        Page<Asset> result = assetRepository.findByCriteria(criteria, pageable);

        // Then
        assertEquals(1, result.getTotalElements());
        assertEquals(depot.getAssetId(), result.getContent().get(0).getAssetId());
    }

    @Test
    void findByCriteria_MultipleFilters_ReturnsFilteredResults() {
        // Given
        AssetSearchCriteria criteria = AssetSearchCriteria.builder()
                .categoryName("depot")
                .parentAssetId(customer.getAssetId())
                .name("Main")
                .build();
        Pageable pageable = PageRequest.of(0, 10);

        // When
        Page<Asset> result = assetRepository.findByCriteria(criteria, pageable);

        // Then
        assertEquals(1, result.getTotalElements());
        assertEquals(depot.getAssetId(), result.getContent().get(0).getAssetId());
    }

    @Test
    void findByCriteria_SearchText_ReturnsFilteredResults() {
        // Given
        AssetSearchCriteria criteria = AssetSearchCriteria.builder()
                .searchText("CUST-001")
                .build();
        Pageable pageable = PageRequest.of(0, 10);

        // When
        Page<Asset> result = assetRepository.findByCriteria(criteria, pageable);

        // Then
        assertEquals(1, result.getTotalElements());
        assertEquals(customer.getAssetId(), result.getContent().get(0).getAssetId());
    }

    @Test
    void findByCriteria_IncludeDeleted_ReturnsAllAssets() {
        // Given - Delete an asset
        depot.getMetadata().setIsDeleted(true);
        assetRepository.save(depot);

        AssetSearchCriteria criteria = AssetSearchCriteria.builder()
                .isDeleted(true)
                .build();
        Pageable pageable = PageRequest.of(0, 10);

        // When
        Page<Asset> result = assetRepository.findByCriteria(criteria, pageable);

        // Then
        assertEquals(1, result.getTotalElements());
        assertTrue(result.getContent().get(0).getIsDeleted());
    }

    @Test
    void findByCriteria_DateRangeFilter_ReturnsFilteredResults() {
        // Given
        LocalDateTime yesterday = LocalDateTime.now().minusDays(1);
        LocalDateTime tomorrow = LocalDateTime.now().plusDays(1);
        
        AssetSearchCriteria criteria = AssetSearchCriteria.builder()
                .createdAfter(yesterday)
                .createdBefore(tomorrow)
                .build();
        Pageable pageable = PageRequest.of(0, 10);

        // When
        Page<Asset> result = assetRepository.findByCriteria(criteria, pageable);

        // Then
        assertEquals(4, result.getTotalElements()); // All assets created today
    }

    @Test
    void findHierarchyByParentId_RootAssets_ReturnsCustomers() {
        // When
        List<Asset> result = assetRepository.findHierarchyByParentId(null, 1);

        // Then
        assertEquals(1, result.size());
        assertEquals(customer.getAssetId(), result.get(0).getAssetId());
        assertEquals("customer", result.get(0).getCategoryName());
    }

    @Test
    void findHierarchyByParentId_WithParent_ReturnsChildren() {
        // When
        List<Asset> result = assetRepository.findHierarchyByParentId(customer.getAssetId(), 2);

        // Then
        assertThat(result).isNotEmpty();
        // Should include direct children and possibly their children
        assertTrue(result.stream().anyMatch(asset -> depot.getAssetId().equals(asset.getAssetId())));
    }

    @Test
    void findAssetPath_ValidAsset_ReturnsPathToRoot() {
        // When
        List<Asset> result = assetRepository.findAssetPath(chargepoint.getAssetId());

        // Then
        assertThat(result).isNotEmpty();
        // Should include the chargepoint and its ancestors
        assertTrue(result.stream().anyMatch(asset -> chargepoint.getAssetId().equals(asset.getAssetId())));
    }

    @Test
    void findAllDescendants_ValidParent_ReturnsAllDescendants() {
        // When
        List<Asset> result = assetRepository.findAllDescendants(customer.getAssetId(), null);

        // Then
        assertThat(result).hasSize(3); // depot, location, chargepoint
        assertTrue(result.stream().anyMatch(asset -> depot.getAssetId().equals(asset.getAssetId())));
        assertTrue(result.stream().anyMatch(asset -> location.getAssetId().equals(asset.getAssetId())));
        assertTrue(result.stream().anyMatch(asset -> chargepoint.getAssetId().equals(asset.getAssetId())));
    }

    @Test
    void findAllDescendants_WithCategoryFilter_ReturnsFilteredDescendants() {
        // When
        List<Asset> result = assetRepository.findAllDescendants(customer.getAssetId(), "depot");

        // Then
        assertEquals(1, result.size());
        assertEquals(depot.getAssetId(), result.get(0).getAssetId());
        assertEquals("depot", result.get(0).getCategoryName());
    }

    @Test
    void getHierarchyStatistics_ValidRoot_ReturnsStatistics() {
        // When
        Map<String, Long> result = assetRepository.getHierarchyStatistics(customer.getAssetId());

        // Then
        assertThat(result).isNotEmpty();
        assertTrue(result.containsKey("depot"));
        assertTrue(result.containsKey("location"));
        assertTrue(result.containsKey("chargepoint"));
        assertEquals(1L, result.get("depot"));
        assertEquals(1L, result.get("location"));
        assertEquals(1L, result.get("chargepoint"));
    }

    @Test
    void getHierarchyStatistics_GlobalStats_ReturnsAllStatistics() {
        // When
        Map<String, Long> result = assetRepository.getHierarchyStatistics(null);

        // Then
        assertThat(result).isNotEmpty();
        assertTrue(result.containsKey("customer"));
        assertTrue(result.containsKey("depot"));
        assertTrue(result.containsKey("location"));
        assertTrue(result.containsKey("chargepoint"));
        assertEquals(1L, result.get("customer"));
        assertEquals(1L, result.get("depot"));
        assertEquals(1L, result.get("location"));
        assertEquals(1L, result.get("chargepoint"));
    }

    @Test
    void findOrphanedAssets_WithOrphanedAsset_ReturnsOrphans() {
        // Given - Create an asset with non-existent parent
        Asset orphan = createAsset("orphan-001", "depot", "Orphaned Depot", "non-existent-parent");
        assetRepository.save(orphan);

        // When
        List<Asset> result = assetRepository.findOrphanedAssets();

        // Then
        assertEquals(1, result.size());
        assertEquals(orphan.getAssetId(), result.get(0).getAssetId());
    }

    @Test
    void bulkUpdateOperationType_ValidAssetIds_UpdatesOperationType() {
        // Given
        List<String> assetIds = List.of(customer.getAssetId(), depot.getAssetId());
        String newOperationType = "BulkUpdate";

        // When
        long updatedCount = assetRepository.bulkUpdateOperationType(assetIds, newOperationType);

        // Then
        assertEquals(2, updatedCount);

        // Verify updates
        Optional<Asset> updatedCustomer = assetRepository.findByMetadataAssetId(customer.getAssetId());
        Optional<Asset> updatedDepot = assetRepository.findByMetadataAssetId(depot.getAssetId());
        
        assertTrue(updatedCustomer.isPresent());
        assertTrue(updatedDepot.isPresent());
        assertEquals(newOperationType, updatedCustomer.get().getMetadata().getOperationType());
        assertEquals(newOperationType, updatedDepot.get().getMetadata().getOperationType());
    }

    // Helper method to create test assets
    private Asset createAsset(String dataId, String categoryName, String name, String parentAssetId) {
        Asset asset = new Asset();
        
        Asset.AssetMetadata metadata = new Asset.AssetMetadata();
        metadata.setAssetId(generateAssetId());
        metadata.setCategoryName(categoryName);
        metadata.setName(name);
        metadata.setParentAssetId(parentAssetId);
        metadata.setCreatedOn(LocalDateTime.now());
        metadata.setLastModifiedOn(LocalDateTime.now());
        metadata.setIsDeleted(false);
        metadata.setIsTestAsset(false);
        metadata.setOperationType("AssetInsert");
        
        asset.setMetadata(metadata);
        asset.setData(Map.of("id", dataId));
        
        return asset;
    }

    private String generateAssetId() {
        return java.util.UUID.randomUUID().toString().replace("-", "").substring(0, 8);
    }
}