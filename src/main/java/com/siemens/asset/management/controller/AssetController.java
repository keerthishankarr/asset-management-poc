package com.siemens.asset.management.controller;

import com.siemens.asset.management.model.dto.*;
import com.siemens.asset.management.model.entity.Asset;
import com.siemens.asset.management.service.AssetManagementService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

/**
 * REST Controller for Asset Management operations
 */
@RestController
@RequestMapping("/api/v1/assets")
@Tag(name = "Asset Management", description = "APIs for managing hierarchical assets")
@CrossOrigin(origins = {"http://localhost:3000", "http://localhost:4200", "http://localhost:9000"})
public class AssetController {

    private static final Logger logger = LoggerFactory.getLogger(AssetController.class);

    private final AssetManagementService assetManagementService;

    @Autowired
    public AssetController(AssetManagementService assetManagementService) {
        this.assetManagementService = assetManagementService;
    }

    /**
     * Get all assets with pagination
     */
    @GetMapping
    @Operation(summary = "Get all assets", description = "Retrieves all assets with pagination")
    @ApiResponses(value = {
        @ApiResponse(responseCode = "200", description = "Assets retrieved successfully")
    })
    public ResponseEntity<Page<AssetResponse>> getAllAssets(
            @PageableDefault(size = 20) Pageable pageable) {
        
        logger.debug("Getting all assets with pagination: {}", pageable);
        
        // Use repository directly to bypass search criteria filtering
        Page<Asset> assets = assetManagementService.getAllAssetsWithoutFilter(pageable);
        Page<AssetResponse> response = assets.map(asset -> assetManagementService.mapToResponse(asset));
        return ResponseEntity.ok(response);
    }

    /**
     * Create a new asset
     */
    @PostMapping
    @Operation(summary = "Create a new asset", description = "Creates a new asset in the hierarchy")
    @ApiResponses(value = {
        @ApiResponse(responseCode = "201", description = "Asset created successfully"),
        @ApiResponse(responseCode = "400", description = "Invalid request data"),
        @ApiResponse(responseCode = "409", description = "Hierarchy violation or validation error")
    })
    public ResponseEntity<AssetResponse> createAsset(
            @Valid @RequestBody CreateAssetRequest request) {
        
        logger.info("Creating new asset: {} of type {}", request.getName(), request.getCategoryName());
        
        AssetResponse response = assetManagementService.createAsset(request);
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    /**
     * Get asset by ID
     */
    @GetMapping("/{assetId}")
    @Operation(summary = "Get asset by ID", description = "Retrieves an asset by its unique identifier")
    @ApiResponses(value = {
        @ApiResponse(responseCode = "200", description = "Asset retrieved successfully"),
        @ApiResponse(responseCode = "404", description = "Asset not found")
    })
    public ResponseEntity<AssetResponse> getAsset(
            @Parameter(description = "Asset ID") @PathVariable String assetId) {
        
        logger.debug("Retrieving asset: {}", assetId);
        
        AssetResponse response = assetManagementService.getAsset(assetId);
        return ResponseEntity.ok(response);
    }

    /**
     * Update an existing asset
     */
    @PutMapping("/{assetId}")
    @Operation(summary = "Update an asset", description = "Updates an existing asset")
    @ApiResponses(value = {
        @ApiResponse(responseCode = "200", description = "Asset updated successfully"),
        @ApiResponse(responseCode = "404", description = "Asset not found"),
        @ApiResponse(responseCode = "400", description = "Invalid request data")
    })
    public ResponseEntity<AssetResponse> updateAsset(
            @Parameter(description = "Asset ID") @PathVariable String assetId,
            @Valid @RequestBody UpdateAssetRequest request) {
        
        logger.info("Updating asset: {}", assetId);
        
        AssetResponse response = assetManagementService.updateAsset(assetId, request);
        return ResponseEntity.ok(response);
    }

    /**
     * Delete an asset (soft delete)
     */
    @DeleteMapping("/{assetId}")
    @Operation(summary = "Delete an asset", description = "Soft deletes an asset")
    @ApiResponses(value = {
        @ApiResponse(responseCode = "204", description = "Asset deleted successfully"),
        @ApiResponse(responseCode = "404", description = "Asset not found"),
        @ApiResponse(responseCode = "409", description = "Cannot delete asset with children")
    })
    public ResponseEntity<Void> deleteAsset(
            @Parameter(description = "Asset ID") @PathVariable String assetId) {
        
        logger.info("Deleting asset: {}", assetId);
        
        assetManagementService.deleteAsset(assetId);
        return ResponseEntity.noContent().build();
    }

    /**
     * Get asset hierarchy
     */
    @GetMapping("/hierarchy")
    @Operation(summary = "Get asset hierarchy", description = "Retrieves hierarchical asset structure")
    @ApiResponses(value = {
        @ApiResponse(responseCode = "200", description = "Hierarchy retrieved successfully")
    })
    public ResponseEntity<List<AssetResponse>> getAssetHierarchy(
            @Parameter(description = "Parent asset ID (null for root assets)") 
            @RequestParam(required = false) String parentAssetId,
            @Parameter(description = "Maximum hierarchy depth")
            @RequestParam(required = false) Integer maxDepth) {
        
        logger.debug("Retrieving asset hierarchy for parent: {} with maxDepth: {}", parentAssetId, maxDepth);
        
        List<AssetResponse> hierarchy = assetManagementService.getAssetHierarchy(parentAssetId, maxDepth);
        return ResponseEntity.ok(hierarchy);
    }

    /**
     * Get direct children of an asset
     */
    @GetMapping("/{assetId}/children")
    @Operation(summary = "Get asset children", description = "Retrieves direct children of an asset")
    @ApiResponses(value = {
        @ApiResponse(responseCode = "200", description = "Children retrieved successfully"),
        @ApiResponse(responseCode = "404", description = "Parent asset not found")
    })
    public ResponseEntity<List<AssetResponse>> getAssetChildren(
            @Parameter(description = "Parent asset ID") @PathVariable String assetId) {
        
        logger.debug("Retrieving children for asset: {}", assetId);
        
        List<AssetResponse> children = assetManagementService.getAssetChildren(assetId);
        return ResponseEntity.ok(children);
    }

    /**
     * Get all descendants of an asset (children, grandchildren, etc.)
     */
    @GetMapping("/{assetId}/descendants")
    @Operation(summary = "Get asset descendants", description = "Retrieves all descendants of an asset (entire hierarchy below)")
    @ApiResponses(value = {
        @ApiResponse(responseCode = "200", description = "Descendants retrieved successfully"),
        @ApiResponse(responseCode = "404", description = "Parent asset not found")
    })
    public ResponseEntity<List<AssetResponse>> getAssetDescendants(
            @Parameter(description = "Parent asset ID") @PathVariable String assetId) {
        
        logger.debug("Retrieving descendants for asset: {}", assetId);
        
        List<AssetResponse> descendants = assetManagementService.getAssetDescendants(assetId);
        return ResponseEntity.ok(descendants);
    }

    /**
     * Get asset path from root
     */
    @GetMapping("/{assetId}/path")
    @Operation(summary = "Get asset path", description = "Retrieves the path from root to asset")
    @ApiResponses(value = {
        @ApiResponse(responseCode = "200", description = "Path retrieved successfully"),
        @ApiResponse(responseCode = "404", description = "Asset not found")
    })
    public ResponseEntity<List<AssetResponse>> getAssetPath(
            @Parameter(description = "Asset ID") @PathVariable String assetId) {
        
        logger.debug("Retrieving path for asset: {}", assetId);
        
        List<AssetResponse> path = assetManagementService.getAssetPath(assetId);
        return ResponseEntity.ok(path);
    }

    /**
     * Search assets with criteria
     */
    @GetMapping("/search")
    @Operation(summary = "Search assets", description = "Search assets with various criteria")
    @ApiResponses(value = {
        @ApiResponse(responseCode = "200", description = "Search completed successfully")
    })
    public ResponseEntity<Page<AssetResponse>> searchAssets(
            @Parameter(description = "Asset name") @RequestParam(required = false) String name,
            @Parameter(description = "Asset category") @RequestParam(required = false) String categoryName,
            @Parameter(description = "Parent asset ID") @RequestParam(required = false) String parentAssetId,
            @Parameter(description = "General search text") @RequestParam(required = false) String searchText,
            @Parameter(description = "Include deleted assets") @RequestParam(defaultValue = "false") Boolean includeDeleted,
            @Parameter(description = "Include test assets") @RequestParam(required = false) Boolean includeTestAssets,
            @PageableDefault(size = 20) Pageable pageable) {
        
        logger.debug("Searching assets with criteria - name: {}, category: {}, parent: {}, searchText: {}", 
                    name, categoryName, parentAssetId, searchText);
        
        AssetSearchCriteria criteria = AssetSearchCriteria.builder()
                .name(name)
                .categoryName(categoryName)
                .parentAssetId(parentAssetId)
                .searchText(searchText)
                .isDeleted(includeDeleted)
                .isTestAsset(includeTestAssets)
                .build();
        
        Page<AssetResponse> results = assetManagementService.searchAssets(criteria, pageable);
        return ResponseEntity.ok(results);
    }

    /**
     * Get all asset categories
     */
    @GetMapping("/categories")
    @Operation(summary = "Get asset categories", description = "Retrieves all available asset categories")
    @ApiResponses(value = {
        @ApiResponse(responseCode = "200", description = "Categories retrieved successfully")
    })
    public ResponseEntity<List<String>> getAllCategories() {
        logger.debug("Retrieving all asset categories");
        
        List<String> categories = assetManagementService.getAllCategories();
        return ResponseEntity.ok(categories);
    }

    /**
     * Get hierarchy statistics
     */
    @GetMapping("/statistics")
    @Operation(summary = "Get hierarchy statistics", description = "Retrieves asset count statistics by category")
    @ApiResponses(value = {
        @ApiResponse(responseCode = "200", description = "Statistics retrieved successfully")
    })
    public ResponseEntity<Map<String, Long>> getHierarchyStatistics(
            @Parameter(description = "Root asset ID (null for global statistics)") 
            @RequestParam(required = false) String rootAssetId) {
        
        logger.debug("Retrieving hierarchy statistics for root: {}", rootAssetId);
        
        Map<String, Long> statistics = assetManagementService.getHierarchyStatistics(rootAssetId);
        return ResponseEntity.ok(statistics);
    }

    /**
     * Move asset to new parent
     */
    @PostMapping("/{assetId}/move")
    @Operation(summary = "Move asset", description = "Moves an asset to a new parent")
    @ApiResponses(value = {
        @ApiResponse(responseCode = "200", description = "Asset moved successfully"),
        @ApiResponse(responseCode = "404", description = "Asset not found"),
        @ApiResponse(responseCode = "400", description = "Invalid move operation")
    })
    public ResponseEntity<AssetResponse> moveAsset(
            @Parameter(description = "Asset ID to move") @PathVariable String assetId,
            @Parameter(description = "New parent asset ID") @RequestParam String newParentAssetId) {
        
        logger.info("Moving asset {} to new parent: {}", assetId, newParentAssetId);
        
        AssetResponse response = assetManagementService.moveAsset(assetId, newParentAssetId);
        return ResponseEntity.ok(response);
    }

    /**
     * Health check endpoint
     */
    @GetMapping("/health")
    @Operation(summary = "Health check", description = "Check if the asset service is healthy")
    public ResponseEntity<Map<String, String>> healthCheck() {
        return ResponseEntity.ok(Map.of(
            "status", "UP",
            "service", "Asset Management Service",
            "timestamp", java.time.Instant.now().toString()
        ));
    }
}