package com.siemens.asset.management.service;

import com.siemens.asset.management.exception.HierarchyViolationException;
import com.siemens.asset.management.model.enums.AssetCategory;
import com.siemens.asset.management.repository.AssetRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.HashSet;
import java.util.Set;

/**
 * Service for managing asset hierarchy validation and operations
 */
@Service
public class HierarchyService {

    private static final Logger logger = LoggerFactory.getLogger(HierarchyService.class);

    private final AssetRepository assetRepository;

    @Autowired
    public HierarchyService(AssetRepository assetRepository) {
        this.assetRepository = assetRepository;
    }

    /**
     * Validate parent-child relationship according to asset hierarchy rules
     */
    public void validateParentChild(String parentAssetId, String childCategoryName) {
        logger.debug("Validating parent-child relationship: parent={}, childCategory={}", 
                    parentAssetId, childCategoryName);

        // Root assets (customers) have no parent
        if (parentAssetId == null || parentAssetId.trim().isEmpty()) {
            if (!"customer".equalsIgnoreCase(childCategoryName)) {
                throw new HierarchyViolationException(
                    "Only customer assets can be root assets. Invalid category: " + childCategoryName);
            }
            return;
        }

        // Find parent asset
        var parentAsset = assetRepository.findByMetadataAssetId(parentAssetId);
        if (parentAsset.isEmpty()) {
            throw new HierarchyViolationException("Parent asset not found: " + parentAssetId);
        }

        if (parentAsset.get().getIsDeleted()) {
            throw new HierarchyViolationException("Cannot create child under deleted parent: " + parentAssetId);
        }

        String parentCategoryName = parentAsset.get().getCategoryName();

        // Validate the hierarchy relationship
        if (!AssetCategory.isValidParentChild(parentCategoryName, childCategoryName)) {
            throw new HierarchyViolationException(
                String.format("Invalid parent-child relationship: %s cannot be parent of %s", 
                             parentCategoryName, childCategoryName));
        }

        logger.debug("Parent-child relationship validation successful");
    }

    /**
     * Validate that moving an asset doesn't create circular reference
     */
    public void validateNotCircularReference(String assetId, String newParentAssetId) {
        logger.debug("Validating circular reference: asset={}, newParent={}", assetId, newParentAssetId);

        if (newParentAssetId == null || newParentAssetId.trim().isEmpty()) {
            return; // Moving to root is always safe
        }

        if (assetId.equals(newParentAssetId)) {
            throw new HierarchyViolationException("Asset cannot be its own parent");
        }

        // Check if newParentAssetId is a descendant of assetId
        if (isDescendant(assetId, newParentAssetId)) {
            throw new HierarchyViolationException(
                "Circular reference detected: cannot move asset to its own descendant");
        }

        logger.debug("Circular reference validation successful");
    }

    /**
     * Check if candidateDescendant is a descendant of ancestorAssetId
     */
    private boolean isDescendant(String ancestorAssetId, String candidateDescendantId) {
        Set<String> visited = new HashSet<>();
        return isDescendantRecursive(ancestorAssetId, candidateDescendantId, visited);
    }

    private boolean isDescendantRecursive(String ancestorAssetId, String currentAssetId, Set<String> visited) {
        if (visited.contains(currentAssetId)) {
            return false; // Avoid infinite loops
        }
        visited.add(currentAssetId);

        var currentAsset = assetRepository.findByMetadataAssetId(currentAssetId);
        if (currentAsset.isEmpty()) {
            return false;
        }

        String parentId = currentAsset.get().getParentAssetId();
        if (parentId == null || parentId.trim().isEmpty()) {
            return false; // Reached root
        }

        if (parentId.equals(ancestorAssetId)) {
            return true; // Found the ancestor
        }

        return isDescendantRecursive(ancestorAssetId, parentId, visited);
    }

    /**
     * Get the maximum allowed depth for an asset category
     */
    public int getMaxDepthForCategory(String categoryName) {
        try {
            AssetCategory category = AssetCategory.fromString(categoryName);
            return category.getHierarchyLevel() + 1; // Allow one level deeper for children
        } catch (IllegalArgumentException e) {
            return 10; // Default max depth
        }
    }

    /**
     * Validate hierarchy depth constraints
     */
    public void validateHierarchyDepth(String parentAssetId, String childCategoryName) {
        if (parentAssetId == null || parentAssetId.trim().isEmpty()) {
            return; // Root level is always allowed
        }

        // Calculate current depth
        int currentDepth = calculateAssetDepth(parentAssetId);
        int maxAllowedDepth = getMaxDepthForCategory(childCategoryName);

        if (currentDepth >= maxAllowedDepth) {
            throw new HierarchyViolationException(
                String.format("Maximum hierarchy depth exceeded for category %s. Current depth: %d, Max allowed: %d",
                             childCategoryName, currentDepth + 1, maxAllowedDepth));
        }
    }

    /**
     * Calculate the depth of an asset in the hierarchy
     */
    private int calculateAssetDepth(String assetId) {
        int depth = 0;
        String currentAssetId = assetId;
        Set<String> visited = new HashSet<>();

        while (currentAssetId != null && !currentAssetId.trim().isEmpty()) {
            if (visited.contains(currentAssetId)) {
                // Circular reference detected
                break;
            }
            visited.add(currentAssetId);

            var asset = assetRepository.findByMetadataAssetId(currentAssetId);
            if (asset.isEmpty()) {
                break;
            }

            currentAssetId = asset.get().getParentAssetId();
            depth++;

            if (depth > 20) { // Safety check to prevent infinite loops
                logger.warn("Potential infinite loop detected while calculating depth for asset: {}", assetId);
                break;
            }
        }

        return depth;
    }

    /**
     * Get all allowed child categories for a parent asset
     */
    public java.util.List<String> getAllowedChildCategories(String parentAssetId) {
        if (parentAssetId == null || parentAssetId.trim().isEmpty()) {
            return java.util.List.of("customer"); // Only customers can be root
        }

        var parentAsset = assetRepository.findByMetadataAssetId(parentAssetId);
        if (parentAsset.isEmpty()) {
            return java.util.List.of();
        }

        String parentCategoryName = parentAsset.get().getCategoryName();
        try {
            AssetCategory parentCategory = AssetCategory.fromString(parentCategoryName);
            return parentCategory.getChildCategories() != null ? 
                   parentCategory.getChildCategories() : 
                   java.util.List.of();
        } catch (IllegalArgumentException e) {
            logger.warn("Unknown parent category: {}", parentCategoryName);
            return java.util.List.of();
        }
    }

    /**
     * Check if an asset can have children
     */
    public boolean canHaveChildren(String assetId) {
        var asset = assetRepository.findByMetadataAssetId(assetId);
        if (asset.isEmpty()) {
            return false;
        }

        try {
            AssetCategory category = AssetCategory.fromString(asset.get().getCategoryName());
            return !category.isLeaf();
        } catch (IllegalArgumentException e) {
            return false;
        }
    }

    /**
     * Get the hierarchy path for an asset (from root to asset)
     */
    public java.util.List<String> getHierarchyPath(String assetId) {
        java.util.List<String> path = new java.util.ArrayList<>();
        String currentAssetId = assetId;
        Set<String> visited = new HashSet<>();

        while (currentAssetId != null && !currentAssetId.trim().isEmpty()) {
            if (visited.contains(currentAssetId)) {
                break; // Circular reference
            }
            visited.add(currentAssetId);

            var asset = assetRepository.findByMetadataAssetId(currentAssetId);
            if (asset.isEmpty()) {
                break;
            }

            path.add(0, asset.get().getName()); // Add to beginning for root-to-leaf order
            currentAssetId = asset.get().getParentAssetId();
        }

        return path;
    }
}