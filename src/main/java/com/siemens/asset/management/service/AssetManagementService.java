package com.siemens.asset.management.service;

import com.siemens.asset.management.model.dto.*;
import com.siemens.asset.management.model.entity.Asset;
import com.siemens.asset.management.model.enums.AssetCategory;
import com.siemens.asset.management.repository.AssetRepository;
import com.siemens.asset.management.service.mapper.AssetMapper;
import com.siemens.asset.management.exception.*;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.cache.annotation.CacheEvict;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

/**
 * Service class for Asset Management operations
 */
@Service
@Transactional
public class AssetManagementService {

    private static final Logger logger = LoggerFactory.getLogger(AssetManagementService.class);

    private final AssetRepository assetRepository;
    private final SchemaValidationService schemaValidationService;
    private final HierarchyService hierarchyService;
    private final ApplicationEventPublisher eventPublisher;
    private final AssetMapper assetMapper;

    @Autowired
    public AssetManagementService(AssetRepository assetRepository,
                                SchemaValidationService schemaValidationService,
                                HierarchyService hierarchyService,
                                ApplicationEventPublisher eventPublisher,
                                AssetMapper assetMapper) {
        this.assetRepository = assetRepository;
        this.schemaValidationService = schemaValidationService;
        this.hierarchyService = hierarchyService;
        this.eventPublisher = eventPublisher;
        this.assetMapper = assetMapper;
    }

    /**
     * Create a new asset
     */
    public AssetResponse createAsset(CreateAssetRequest request) {
        logger.debug("Creating asset with name: {} and category: {}", request.getName(), request.getCategoryName());

        try {
            // Validate asset category
            if (!AssetCategory.isValidCategory(request.getCategoryName())) {
                throw new InvalidAssetCategoryException("Invalid asset category: " + request.getCategoryName());
            }

            // Validate hierarchy constraints
            hierarchyService.validateParentChild(request.getParentAssetId(), request.getCategoryName());

            // Validate asset data against schema
            schemaValidationService.validateAssetData(request.getCategoryName(), request.getData());

            // Generate unique asset ID
            String assetId = generateAssetId();

            // Check for duplicate asset ID (extremely rare but possible)
            while (assetRepository.existsByMetadataAssetId(assetId)) {
                assetId = generateAssetId();
            }

            // Build asset entity
            Asset asset = buildAssetFromRequest(request, assetId);

            // Save asset
            Asset savedAsset = assetRepository.save(asset);

            // Publish event for real-time updates
            // eventPublisher.publishEvent(new AssetCreatedEvent(this, savedAsset));

            logger.info("Successfully created asset with ID: {}", savedAsset.getAssetId());
            return assetMapper.toResponse(savedAsset);

        } catch (ValidationException | HierarchyViolationException | InvalidAssetCategoryException e) {
            logger.warn("Validation failed for asset creation: {}", e.getMessage());
            throw e;
        } catch (Exception e) {
            logger.error("Unexpected error during asset creation", e);
            throw new AssetCreationException("Failed to create asset: " + e.getMessage(), e);
        }
    }

    /**
     * Get asset by ID
     */
    @Cacheable(value = "assets", key = "#assetId")
    public AssetResponse getAsset(String assetId) {
        logger.debug("Retrieving asset with ID: {}", assetId);

        Asset asset = assetRepository.findByMetadataAssetId(assetId)
                .orElseThrow(() -> new AssetNotFoundException("Asset not found with ID: " + assetId));

        if (asset.getIsDeleted()) {
            throw new AssetNotFoundException("Asset has been deleted: " + assetId);
        }

        return assetMapper.toResponse(asset);
    }

    /**
     * Update an existing asset
     */
    @CacheEvict(value = {"assets", "asset-hierarchy"}, key = "#assetId")
    public AssetResponse updateAsset(String assetId, UpdateAssetRequest request) {
        logger.debug("Updating asset with ID: {}", assetId);

        try {
            Asset existingAsset = assetRepository.findByMetadataAssetId(assetId)
                    .orElseThrow(() -> new AssetNotFoundException("Asset not found with ID: " + assetId));

            if (existingAsset.getIsDeleted()) {
                throw new AssetNotFoundException("Cannot update deleted asset: " + assetId);
            }

            // Validate hierarchy if parent is being changed
            if (request.hasParentUpdate()) {
                hierarchyService.validateParentChild(request.getParentAssetId(), existingAsset.getCategoryName());
                hierarchyService.validateNotCircularReference(assetId, request.getParentAssetId());
            }

            // Validate data updates against schema
            if (request.hasDataUpdates()) {
                schemaValidationService.validateAssetData(existingAsset.getCategoryName(), request.getData());
            }

            // Apply updates
            Asset updatedAsset = applyUpdates(existingAsset, request);

            // Save updated asset
            Asset savedAsset = assetRepository.save(updatedAsset);

            // Publish event
            // eventPublisher.publishEvent(new AssetUpdatedEvent(this, savedAsset));

            logger.info("Successfully updated asset with ID: {}", assetId);
            return assetMapper.toResponse(savedAsset);

        } catch (ValidationException | HierarchyViolationException | AssetNotFoundException e) {
            logger.warn("Validation failed for asset update: {}", e.getMessage());
            throw e;
        } catch (Exception e) {
            logger.error("Unexpected error during asset update", e);
            throw new AssetUpdateException("Failed to update asset: " + e.getMessage(), e);
        }
    }

    /**
     * Soft delete an asset
     */
    @CacheEvict(value = {"assets", "asset-hierarchy"}, key = "#assetId")
    public void deleteAsset(String assetId) {
        logger.debug("Deleting asset with ID: {}", assetId);

        Asset asset = assetRepository.findByMetadataAssetId(assetId)
                .orElseThrow(() -> new AssetNotFoundException("Asset not found with ID: " + assetId));

        if (asset.getIsDeleted()) {
            logger.warn("Asset already deleted: {}", assetId);
            return;
        }

        // Check if asset has children
        long childCount = assetRepository.countByMetadataParentAssetIdAndMetadataIsDeletedFalse(assetId);
        if (childCount > 0) {
            throw new AssetDeletionException("Cannot delete asset with children. Asset ID: " + assetId);
        }

        // Perform soft delete
        asset.getMetadata().setIsDeleted(true);
        asset.getMetadata().setLastModifiedOn(LocalDateTime.now());
        asset.getMetadata().setOperationType("AssetDelete");

        assetRepository.save(asset);

        // Publish event
        // eventPublisher.publishEvent(new AssetDeletedEvent(this, asset));

        logger.info("Successfully deleted asset with ID: {}", assetId);
    }

    /**
     * Get asset hierarchy
     */
    @Cacheable(value = "asset-hierarchy", key = "#parentAssetId + '-' + #maxDepth")
    public List<AssetResponse> getAssetHierarchy(String parentAssetId, Integer maxDepth) {
        logger.debug("Retrieving asset hierarchy for parent: {} with maxDepth: {}", parentAssetId, maxDepth);

        List<Asset> assets = assetRepository.findHierarchyByParentId(parentAssetId, maxDepth);
        return assets.stream()
                .map(assetMapper::toResponse)
                .collect(Collectors.toList());
    }

    /**
     * Get direct children of an asset
     */
    @Cacheable(value = "asset-children", key = "#parentAssetId")
    public List<AssetResponse> getAssetChildren(String parentAssetId) {
        logger.debug("Retrieving direct children for asset: {}", parentAssetId);

        List<Asset> children = assetRepository.findByMetadataParentAssetIdAndMetadataIsDeletedFalse(parentAssetId);
        return children.stream()
                .map(assetMapper::toResponse)
                .collect(Collectors.toList());
    }

    /**
     * Get all descendants of an asset (children, grandchildren, etc.)
     */
    @Cacheable(value = "asset-descendants", key = "#parentAssetId")
    public List<AssetResponse> getAssetDescendants(String parentAssetId) {
        logger.debug("Retrieving all descendants for asset: {}", parentAssetId);

        List<Asset> descendants = assetRepository.findAllDescendants(parentAssetId, null);
        return descendants.stream()
                .map(assetMapper::toResponse)
                .collect(Collectors.toList());
    }

    /**
     * Get all assets without any filtering (for development)
     */
    public Page<Asset> getAllAssetsWithoutFilter(Pageable pageable) {
        logger.debug("Getting all assets without filter: {}", pageable);
        // Filter out deleted assets by default
        return assetRepository.findByMetadataIsDeletedFalse(pageable);
    }

    /**
     * Map asset to response
     */
    public AssetResponse mapToResponse(Asset asset) {
        return assetMapper.toResponse(asset);
    }

    /**
     * Search assets with criteria
     */
    public Page<AssetResponse> searchAssets(AssetSearchCriteria criteria, Pageable pageable) {
        logger.debug("Searching assets with criteria: {}", criteria);

        Page<Asset> assets = assetRepository.findByCriteria(criteria, pageable);
        return assets.map(assetMapper::toResponse);
    }

    /**
     * Get asset path from root
     */
    public List<AssetResponse> getAssetPath(String assetId) {
        logger.debug("Retrieving asset path for: {}", assetId);

        List<Asset> path = assetRepository.findAssetPath(assetId);
        return path.stream()
                .map(assetMapper::toResponse)
                .collect(Collectors.toList());
    }

    /**
     * Get all asset categories
     */
    public List<String> getAllCategories() {
        return AssetCategory.getAllCategories();
    }

    /**
     * Get hierarchy statistics
     */
    @Cacheable(value = "hierarchy-stats", key = "#rootAssetId")
    public java.util.Map<String, Long> getHierarchyStatistics(String rootAssetId) {
        logger.debug("Retrieving hierarchy statistics for root: {}", rootAssetId);
        return assetRepository.getHierarchyStatistics(rootAssetId);
    }

    /**
     * Move asset to a new parent
     */
    @CacheEvict(value = {"assets", "asset-hierarchy"}, allEntries = true)
    public AssetResponse moveAsset(String assetId, String newParentAssetId) {
        logger.debug("Moving asset {} to new parent: {}", assetId, newParentAssetId);

        Asset asset = assetRepository.findByMetadataAssetId(assetId)
                .orElseThrow(() -> new AssetNotFoundException("Asset not found with ID: " + assetId));

        // Validate new hierarchy
        hierarchyService.validateParentChild(newParentAssetId, asset.getCategoryName());
        hierarchyService.validateNotCircularReference(assetId, newParentAssetId);

        // Update parent
        asset.getMetadata().setParentAssetId(newParentAssetId);
        asset.getMetadata().setLastModifiedOn(LocalDateTime.now());
        asset.getMetadata().setOperationType("AssetMove");

        // Resolve parent name if needed
        if (newParentAssetId != null && !newParentAssetId.isEmpty()) {
            assetRepository.findByMetadataAssetId(newParentAssetId)
                    .ifPresent(parent -> asset.getMetadata().setParentAssetName(parent.getName()));
        } else {
            asset.getMetadata().setParentAssetName(null);
        }

        Asset savedAsset = assetRepository.save(asset);

        // Publish event
        // eventPublisher.publishEvent(new AssetMovedEvent(this, savedAsset, newParentAssetId));

        logger.info("Successfully moved asset {} to parent: {}", assetId, newParentAssetId);
        return assetMapper.toResponse(savedAsset);
    }

    // Private helper methods

    private String generateAssetId() {
        return UUID.randomUUID().toString().replace("-", "").substring(0, 8);
    }

    private Asset buildAssetFromRequest(CreateAssetRequest request, String assetId) {
        Asset asset = new Asset();
        
        // Set metadata
        Asset.AssetMetadata metadata = new Asset.AssetMetadata();
        metadata.setAssetId(assetId);
        metadata.setCategoryName(request.getCategoryName());
        metadata.setName(request.getName());
        metadata.setParentAssetId(request.getParentAssetId());
        metadata.setCreatedOn(LocalDateTime.now());
        metadata.setLastModifiedOn(LocalDateTime.now());
        metadata.setOperationType("AssetInsert");
        metadata.setIsTestAsset(request.getIsTestAsset() != null ? request.getIsTestAsset() : false);
        metadata.setIsDeleted(false);
        metadata.setEtag(UUID.randomUUID().toString());

        // Resolve parent name if applicable
        if (request.getParentAssetId() != null && !request.getParentAssetId().isEmpty()) {
            assetRepository.findByMetadataAssetId(request.getParentAssetId())
                    .ifPresent(parent -> metadata.setParentAssetName(parent.getName()));
        }

        asset.setMetadata(metadata);
        asset.setData(request.getData());
        asset.setAssetLinks(request.getAssetLinks());

        return asset;
    }

    private Asset applyUpdates(Asset existingAsset, UpdateAssetRequest request) {
        Asset.AssetMetadata metadata = existingAsset.getMetadata();

        if (request.hasNameUpdate()) {
            metadata.setName(request.getName());
        }

        if (request.hasParentUpdate()) {
            metadata.setParentAssetId(request.getParentAssetId());
            
            // Resolve new parent name
            if (request.getParentAssetId() != null && !request.getParentAssetId().isEmpty()) {
                assetRepository.findByMetadataAssetId(request.getParentAssetId())
                        .ifPresent(parent -> metadata.setParentAssetName(parent.getName()));
            } else {
                metadata.setParentAssetName(null);
            }
        }

        if (request.hasDataUpdates()) {
            // Merge data updates
            if (existingAsset.getData() != null) {
                existingAsset.getData().putAll(request.getData());
            } else {
                existingAsset.setData(request.getData());
            }
        }

        if (request.hasAssetLinksUpdates()) {
            if (existingAsset.getAssetLinks() != null) {
                existingAsset.getAssetLinks().putAll(request.getAssetLinks());
            } else {
                existingAsset.setAssetLinks(request.getAssetLinks());
            }
        }

        if (request.hasTestAssetUpdate()) {
            metadata.setIsTestAsset(request.getIsTestAsset());
        }

        metadata.setLastModifiedOn(LocalDateTime.now());
        metadata.setOperationType("AssetUpdate");

        return existingAsset;
    }
}