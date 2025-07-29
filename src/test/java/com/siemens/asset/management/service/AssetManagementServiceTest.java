package com.siemens.asset.management.service;

import com.siemens.asset.management.exception.*;
import com.siemens.asset.management.model.dto.*;
import com.siemens.asset.management.model.entity.Asset;
import com.siemens.asset.management.repository.AssetRepository;
import com.siemens.asset.management.repository.AssetSchemaRepository;
import com.siemens.asset.management.service.mapper.AssetMapper;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.Pageable;

import java.time.LocalDateTime;
import java.util.*;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;

/**
 * Unit tests for AssetManagementService
 */
@ExtendWith(MockitoExtension.class)
class AssetManagementServiceTest {

    @Mock
    private AssetRepository assetRepository;
    
    @Mock
    private SchemaValidationService schemaValidationService;
    
    @Mock
    private HierarchyService hierarchyService;
    
    @Mock
    private ApplicationEventPublisher eventPublisher;
    
    @Mock
    private AssetMapper assetMapper;

    @InjectMocks
    private AssetManagementService assetManagementService;

    private Asset sampleAsset;
    private AssetResponse sampleAssetResponse;
    private CreateAssetRequest createRequest;
    private UpdateAssetRequest updateRequest;

    @BeforeEach
    void setUp() {
        // Setup sample asset
        sampleAsset = new Asset();
        Asset.AssetMetadata metadata = new Asset.AssetMetadata();
        metadata.setAssetId("test-asset-id");
        metadata.setCategoryName("customer");
        metadata.setName("Test Customer");
        metadata.setCreatedOn(LocalDateTime.now());
        metadata.setLastModifiedOn(LocalDateTime.now());
        metadata.setIsDeleted(false);
        metadata.setIsTestAsset(false);
        metadata.setOperationType("AssetInsert");
        sampleAsset.setMetadata(metadata);
        sampleAsset.setData(Map.of("id", "CUST-001", "email", "test@example.com"));

        // Setup sample response
        sampleAssetResponse = new AssetResponse();
        sampleAssetResponse.setAssetId("test-asset-id");
        sampleAssetResponse.setCategoryName("customer");
        sampleAssetResponse.setName("Test Customer");
        sampleAssetResponse.setIsDeleted(false);

        // Setup sample requests
        createRequest = CreateAssetRequest.builder()
                .categoryName("customer")
                .name("Test Customer")
                .data(Map.of("id", "CUST-001", "email", "test@example.com"))
                .build();

        updateRequest = UpdateAssetRequest.builder()
                .name("Updated Customer")
                .updateDataField("email", "updated@example.com")
                .build();
    }

    @Test
    void createAsset_ValidRequest_ReturnsAssetResponse() {
        // Given
        when(assetRepository.existsByMetadataAssetId(anyString())).thenReturn(false);
        when(assetRepository.save(any(Asset.class))).thenReturn(sampleAsset);
        when(assetMapper.toResponse(sampleAsset)).thenReturn(sampleAssetResponse);

        // When
        AssetResponse result = assetManagementService.createAsset(createRequest);

        // Then
        assertNotNull(result);
        assertEquals("test-asset-id", result.getAssetId());
        assertEquals("customer", result.getCategoryName());
        assertEquals("Test Customer", result.getName());

        verify(hierarchyService).validateParentChild(null, "customer");
        verify(schemaValidationService).validateAssetData("customer", createRequest.getData());
        verify(assetRepository).save(any(Asset.class));
        verify(eventPublisher).publishEvent(any());
    }

    @Test
    void createAsset_InvalidCategory_ThrowsException() {
        // Given
        createRequest.setCategoryName("invalid-category");

        // When & Then
        assertThrows(InvalidAssetCategoryException.class, 
                () -> assetManagementService.createAsset(createRequest));

        verify(assetRepository, never()).save(any());
        verify(eventPublisher, never()).publishEvent(any());
    }

    @Test
    void createAsset_HierarchyViolation_ThrowsException() {
        // Given
        doThrow(new HierarchyViolationException("Invalid hierarchy"))
                .when(hierarchyService).validateParentChild(null, "customer");

        // When & Then
        assertThrows(HierarchyViolationException.class, 
                () -> assetManagementService.createAsset(createRequest));

        verify(assetRepository, never()).save(any());
        verify(eventPublisher, never()).publishEvent(any());
    }

    @Test
    void createAsset_ValidationFailure_ThrowsException() {
        // Given
        doThrow(new ValidationException("Required field missing"))
                .when(schemaValidationService).validateAssetData("customer", createRequest.getData());

        // When & Then
        assertThrows(ValidationException.class, 
                () -> assetManagementService.createAsset(createRequest));

        verify(assetRepository, never()).save(any());
        verify(eventPublisher, never()).publishEvent(any());
    }

    @Test
    void getAsset_ExistingAsset_ReturnsAssetResponse() {
        // Given
        String assetId = "test-asset-id";
        when(assetRepository.findByMetadataAssetId(assetId)).thenReturn(Optional.of(sampleAsset));
        when(assetMapper.toResponse(sampleAsset)).thenReturn(sampleAssetResponse);

        // When
        AssetResponse result = assetManagementService.getAsset(assetId);

        // Then
        assertNotNull(result);
        assertEquals(assetId, result.getAssetId());
        verify(assetRepository).findByMetadataAssetId(assetId);
    }

    @Test
    void getAsset_NonExistentAsset_ThrowsException() {
        // Given
        String assetId = "non-existent-id";
        when(assetRepository.findByMetadataAssetId(assetId)).thenReturn(Optional.empty());

        // When & Then
        AssetNotFoundException exception = assertThrows(AssetNotFoundException.class, 
                () -> assetManagementService.getAsset(assetId));
        
        assertTrue(exception.getMessage().contains("not found"));
        verify(assetRepository).findByMetadataAssetId(assetId);
    }

    @Test
    void getAsset_DeletedAsset_ThrowsException() {
        // Given
        String assetId = "deleted-asset-id";
        sampleAsset.getMetadata().setIsDeleted(true);
        when(assetRepository.findByMetadataAssetId(assetId)).thenReturn(Optional.of(sampleAsset));

        // When & Then
        AssetNotFoundException exception = assertThrows(AssetNotFoundException.class, 
                () -> assetManagementService.getAsset(assetId));
        
        assertTrue(exception.getMessage().contains("deleted"));
    }

    @Test
    void updateAsset_ValidRequest_ReturnsUpdatedAsset() {
        // Given
        String assetId = "test-asset-id";
        when(assetRepository.findByMetadataAssetId(assetId)).thenReturn(Optional.of(sampleAsset));
        when(assetRepository.save(any(Asset.class))).thenReturn(sampleAsset);
        when(assetMapper.toResponse(sampleAsset)).thenReturn(sampleAssetResponse);

        // When
        AssetResponse result = assetManagementService.updateAsset(assetId, updateRequest);

        // Then
        assertNotNull(result);
        verify(assetRepository).findByMetadataAssetId(assetId);
        verify(assetRepository).save(any(Asset.class));
        verify(eventPublisher).publishEvent(any());
    }

    @Test
    void updateAsset_NonExistentAsset_ThrowsException() {
        // Given
        String assetId = "non-existent-id";
        when(assetRepository.findByMetadataAssetId(assetId)).thenReturn(Optional.empty());

        // When & Then
        assertThrows(AssetNotFoundException.class, 
                () -> assetManagementService.updateAsset(assetId, updateRequest));

        verify(assetRepository, never()).save(any());
    }

    @Test
    void updateAsset_ParentChange_ValidatesHierarchy() {
        // Given
        String assetId = "test-asset-id";
        String newParentId = "new-parent-id";
        updateRequest.setParentAssetId(newParentId);
        
        when(assetRepository.findByMetadataAssetId(assetId)).thenReturn(Optional.of(sampleAsset));
        when(assetRepository.save(any(Asset.class))).thenReturn(sampleAsset);
        when(assetMapper.toResponse(sampleAsset)).thenReturn(sampleAssetResponse);

        // When
        assetManagementService.updateAsset(assetId, updateRequest);

        // Then
        verify(hierarchyService).validateParentChild(newParentId, "customer");
        verify(hierarchyService).validateNotCircularReference(assetId, newParentId);
    }

    @Test
    void deleteAsset_ExistingAssetWithoutChildren_DeletesSuccessfully() {
        // Given
        String assetId = "test-asset-id";
        when(assetRepository.findByMetadataAssetId(assetId)).thenReturn(Optional.of(sampleAsset));
        when(assetRepository.countByMetadataParentAssetIdAndMetadataIsDeletedFalse(assetId)).thenReturn(0L);
        when(assetRepository.save(any(Asset.class))).thenReturn(sampleAsset);

        // When
        assetManagementService.deleteAsset(assetId);

        // Then
        verify(assetRepository).findByMetadataAssetId(assetId);
        verify(assetRepository).countByMetadataParentAssetIdAndMetadataIsDeletedFalse(assetId);
        verify(assetRepository).save(any(Asset.class));
        verify(eventPublisher).publishEvent(any());
    }

    @Test
    void deleteAsset_AssetWithChildren_ThrowsException() {
        // Given
        String assetId = "test-asset-id";
        when(assetRepository.findByMetadataAssetId(assetId)).thenReturn(Optional.of(sampleAsset));
        when(assetRepository.countByMetadataParentAssetIdAndMetadataIsDeletedFalse(assetId)).thenReturn(2L);

        // When & Then
        AssetDeletionException exception = assertThrows(AssetDeletionException.class, 
                () -> assetManagementService.deleteAsset(assetId));
        
        assertTrue(exception.getMessage().contains("children"));
        verify(assetRepository, never()).save(any());
    }

    @Test
    void deleteAsset_AlreadyDeleted_DoesNothing() {
        // Given
        String assetId = "deleted-asset-id";
        sampleAsset.getMetadata().setIsDeleted(true);
        when(assetRepository.findByMetadataAssetId(assetId)).thenReturn(Optional.of(sampleAsset));

        // When
        assetManagementService.deleteAsset(assetId);

        // Then
        verify(assetRepository).findByMetadataAssetId(assetId);
        verify(assetRepository, never()).save(any());
        verify(eventPublisher, never()).publishEvent(any());
    }

    @Test
    void getAssetHierarchy_ValidParent_ReturnsHierarchy() {
        // Given
        String parentAssetId = "parent-id";
        Integer maxDepth = 3;
        List<Asset> assets = Arrays.asList(sampleAsset);
        List<AssetResponse> responses = Arrays.asList(sampleAssetResponse);
        
        when(assetRepository.findHierarchyByParentId(parentAssetId, maxDepth)).thenReturn(assets);
        when(assetMapper.toResponse(sampleAsset)).thenReturn(sampleAssetResponse);

        // When
        List<AssetResponse> result = assetManagementService.getAssetHierarchy(parentAssetId, maxDepth);

        // Then
        assertNotNull(result);
        assertEquals(1, result.size());
        assertEquals(sampleAssetResponse, result.get(0));
        verify(assetRepository).findHierarchyByParentId(parentAssetId, maxDepth);
    }

    @Test
    void getAssetChildren_ValidParent_ReturnsChildren() {
        // Given
        String parentAssetId = "parent-id";
        List<Asset> children = Arrays.asList(sampleAsset);
        
        when(assetRepository.findByMetadataParentAssetIdAndMetadataIsDeletedFalse(parentAssetId))
                .thenReturn(children);
        when(assetMapper.toResponse(sampleAsset)).thenReturn(sampleAssetResponse);

        // When
        List<AssetResponse> result = assetManagementService.getAssetChildren(parentAssetId);

        // Then
        assertNotNull(result);
        assertEquals(1, result.size());
        verify(assetRepository).findByMetadataParentAssetIdAndMetadataIsDeletedFalse(parentAssetId);
    }

    @Test
    void searchAssets_ValidCriteria_ReturnsPagedResults() {
        // Given
        AssetSearchCriteria criteria = AssetSearchCriteria.builder()
                .categoryName("customer")
                .name("Test")
                .build();
        Pageable pageable = Pageable.ofSize(10);
        Page<Asset> assetPage = new PageImpl<>(Arrays.asList(sampleAsset));
        
        when(assetRepository.findByCriteria(criteria, pageable)).thenReturn(assetPage);
        when(assetMapper.toResponse(sampleAsset)).thenReturn(sampleAssetResponse);

        // When
        Page<AssetResponse> result = assetManagementService.searchAssets(criteria, pageable);

        // Then
        assertNotNull(result);
        assertEquals(1, result.getTotalElements());
        assertEquals(sampleAssetResponse, result.getContent().get(0));
        verify(assetRepository).findByCriteria(criteria, pageable);
    }

    @Test
    void getAssetPath_ValidAsset_ReturnsPath() {
        // Given
        String assetId = "test-asset-id";
        List<Asset> path = Arrays.asList(sampleAsset);
        
        when(assetRepository.findAssetPath(assetId)).thenReturn(path);
        when(assetMapper.toResponse(sampleAsset)).thenReturn(sampleAssetResponse);

        // When
        List<AssetResponse> result = assetManagementService.getAssetPath(assetId);

        // Then
        assertNotNull(result);
        assertEquals(1, result.size());
        verify(assetRepository).findAssetPath(assetId);
    }

    @Test
    void moveAsset_ValidMove_UpdatesParent() {
        // Given
        String assetId = "test-asset-id";
        String newParentId = "new-parent-id";
        Asset parentAsset = new Asset();
        Asset.AssetMetadata parentMetadata = new Asset.AssetMetadata();
        parentMetadata.setName("New Parent");
        parentAsset.setMetadata(parentMetadata);
        
        when(assetRepository.findByMetadataAssetId(assetId)).thenReturn(Optional.of(sampleAsset));
        when(assetRepository.findByMetadataAssetId(newParentId)).thenReturn(Optional.of(parentAsset));
        when(assetRepository.save(any(Asset.class))).thenReturn(sampleAsset);
        when(assetMapper.toResponse(sampleAsset)).thenReturn(sampleAssetResponse);

        // When
        AssetResponse result = assetManagementService.moveAsset(assetId, newParentId);

        // Then
        assertNotNull(result);
        verify(hierarchyService).validateParentChild(newParentId, "customer");
        verify(hierarchyService).validateNotCircularReference(assetId, newParentId);
        verify(assetRepository).save(any(Asset.class));
        verify(eventPublisher).publishEvent(any());
    }

    @Test
    void getHierarchyStatistics_ValidRoot_ReturnsStatistics() {
        // Given
        String rootAssetId = "root-id";
        Map<String, Long> stats = Map.of("customer", 1L, "depot", 3L);
        
        when(assetRepository.getHierarchyStatistics(rootAssetId)).thenReturn(stats);

        // When
        Map<String, Long> result = assetManagementService.getHierarchyStatistics(rootAssetId);

        // Then
        assertNotNull(result);
        assertEquals(1L, result.get("customer"));
        assertEquals(3L, result.get("depot"));
        verify(assetRepository).getHierarchyStatistics(rootAssetId);
    }

    @Test
    void getAllCategories_ReturnsAllCategories() {
        // When
        List<String> result = assetManagementService.getAllCategories();

        // Then
        assertNotNull(result);
        assertTrue(result.contains("customer"));
        assertTrue(result.contains("depot"));
        assertTrue(result.contains("location"));
        assertTrue(result.contains("chargepoint"));
        assertTrue(result.contains("evse"));
        assertTrue(result.contains("connector"));
        assertTrue(result.contains("fleet"));
        assertTrue(result.contains("vehicle"));
        assertTrue(result.contains("rfid"));
    }
}