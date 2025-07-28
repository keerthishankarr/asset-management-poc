package com.siemens.asset.management.service;

import com.siemens.asset.management.exception.HierarchyViolationException;
import com.siemens.asset.management.model.entity.Asset;
import com.siemens.asset.management.repository.AssetRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

/**
 * Unit tests for HierarchyService
 */
@ExtendWith(MockitoExtension.class)
class HierarchyServiceTest {

    @Mock
    private AssetRepository assetRepository;

    @InjectMocks
    private HierarchyService hierarchyService;

    private Asset customerAsset;
    private Asset depotAsset;
    private Asset locationAsset;

    @BeforeEach
    void setUp() {
        // Setup customer asset
        customerAsset = new Asset();
        Asset.AssetMetadata customerMetadata = new Asset.AssetMetadata();
        customerMetadata.setAssetId("customer-001");
        customerMetadata.setCategoryName("customer");
        customerMetadata.setName("Test Customer");
        customerMetadata.setIsDeleted(false);
        customerAsset.setMetadata(customerMetadata);

        // Setup depot asset
        depotAsset = new Asset();
        Asset.AssetMetadata depotMetadata = new Asset.AssetMetadata();
        depotMetadata.setAssetId("depot-001");
        depotMetadata.setCategoryName("depot");
        depotMetadata.setName("Test Depot");
        depotMetadata.setParentAssetId("customer-001");
        depotMetadata.setIsDeleted(false);
        depotAsset.setMetadata(depotMetadata);

        // Setup location asset
        locationAsset = new Asset();
        Asset.AssetMetadata locationMetadata = new Asset.AssetMetadata();
        locationMetadata.setAssetId("location-001");
        locationMetadata.setCategoryName("location");
        locationMetadata.setName("Test Location");
        locationMetadata.setParentAssetId("depot-001");
        locationMetadata.setIsDeleted(false);
        locationAsset.setMetadata(locationMetadata);
    }

    @Test
    void validateParentChild_ValidCustomerRoot_DoesNotThrow() {
        // When & Then
        assertDoesNotThrow(() -> hierarchyService.validateParentChild(null, "customer"));
    }

    @Test
    void validateParentChild_InvalidRoot_ThrowsException() {
        // When & Then
        HierarchyViolationException exception = assertThrows(HierarchyViolationException.class,
                () -> hierarchyService.validateParentChild(null, "depot"));
        
        assertTrue(exception.getMessage().contains("Only customer assets can be root assets"));
    }

    @Test
    void validateParentChild_ValidDepotUnderCustomer_DoesNotThrow() {
        // Given
        when(assetRepository.findByMetadataAssetId("customer-001"))
                .thenReturn(Optional.of(customerAsset));

        // When & Then
        assertDoesNotThrow(() -> hierarchyService.validateParentChild("customer-001", "depot"));
        verify(assetRepository).findByMetadataAssetId("customer-001");
    }

    @Test
    void validateParentChild_InvalidDepotUnderLocation_ThrowsException() {
        // Given
        when(assetRepository.findByMetadataAssetId("location-001"))
                .thenReturn(Optional.of(locationAsset));

        // When & Then
        HierarchyViolationException exception = assertThrows(HierarchyViolationException.class,
                () -> hierarchyService.validateParentChild("location-001", "depot"));
        
        assertTrue(exception.getMessage().contains("Invalid parent-child relationship"));
    }

    @Test
    void validateParentChild_NonExistentParent_ThrowsException() {
        // Given
        when(assetRepository.findByMetadataAssetId("non-existent"))
                .thenReturn(Optional.empty());

        // When & Then
        HierarchyViolationException exception = assertThrows(HierarchyViolationException.class,
                () -> hierarchyService.validateParentChild("non-existent", "depot"));
        
        assertTrue(exception.getMessage().contains("Parent asset not found"));
    }

    @Test
    void validateParentChild_DeletedParent_ThrowsException() {
        // Given
        customerAsset.getMetadata().setIsDeleted(true);
        when(assetRepository.findByMetadataAssetId("customer-001"))
                .thenReturn(Optional.of(customerAsset));

        // When & Then
        HierarchyViolationException exception = assertThrows(HierarchyViolationException.class,
                () -> hierarchyService.validateParentChild("customer-001", "depot"));
        
        assertTrue(exception.getMessage().contains("Cannot create child under deleted parent"));
    }

    @Test
    void validateNotCircularReference_SelfReference_ThrowsException() {
        // When & Then
        HierarchyViolationException exception = assertThrows(HierarchyViolationException.class,
                () -> hierarchyService.validateNotCircularReference("asset-001", "asset-001"));
        
        assertTrue(exception.getMessage().contains("Asset cannot be its own parent"));
    }

    @Test
    void validateNotCircularReference_NullParent_DoesNotThrow() {
        // When & Then
        assertDoesNotThrow(() -> hierarchyService.validateNotCircularReference("asset-001", null));
    }

    @Test
    void validateNotCircularReference_EmptyParent_DoesNotThrow() {
        // When & Then
        assertDoesNotThrow(() -> hierarchyService.validateNotCircularReference("asset-001", ""));
    }

    @Test
    void validateNotCircularReference_ValidMove_DoesNotThrow() {
        // Given
        when(assetRepository.findByMetadataAssetId("depot-001"))
                .thenReturn(Optional.of(depotAsset));
        when(assetRepository.findByMetadataAssetId("customer-001"))
                .thenReturn(Optional.of(customerAsset));

        // When & Then - Moving depot to a different customer (not a descendant)
        assertDoesNotThrow(() -> hierarchyService.validateNotCircularReference("customer-001", "depot-001"));
    }

    @Test
    void getMaxDepthForCategory_ValidCategory_ReturnsCorrectDepth() {
        // When & Then
        assertEquals(1, hierarchyService.getMaxDepthForCategory("customer"));
        assertEquals(2, hierarchyService.getMaxDepthForCategory("depot"));
        assertEquals(3, hierarchyService.getMaxDepthForCategory("location"));
        assertEquals(4, hierarchyService.getMaxDepthForCategory("chargepoint"));
        assertEquals(5, hierarchyService.getMaxDepthForCategory("evse"));
        assertEquals(6, hierarchyService.getMaxDepthForCategory("connector"));
    }

    @Test
    void getMaxDepthForCategory_InvalidCategory_ReturnsDefault() {
        // When
        int depth = hierarchyService.getMaxDepthForCategory("invalid-category");

        // Then
        assertEquals(10, depth); // Default max depth
    }

    @Test
    void getAllowedChildCategories_Customer_ReturnsDepotAndFleet() {
        // Given
        when(assetRepository.findByMetadataAssetId("customer-001"))
                .thenReturn(Optional.of(customerAsset));

        // When
        List<String> allowedChildren = hierarchyService.getAllowedChildCategories("customer-001");

        // Then
        assertEquals(2, allowedChildren.size());
        assertTrue(allowedChildren.contains("depot"));
        assertTrue(allowedChildren.contains("fleet"));
    }

    @Test
    void getAllowedChildCategories_Depot_ReturnsLocation() {
        // Given
        when(assetRepository.findByMetadataAssetId("depot-001"))
                .thenReturn(Optional.of(depotAsset));

        // When
        List<String> allowedChildren = hierarchyService.getAllowedChildCategories("depot-001");

        // Then
        assertEquals(1, allowedChildren.size());
        assertTrue(allowedChildren.contains("location"));
    }

    @Test
    void getAllowedChildCategories_NullParent_ReturnsCustomer() {
        // When
        List<String> allowedChildren = hierarchyService.getAllowedChildCategories(null);

        // Then
        assertEquals(1, allowedChildren.size());
        assertTrue(allowedChildren.contains("customer"));
    }

    @Test
    void getAllowedChildCategories_NonExistentParent_ReturnsEmpty() {
        // Given
        when(assetRepository.findByMetadataAssetId("non-existent"))
                .thenReturn(Optional.empty());

        // When
        List<String> allowedChildren = hierarchyService.getAllowedChildCategories("non-existent");

        // Then
        assertTrue(allowedChildren.isEmpty());
    }

    @Test
    void canHaveChildren_Customer_ReturnsTrue() {
        // Given
        when(assetRepository.findByMetadataAssetId("customer-001"))
                .thenReturn(Optional.of(customerAsset));

        // When
        boolean canHaveChildren = hierarchyService.canHaveChildren("customer-001");

        // Then
        assertTrue(canHaveChildren);
    }

    @Test
    void canHaveChildren_Connector_ReturnsFalse() {
        // Given
        Asset connectorAsset = new Asset();
        Asset.AssetMetadata connectorMetadata = new Asset.AssetMetadata();
        connectorMetadata.setAssetId("connector-001");
        connectorMetadata.setCategoryName("connector");
        connectorAsset.setMetadata(connectorMetadata);

        when(assetRepository.findByMetadataAssetId("connector-001"))
                .thenReturn(Optional.of(connectorAsset));

        // When
        boolean canHaveChildren = hierarchyService.canHaveChildren("connector-001");

        // Then
        assertFalse(canHaveChildren);
    }

    @Test
    void canHaveChildren_NonExistentAsset_ReturnsFalse() {
        // Given
        when(assetRepository.findByMetadataAssetId("non-existent"))
                .thenReturn(Optional.empty());

        // When
        boolean canHaveChildren = hierarchyService.canHaveChildren("non-existent");

        // Then
        assertFalse(canHaveChildren);
    }

    @Test
    void getHierarchyPath_ValidAsset_ReturnsPath() {
        // Given
        when(assetRepository.findByMetadataAssetId("location-001"))
                .thenReturn(Optional.of(locationAsset));
        when(assetRepository.findByMetadataAssetId("depot-001"))
                .thenReturn(Optional.of(depotAsset));
        when(assetRepository.findByMetadataAssetId("customer-001"))
                .thenReturn(Optional.of(customerAsset));

        // When
        List<String> path = hierarchyService.getHierarchyPath("location-001");

        // Then
        assertFalse(path.isEmpty());
        assertEquals("Test Customer", path.get(0)); // Root should be first
        assertTrue(path.contains("Test Depot"));
        assertTrue(path.contains("Test Location"));
    }

    @Test
    void getHierarchyPath_RootAsset_ReturnsSinglePath() {
        // Given
        when(assetRepository.findByMetadataAssetId("customer-001"))
                .thenReturn(Optional.of(customerAsset));

        // When
        List<String> path = hierarchyService.getHierarchyPath("customer-001");

        // Then
        assertEquals(1, path.size());
        assertEquals("Test Customer", path.get(0));
    }

    @Test
    void getHierarchyPath_NonExistentAsset_ReturnsEmpty() {
        // Given
        when(assetRepository.findByMetadataAssetId("non-existent"))
                .thenReturn(Optional.empty());

        // When
        List<String> path = hierarchyService.getHierarchyPath("non-existent");

        // Then
        assertTrue(path.isEmpty());
    }

    @Test
    void validateHierarchyDepth_ValidDepth_DoesNotThrow() {
        // Given
        when(assetRepository.findByMetadataAssetId("customer-001"))
                .thenReturn(Optional.of(customerAsset));

        // When & Then
        assertDoesNotThrow(() -> hierarchyService.validateHierarchyDepth("customer-001", "depot"));
    }

    @Test
    void validateHierarchyDepth_NullParent_DoesNotThrow() {
        // When & Then
        assertDoesNotThrow(() -> hierarchyService.validateHierarchyDepth(null, "customer"));
    }
}