package com.siemens.asset.management.service;

import com.siemens.asset.management.model.dto.AssetSchemaResponse;
import com.siemens.asset.management.model.entity.AssetSchema;
import com.siemens.asset.management.repository.AssetSchemaRepository;
import com.siemens.asset.management.service.mapper.AssetMapper;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

/**
 * Service for managing asset schemas
 */
@Service
public class AssetSchemaService {

    private static final Logger logger = LoggerFactory.getLogger(AssetSchemaService.class);

    private final AssetSchemaRepository schemaRepository;
    private final AssetMapper assetMapper;

    @Autowired
    public AssetSchemaService(AssetSchemaRepository schemaRepository, AssetMapper assetMapper) {
        this.schemaRepository = schemaRepository;
        this.assetMapper = assetMapper;
    }

    /**
     * Get schema by asset type
     */
    @Cacheable(value = "schemas", key = "#assetType")
    public AssetSchemaResponse getSchemaByType(String assetType) {
        logger.debug("Retrieving schema for asset type: {}", assetType);
        
        Optional<AssetSchema> schema = schemaRepository.findByAssetType(assetType.toLowerCase());
        return schema.map(assetMapper::toSchemaResponse).orElse(null);
    }

    /**
     * Get all schemas
     */
    public List<AssetSchemaResponse> getAllSchemas() {
        logger.debug("Retrieving all schemas");
        
        List<AssetSchema> schemas = schemaRepository.findAll();
        return assetMapper.toSchemaResponseList(schemas);
    }

    /**
     * Check if schema exists for asset type
     */
    public boolean schemaExists(String assetType) {
        return schemaRepository.existsByAssetType(assetType.toLowerCase());
    }
}