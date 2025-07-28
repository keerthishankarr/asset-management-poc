package com.siemens.asset.management.repository;

import com.siemens.asset.management.model.entity.Asset;
import com.siemens.asset.management.model.dto.AssetSearchCriteria;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.mongodb.core.MongoTemplate;
import org.springframework.data.domain.Sort;
import org.springframework.data.mongodb.core.aggregation.*;
import org.springframework.data.mongodb.core.query.Criteria;
import org.springframework.data.mongodb.core.query.Query;
import org.springframework.data.mongodb.core.query.Update;
import org.springframework.data.support.PageableExecutionUtils;
import org.springframework.stereotype.Repository;

import java.util.*;
import java.util.stream.Collectors;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

/**
 * Custom implementation of AssetRepositoryCustom with MongoDB aggregation queries
 */
@Repository
public class AssetRepositoryCustomImpl implements AssetRepositoryCustom {

    private static final Logger logger = LoggerFactory.getLogger(AssetRepositoryCustomImpl.class);
    
    @Autowired
    private MongoTemplate mongoTemplate;

    @Override
    public List<Asset> findHierarchyByParentId(String parentAssetId, Integer maxDepth) {
        // Handle root assets (customers)
        MatchOperation matchStage;
        if (parentAssetId == null || parentAssetId.isEmpty()) {
            matchStage = Aggregation.match(
                Criteria.where("metadata.parentAssetId").in(null, "")
                        .and("metadata.isDeleted").is(false)
            );
        } else {
            matchStage = Aggregation.match(
                Criteria.where("metadata.parentAssetId").is(parentAssetId)
                        .and("metadata.isDeleted").is(false)
            );
        }

        // Build aggregation pipeline
        List<AggregationOperation> operations = new ArrayList<>();
        operations.add(matchStage);

        // Add GraphLookup for hierarchy traversal if maxDepth > 1
        if (maxDepth == null || maxDepth > 1) {
            GraphLookupOperation.GraphLookupOperationBuilder graphLookupBuilder = Aggregation.graphLookup("AdpAssets")
                    .startWith("metadata.assetId")
                    .connectFrom("metadata.assetId")
                    .connectTo("metadata.parentAssetId")
                    .depthField("level");

            GraphLookupOperation graphLookup = graphLookupBuilder.as("children");
            operations.add(graphLookup);

            // Unwind and filter children
            operations.add(Aggregation.unwind("children", true));
            operations.add(Aggregation.match(
                Criteria.where("children.metadata.isDeleted").ne(true)
            ));

            // Sort by level and creation date
            operations.add(Aggregation.sort(
                Sort.by("level").ascending()
                    .and(Sort.by("children.metadata.createdOn").ascending())
            ));

            // Group back to get structured hierarchy
            operations.add(Aggregation.group("_id")
                    .first("$$ROOT").as("root")
                    .push("children").as("allChildren")
            );
        } else {
            // Just sort if no hierarchy needed
            operations.add(Aggregation.sort(
                Sort.by("metadata.createdOn").ascending()
            ));
        }

        Aggregation aggregation = Aggregation.newAggregation(operations);
        return mongoTemplate.aggregate(aggregation, "AdpAssets", Asset.class).getMappedResults();
    }

    @Override
    public List<Asset> findCompleteHierarchy(String rootAssetId, Integer maxDepth) {
        Aggregation aggregation = Aggregation.newAggregation(
            // Start with the root asset
            Aggregation.match(Criteria.where("metadata.assetId").is(rootAssetId)
                    .and("metadata.isDeleted").is(false)),

            // Use GraphLookup to get complete hierarchy
            Aggregation.graphLookup("AdpAssets")
                    .startWith("metadata.assetId")
                    .connectFrom("metadata.assetId")
                    .connectTo("metadata.parentAssetId")
                    .depthField("level")
                    .as("descendants"),

            // Unwind descendants
            Aggregation.unwind("descendants", true),

            // Replace root with descendants
            Aggregation.replaceRoot("descendants"),

            // Sort by hierarchy level and creation date
            Aggregation.sort(Sort.by("level").ascending()
                    .and(Sort.by("metadata.createdOn").ascending()))
        );

        return mongoTemplate.aggregate(aggregation, "AdpAssets", Asset.class).getMappedResults();
    }

    @Override
    public Page<Asset> findByCriteria(AssetSearchCriteria criteria, Pageable pageable) {
        Query query = buildSearchQuery(criteria);
        query.with(pageable);

        List<Asset> assets = mongoTemplate.find(query, Asset.class);
        long total = mongoTemplate.count(Query.of(query).limit(-1).skip(-1), Asset.class);

        return PageableExecutionUtils.getPage(assets, pageable, () -> total);
    }

    @Override
    public List<Asset> findAssetPath(String assetId) {
        Aggregation aggregation = Aggregation.newAggregation(
            // Start with the given asset
            Aggregation.match(Criteria.where("metadata.assetId").is(assetId)
                    .and("metadata.isDeleted").is(false)),

            // Use GraphLookup to traverse up to root
            Aggregation.graphLookup("AdpAssets")
                    .startWith("metadata.parentAssetId")
                    .connectFrom("metadata.parentAssetId")
                    .connectTo("metadata.assetId")
                    .depthField("level")
                    .as("ancestors"),

            // Include the starting asset and ancestors
            Aggregation.project()
                    .and("$$ROOT").as("current")
                    .and("ancestors").as("ancestors"),

            // Unwind to get individual assets
            Aggregation.unwind("ancestors", true),

            // Replace root with ancestors
            Aggregation.replaceRoot("$ifNull: ['$ancestors', '$current']"),

            // Sort by level (root first)
            Aggregation.sort(Sort.by("level").descending())
        );

        return mongoTemplate.aggregate(aggregation, "AdpAssets", Asset.class).getMappedResults();
    }

    @Override
    public List<Asset> findAllDescendants(String parentAssetId, String categoryFilter) {
        // Use a hybrid approach: get all non-deleted assets and filter client-side
        // This is similar to how the main API works and avoids MongoDB template issues
        Query query = Query.query(Criteria.where("metadata.isDeleted").is(false));
        List<Asset> allAssets = mongoTemplate.find(query, Asset.class, "AdpAssets");
        List<Asset> descendants = new ArrayList<>();
        Set<String> visited = new HashSet<>();
        
        logger.debug("Loaded {} total non-deleted assets for descendant filtering", allAssets.size());
        
        // Find all descendants recursively using client-side filtering
        findDescendantsFromAllAssets(parentAssetId, allAssets, descendants, visited, categoryFilter);
        
        // Sort results  
        descendants.sort((a, b) -> {
            int categoryCompare = a.getCategoryName().compareTo(b.getCategoryName());
            if (categoryCompare != 0) {
                return categoryCompare;
            }
            return a.getName().compareTo(b.getName());
        });
        
        logger.debug("Found {} total descendants for parent {}", descendants.size(), parentAssetId);
        return descendants;
    }
    
    private void findDescendantsFromAllAssets(String parentId, List<Asset> allAssets, List<Asset> descendants, Set<String> visited, String categoryFilter) {
        // Filter all assets to find children of this parent
        List<Asset> children = allAssets.stream()
            .filter(asset -> parentId.equals(asset.getMetadata().getParentAssetId()))
            .filter(asset -> !asset.getMetadata().getIsDeleted())
            .filter(asset -> categoryFilter == null || categoryFilter.trim().isEmpty() || 
                    (asset.getCategoryName() != null && asset.getCategoryName().toLowerCase().matches(categoryFilter.toLowerCase())))
            .collect(java.util.stream.Collectors.toList());
        
        logger.debug("Found {} children for parent {}", children.size(), parentId);
        
        for (Asset child : children) {
            String childId = child.getAssetId();
            logger.debug("Processing child: {} ({})", child.getName(), childId);
            
            if (!visited.contains(childId)) {
                visited.add(childId);
                descendants.add(child);
                
                // Recursively find grandchildren
                findDescendantsFromAllAssets(childId, allAssets, descendants, visited, categoryFilter);
            } else {
                logger.debug("Child {} already visited, skipping", childId);
            }
        }
    }

    @Override
    public long countByCriteria(AssetSearchCriteria criteria) {
        Query query = buildSearchQuery(criteria);
        return mongoTemplate.count(query, Asset.class);
    }

    @Override
    public List<Asset> findAssetsWithStats(String parentAssetId) {
        Aggregation aggregation = Aggregation.newAggregation(
            // Match assets by parent
            Aggregation.match(Criteria.where("metadata.parentAssetId").is(parentAssetId)
                    .and("metadata.isDeleted").is(false)),

            // Lookup child count
            Aggregation.lookup("AdpAssets", "metadata.assetId", "metadata.parentAssetId", "children"),

            // Add statistics using projection
            Aggregation.project()
                    .andInclude("metadata", "data", "assetLinks", "messageDigest", "docCreatedDate", "docUpdatedDate")
                    .and(ArrayOperators.arrayOf("children").length()).as("childCount"),

            // Sort by name
            Aggregation.sort(Sort.by("metadata.name"))
        );

        return mongoTemplate.aggregate(aggregation, "AdpAssets", Asset.class).getMappedResults();
    }

    @Override
    public List<Asset> findNearbyAssets(double latitude, double longitude, double maxDistance, List<String> categoryNames) {
        // Simplified implementation using basic query
        // For production, consider implementing 2dsphere index and $geoNear aggregation
        
        Criteria criteria = Criteria.where("metadata.isDeleted").is(false)
                .and("data.latitude").exists(true)
                .and("data.longitude").exists(true);
        
        if (categoryNames != null && !categoryNames.isEmpty()) {
            criteria.and("metadata.categoryName").in(categoryNames);
        }
        
        // Basic bounding box filter (simplified geographical search)
        double latDelta = maxDistance / 111000.0; // Rough conversion: 1 degree ~ 111km
        double lonDelta = maxDistance / (111000.0 * Math.cos(Math.toRadians(latitude)));
        
        criteria.and("data.latitude").gte(latitude - latDelta).lte(latitude + latDelta)
                .and("data.longitude").gte(longitude - lonDelta).lte(longitude + lonDelta);
        
        Query query = Query.query(criteria);
        return mongoTemplate.find(query, Asset.class);
    }

    @Override
    public List<Asset> findDuplicateAssets(String categoryName, List<String> fieldNames) {
        List<AggregationOperation> operations = new ArrayList<>();

        // Match assets by category
        operations.add(Aggregation.match(
            Criteria.where("metadata.categoryName").is(categoryName)
                    .and("metadata.isDeleted").is(false)
        ));

        // Build group fields based on fieldNames
        GroupOperation groupOp = Aggregation.group(fieldNames.toArray(new String[0]))
                .addToSet("metadata.assetId").as("assetIds")
                .count().as("count");

        operations.add(groupOp);

        // Filter groups with more than one asset (duplicates)
        operations.add(Aggregation.match(Criteria.where("count").gt(1)));

        Aggregation aggregation = Aggregation.newAggregation(operations);
        
        // Get the duplicate groups and then fetch the actual assets
        List<Map> duplicateGroups = mongoTemplate.aggregate(aggregation, "AdpAssets", Map.class).getMappedResults();
        
        List<String> duplicateAssetIds = duplicateGroups.stream()
                .flatMap(group -> ((List<String>) group.get("assetIds")).stream())
                .collect(Collectors.toList());

        if (duplicateAssetIds.isEmpty()) {
            return new ArrayList<>();
        }

        return mongoTemplate.find(
            Query.query(Criteria.where("metadata.assetId").in(duplicateAssetIds)),
            Asset.class
        );
    }

    @Override
    public long bulkUpdateOperationType(List<String> assetIds, String operationType) {
        Query query = Query.query(Criteria.where("metadata.assetId").in(assetIds));
        Update update = Update.update("metadata.operationType", operationType)
                .set("metadata.lastModifiedOn", new Date());

        return mongoTemplate.updateMulti(query, update, Asset.class).getModifiedCount();
    }

    @Override
    public List<Asset> findOrphanedAssets() {
        Aggregation aggregation = Aggregation.newAggregation(
            // Match non-root assets
            Aggregation.match(
                Criteria.where("metadata.parentAssetId").ne(null).ne("")
                        .and("metadata.isDeleted").is(false)
            ),

            // Lookup parent
            Aggregation.lookup("AdpAssets", "metadata.parentAssetId", "metadata.assetId", "parent"),

            // Filter where parent doesn't exist or is deleted
            Aggregation.match(
                Criteria.where("parent").size(0)
                        .orOperator(Criteria.where("parent.metadata.isDeleted").is(true))
            )
        );

        return mongoTemplate.aggregate(aggregation, "AdpAssets", Asset.class).getMappedResults();
    }

    @Override
    public Map<String, Long> getHierarchyStatistics(String rootAssetId) {
        List<AggregationOperation> operations = new ArrayList<>();

        if (rootAssetId != null) {
            // Get hierarchy starting from root
            operations.add(Aggregation.match(
                Criteria.where("metadata.assetId").is(rootAssetId)
                        .and("metadata.isDeleted").is(false)
            ));

            operations.add(Aggregation.graphLookup("AdpAssets")
                    .startWith("metadata.assetId")
                    .connectFrom("metadata.assetId")
                    .connectTo("metadata.parentAssetId")
                    .as("descendants"));

            operations.add(Aggregation.unwind("descendants", true));
            operations.add(Aggregation.replaceRoot("$ifNull: ['$descendants', '$$ROOT']"));
        } else {
            // All assets
            operations.add(Aggregation.match(Criteria.where("metadata.isDeleted").is(false)));
        }

        // Group by category and count
        operations.add(Aggregation.group("metadata.categoryName").count().as("count"));

        Aggregation aggregation = Aggregation.newAggregation(operations);
        @SuppressWarnings("unchecked")
        List<Map<String, Object>> results = (List<Map<String, Object>>) (List<?>) mongoTemplate.aggregate(aggregation, "AdpAssets", Map.class).getMappedResults();

        return results.stream()
                .collect(Collectors.toMap(
                    result -> (String) result.get("_id"),
                    result -> ((Number) result.get("count")).longValue()
                ));
    }

    private Query buildSearchQuery(AssetSearchCriteria criteria) {
        Criteria mongoCriteria = new Criteria();
        List<Criteria> andCriteria = new ArrayList<>();

        // Always filter out deleted assets by default unless explicitly searching for deleted assets
        if (criteria.getIsDeleted() != null && criteria.getIsDeleted()) {
            // Only include deleted assets if explicitly looking for them
            andCriteria.add(Criteria.where("metadata.isDeleted").is(true));
        } else {
            // Default: exclude deleted assets from all searches
            andCriteria.add(Criteria.where("metadata.isDeleted").is(false));
        }

        // Name search
        if (criteria.getName() != null && !criteria.getName().trim().isEmpty()) {
            andCriteria.add(Criteria.where("metadata.name").regex(criteria.getName(), "i"));
        }

        // Category filter
        if (criteria.getCategoryName() != null && !criteria.getCategoryName().trim().isEmpty()) {
            andCriteria.add(Criteria.where("metadata.categoryName").is(criteria.getCategoryName()));
        }

        // Multiple categories
        if (criteria.getCategoryNames() != null && !criteria.getCategoryNames().isEmpty()) {
            andCriteria.add(Criteria.where("metadata.categoryName").in(criteria.getCategoryNames()));
        }

        // Parent asset filter
        if (criteria.getParentAssetId() != null) {
            if (criteria.getParentAssetId().isEmpty()) {
                // Root assets
                andCriteria.add(Criteria.where("metadata.parentAssetId").in(null, ""));
            } else {
                andCriteria.add(Criteria.where("metadata.parentAssetId").is(criteria.getParentAssetId()));
            }
        }

        // Test asset filter
        if (criteria.getIsTestAsset() != null) {
            andCriteria.add(Criteria.where("metadata.isTestAsset").is(criteria.getIsTestAsset()));
        }

        // Date range filters
        if (criteria.getCreatedAfter() != null) {
            andCriteria.add(Criteria.where("metadata.createdOn").gte(criteria.getCreatedAfter()));
        }
        if (criteria.getCreatedBefore() != null) {
            andCriteria.add(Criteria.where("metadata.createdOn").lte(criteria.getCreatedBefore()));
        }
        if (criteria.getModifiedAfter() != null) {
            andCriteria.add(Criteria.where("metadata.lastModifiedOn").gte(criteria.getModifiedAfter()));
        }
        if (criteria.getModifiedBefore() != null) {
            andCriteria.add(Criteria.where("metadata.lastModifiedOn").lte(criteria.getModifiedBefore()));
        }

        // Operation type filter
        if (criteria.getOperationType() != null && !criteria.getOperationType().trim().isEmpty()) {
            andCriteria.add(Criteria.where("metadata.operationType").is(criteria.getOperationType()));
        }

        // Asset IDs filter
        if (criteria.getAssetIds() != null && !criteria.getAssetIds().isEmpty()) {
            andCriteria.add(Criteria.where("metadata.assetId").in(criteria.getAssetIds()));
        }

        // Created by user filter
        if (criteria.getCreatedByUserId() != null && !criteria.getCreatedByUserId().trim().isEmpty()) {
            andCriteria.add(Criteria.where("metadata.createdBy.Id").is(criteria.getCreatedByUserId()));
        }

        // Data fields search
        if (criteria.getDataFields() != null && !criteria.getDataFields().isEmpty()) {
            for (Map.Entry<String, Object> entry : criteria.getDataFields().entrySet()) {
                andCriteria.add(Criteria.where("data." + entry.getKey()).is(entry.getValue()));
            }
        }

        // General text search
        if (criteria.getSearchText() != null && !criteria.getSearchText().trim().isEmpty()) {
            String searchText = criteria.getSearchText().trim();
            List<Criteria> orCriteria = new ArrayList<>();
            orCriteria.add(Criteria.where("metadata.name").regex(searchText, "i"));
            
            // Search in common data fields
            orCriteria.add(Criteria.where("data.id").regex(searchText, "i"));
            orCriteria.add(Criteria.where("data.serialNo").regex(searchText, "i"));
            orCriteria.add(Criteria.where("data.manufacturer").regex(searchText, "i"));
            
            andCriteria.add(new Criteria().orOperator(orCriteria.toArray(new Criteria[0])));
        }

        // Location-based search
        if (criteria.hasLocationCriteria()) {
            // This would require 2dsphere index on location fields
            andCriteria.add(Criteria.where("data.latitude").exists(true));
            andCriteria.add(Criteria.where("data.longitude").exists(true));
            // Additional geo-spatial queries can be added here
        }

        if (!andCriteria.isEmpty()) {
            mongoCriteria = new Criteria().andOperator(andCriteria.toArray(new Criteria[0]));
        }

        return Query.query(mongoCriteria);
    }
}