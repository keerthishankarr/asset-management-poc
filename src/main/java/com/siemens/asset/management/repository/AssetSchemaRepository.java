package com.siemens.asset.management.repository;

import com.siemens.asset.management.model.entity.AssetSchema;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;
import java.util.List;

/**
 * Repository interface for AssetSchema operations
 */
@Repository
public interface AssetSchemaRepository extends MongoRepository<AssetSchema, String> {

    /**
     * Find schema by asset type
     */
    Optional<AssetSchema> findByAssetType(String assetType);

    /**
     * Find schema by asset type and version
     */
    Optional<AssetSchema> findByAssetTypeAndVersion(String assetType, String version);

    /**
     * Find all schemas by version
     */
    List<AssetSchema> findByVersion(String version);

    /**
     * Check if schema exists for asset type
     */
    boolean existsByAssetType(String assetType);

    /**
     * Find latest schemas (can be used with sorting)
     */
    List<AssetSchema> findAllByOrderByUpdatedAtDesc();

    /**
     * Find schemas with specific field name
     */
    List<AssetSchema> findByFieldsNameContaining(String fieldName);

    /**
     * Delete schema by asset type
     */
    void deleteByAssetType(String assetType);
}