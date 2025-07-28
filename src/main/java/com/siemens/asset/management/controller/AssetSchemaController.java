package com.siemens.asset.management.controller;

import com.siemens.asset.management.model.dto.AssetSchemaResponse;
import com.siemens.asset.management.service.AssetSchemaService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/**
 * REST Controller for Asset Schema operations
 */
@RestController
@RequestMapping("/api/v1/schemas")
@Tag(name = "Asset Schemas", description = "APIs for managing asset type schemas")
@CrossOrigin(origins = {"http://localhost:3000", "http://localhost:4200", "http://localhost:9000"})
public class AssetSchemaController {

    private static final Logger logger = LoggerFactory.getLogger(AssetSchemaController.class);

    private final AssetSchemaService assetSchemaService;

    @Autowired
    public AssetSchemaController(AssetSchemaService assetSchemaService) {
        this.assetSchemaService = assetSchemaService;
    }

    /**
     * Get schema by asset type
     */
    @GetMapping("/{assetType}")
    @Operation(summary = "Get schema by asset type", description = "Retrieves the schema definition for a specific asset type")
    @ApiResponses(value = {
        @ApiResponse(responseCode = "200", description = "Schema retrieved successfully"),
        @ApiResponse(responseCode = "404", description = "Schema not found for asset type")
    })
    public ResponseEntity<AssetSchemaResponse> getSchemaByType(
            @Parameter(description = "Asset type") @PathVariable String assetType) {
        
        logger.debug("Retrieving schema for asset type: {}", assetType);
        
        AssetSchemaResponse schema = assetSchemaService.getSchemaByType(assetType);
        if (schema != null) {
            return ResponseEntity.ok(schema);
        } else {
            return ResponseEntity.notFound().build();
        }
    }

    /**
     * Get all schemas
     */
    @GetMapping
    @Operation(summary = "Get all schemas", description = "Retrieves all available asset type schemas")
    @ApiResponses(value = {
        @ApiResponse(responseCode = "200", description = "Schemas retrieved successfully")
    })
    public ResponseEntity<List<AssetSchemaResponse>> getAllSchemas() {
        logger.debug("Retrieving all asset schemas");
        
        List<AssetSchemaResponse> schemas = assetSchemaService.getAllSchemas();
        return ResponseEntity.ok(schemas);
    }

    /**
     * Check if schema exists
     */
    @GetMapping("/{assetType}/exists")
    @Operation(summary = "Check schema existence", description = "Checks if a schema exists for the given asset type")
    @ApiResponses(value = {
        @ApiResponse(responseCode = "200", description = "Check completed successfully")
    })
    public ResponseEntity<Boolean> schemaExists(
            @Parameter(description = "Asset type") @PathVariable String assetType) {
        
        logger.debug("Checking if schema exists for asset type: {}", assetType);
        
        boolean exists = assetSchemaService.schemaExists(assetType);
        return ResponseEntity.ok(exists);
    }
}