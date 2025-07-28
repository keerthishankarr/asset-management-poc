package com.siemens.asset.management.repository;

import com.siemens.asset.management.model.entity.Asset;
import com.siemens.asset.management.model.dto.AssetSearchCriteria;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

import java.util.List;

/**
 * Custom repository interface for complex Asset queries
 */
public interface AssetRepositoryCustom {

    /**
     * Find asset hierarchy starting from a parent asset ID
     * @param parentAssetId The parent asset ID (null for root assets)
     * @param maxDepth Maximum depth to traverse
     * @return List of assets in hierarchical order
     */
    List<Asset> findHierarchyByParentId(String parentAssetId, Integer maxDepth);

    /**
     * Find asset hierarchy with full descendants
     * @param rootAssetId The root asset ID
     * @param maxDepth Maximum depth to traverse
     * @return List of assets with their complete hierarchy
     */
    List<Asset> findCompleteHierarchy(String rootAssetId, Integer maxDepth);

    /**
     * Search assets based on multiple criteria
     * @param criteria Search criteria
     * @param pageable Pagination information
     * @return Page of matching assets
     */
    Page<Asset> findByCriteria(AssetSearchCriteria criteria, Pageable pageable);

    /**
     * Find asset path from leaf to root
     * @param assetId The asset ID to start from
     * @return List of assets representing the path to root
     */
    List<Asset> findAssetPath(String assetId);

    /**
     * Find all descendants of an asset
     * @param parentAssetId The parent asset ID
     * @param categoryFilter Optional category filter
     * @return List of all descendant assets
     */
    List<Asset> findAllDescendants(String parentAssetId, String categoryFilter);

    /**
     * Count assets by criteria
     * @param criteria Search criteria
     * @return Count of matching assets
     */
    long countByCriteria(AssetSearchCriteria criteria);

    /**
     * Find assets with aggregated statistics
     * @param parentAssetId The parent asset ID
     * @return List of assets with additional statistics
     */
    List<Asset> findAssetsWithStats(String parentAssetId);

    /**
     * Find assets by geographical proximity (if location data exists)
     * @param latitude Latitude
     * @param longitude Longitude
     * @param maxDistance Maximum distance in meters
     * @param categoryNames Optional category filter
     * @return List of nearby assets
     */
    List<Asset> findNearbyAssets(double latitude, double longitude, double maxDistance, List<String> categoryNames);

    /**
     * Find duplicate assets based on specific fields
     * @param categoryName Asset category
     * @param fieldNames Fields to check for duplicates
     * @return List of potential duplicate assets
     */
    List<Asset> findDuplicateAssets(String categoryName, List<String> fieldNames);

    /**
     * Bulk update operation type for multiple assets
     * @param assetIds List of asset IDs to update
     * @param operationType New operation type
     * @return Number of updated assets
     */
    long bulkUpdateOperationType(List<String> assetIds, String operationType);

    /**
     * Find orphaned assets (assets whose parent doesn't exist)
     * @return List of orphaned assets
     */
    List<Asset> findOrphanedAssets();

    /**
     * Get hierarchy statistics
     * @param rootAssetId Root asset ID (null for all)
     * @return Map of category to count
     */
    java.util.Map<String, Long> getHierarchyStatistics(String rootAssetId);
}