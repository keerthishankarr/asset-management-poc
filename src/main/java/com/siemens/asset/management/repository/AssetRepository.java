package com.siemens.asset.management.repository;

import com.siemens.asset.management.model.entity.Asset;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.data.mongodb.repository.Query;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

/**
 * Repository interface for Asset operations
 */
@Repository
public interface AssetRepository extends MongoRepository<Asset, String>, AssetRepositoryCustom {

    /**
     * Find asset by asset ID
     */
    Optional<Asset> findByMetadataAssetId(String assetId);

    /**
     * Find all assets by category name
     */
    List<Asset> findByMetadataCategoryNameAndMetadataIsDeletedFalse(String categoryName);

    /**
     * Find all assets by parent asset ID
     */
    List<Asset> findByMetadataParentAssetIdAndMetadataIsDeletedFalse(String parentAssetId);

    /**
     * Find all root assets (customers)
     */
    @Query("{'metadata.parentAssetId': {$in: [null, '']}, 'metadata.isDeleted': false}")
    List<Asset> findRootAssets();

    /**
     * Find assets by name pattern (case-insensitive)
     */
    @Query("{'metadata.name': {$regex: ?0, $options: 'i'}, 'metadata.isDeleted': false}")
    List<Asset> findByNameContainingIgnoreCase(String name);

    /**
     * Find assets by category and parent with pagination
     */
    Page<Asset> findByMetadataCategoryNameAndMetadataParentAssetIdAndMetadataIsDeletedFalse(
            String categoryName, String parentAssetId, Pageable pageable);

    /**
     * Find assets created after a specific date
     */
    List<Asset> findByMetadataCreatedOnAfterAndMetadataIsDeletedFalse(LocalDateTime createdAfter);

    /**
     * Check if asset exists by asset ID
     */
    boolean existsByMetadataAssetId(String assetId);

    /**
     * Count assets by category
     */
    long countByMetadataCategoryNameAndMetadataIsDeletedFalse(String categoryName);

    /**
     * Count assets by parent
     */
    long countByMetadataParentAssetIdAndMetadataIsDeletedFalse(String parentAssetId);

    /**
     * Count all active assets
     */
    long countByMetadataIsDeletedFalse();

    /**
     * Find assets with specific data field value
     */
    @Query("{'data.?0': ?1, 'metadata.isDeleted': false}")
    List<Asset> findByDataField(String fieldName, Object fieldValue);

    /**
     * Find all deleted assets
     */
    List<Asset> findByMetadataIsDeletedTrue();

    /**
     * Find assets by multiple category names
     */
    List<Asset> findByMetadataCategoryNameInAndMetadataIsDeletedFalse(List<String> categoryNames);

    /**
     * Find assets modified after a specific date
     */
    List<Asset> findByMetadataLastModifiedOnAfterAndMetadataIsDeletedFalse(LocalDateTime modifiedAfter);

    /**
     * Find all test assets
     */
    List<Asset> findByMetadataIsTestAssetTrueAndMetadataIsDeletedFalse();

    /**
     * Find assets by operation type
     */
    List<Asset> findByMetadataOperationTypeAndMetadataIsDeletedFalse(String operationType);

    /**
     * Find all non-deleted assets with pagination
     */
    Page<Asset> findByMetadataIsDeletedFalse(Pageable pageable);
}