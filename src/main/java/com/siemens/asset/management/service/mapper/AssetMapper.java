package com.siemens.asset.management.service.mapper;

import com.siemens.asset.management.model.dto.AssetResponse;
import com.siemens.asset.management.model.dto.AssetSchemaResponse;
import com.siemens.asset.management.model.entity.Asset;
import com.siemens.asset.management.model.entity.AssetSchema;
import org.springframework.stereotype.Component;

import java.util.List;
import java.util.stream.Collectors;

/**
 * Mapper class for converting between entities and DTOs
 */
@Component
public class AssetMapper {

    /**
     * Convert Asset entity to AssetResponse DTO
     */
    public AssetResponse toResponse(Asset asset) {
        if (asset == null) {
            return null;
        }

        AssetResponse response = new AssetResponse();
        
        // Map metadata fields
        if (asset.getMetadata() != null) {
            Asset.AssetMetadata metadata = asset.getMetadata();
            response.setAssetId(metadata.getAssetId());
            response.setCategoryName(metadata.getCategoryName());
            response.setName(metadata.getName());
            response.setParentAssetId(metadata.getParentAssetId());
            response.setParentAssetName(metadata.getParentAssetName());
            response.setCreatedOn(metadata.getCreatedOn());
            response.setLastModifiedOn(metadata.getLastModifiedOn());
            response.setOperationType(metadata.getOperationType());
            response.setIsTestAsset(metadata.getIsTestAsset());
            response.setIsDeleted(metadata.getIsDeleted());
            response.setEtag(metadata.getEtag());
            
            // Map user info
            if (metadata.getCreatedBy() != null) {
                AssetResponse.UserInfoResponse userInfo = new AssetResponse.UserInfoResponse();
                userInfo.setId(metadata.getCreatedBy().getId());
                userInfo.setName(metadata.getCreatedBy().getName());
                response.setCreatedBy(userInfo);
            }
        }

        // Map other fields
        response.setData(asset.getData());
        response.setAssetLinks(asset.getAssetLinks());
        response.setMessageDigest(asset.getMessageDigest());
        response.setDocCreatedDate(asset.getDocCreatedDate());
        response.setDocUpdatedDate(asset.getDocUpdatedDate());

        return response;
    }

    /**
     * Convert list of Asset entities to list of AssetResponse DTOs
     */
    public List<AssetResponse> toResponseList(List<Asset> assets) {
        if (assets == null) {
            return null;
        }

        return assets.stream()
                .map(this::toResponse)
                .collect(Collectors.toList());
    }

    /**
     * Convert AssetResponse DTO to Asset entity (for update operations)
     */
    public Asset toEntity(AssetResponse response) {
        if (response == null) {
            return null;
        }

        Asset asset = new Asset();
        
        // Create and populate metadata
        Asset.AssetMetadata metadata = new Asset.AssetMetadata();
        metadata.setAssetId(response.getAssetId());
        metadata.setCategoryName(response.getCategoryName());
        metadata.setName(response.getName());
        metadata.setParentAssetId(response.getParentAssetId());
        metadata.setParentAssetName(response.getParentAssetName());
        metadata.setCreatedOn(response.getCreatedOn());
        metadata.setLastModifiedOn(response.getLastModifiedOn());
        metadata.setOperationType(response.getOperationType());
        metadata.setIsTestAsset(response.getIsTestAsset());
        metadata.setIsDeleted(response.getIsDeleted());
        metadata.setEtag(response.getEtag());

        // Map user info
        if (response.getCreatedBy() != null) {
            Asset.UserInfo userInfo = new Asset.UserInfo();
            userInfo.setId(response.getCreatedBy().getId());
            userInfo.setName(response.getCreatedBy().getName());
            metadata.setCreatedBy(userInfo);
        }

        asset.setMetadata(metadata);
        asset.setData(response.getData());
        asset.setAssetLinks(response.getAssetLinks());
        asset.setMessageDigest(response.getMessageDigest());
        asset.setDocCreatedDate(response.getDocCreatedDate());
        asset.setDocUpdatedDate(response.getDocUpdatedDate());

        return asset;
    }

    /**
     * Convert AssetSchema entity to AssetSchemaResponse DTO
     */
    public AssetSchemaResponse toSchemaResponse(AssetSchema schema) {
        if (schema == null) {
            return null;
        }

        AssetSchemaResponse response = new AssetSchemaResponse();
        response.setId(schema.getId());
        response.setAssetType(schema.getAssetType());
        response.setVersion(schema.getVersion());
        response.setCreatedAt(schema.getCreatedAt());
        response.setUpdatedAt(schema.getUpdatedAt());

        // Map field definitions
        if (schema.getFields() != null) {
            List<AssetSchemaResponse.FieldDefinitionResponse> fieldResponses = schema.getFields().stream()
                    .map(this::toFieldDefinitionResponse)
                    .collect(Collectors.toList());
            response.setFields(fieldResponses);
        }

        // Map hierarchy rules
        if (schema.getHierarchyRules() != null) {
            AssetSchemaResponse.HierarchyRulesResponse hierarchyResponse = new AssetSchemaResponse.HierarchyRulesResponse();
            hierarchyResponse.setAllowedParents(schema.getHierarchyRules().getAllowedParents());
            hierarchyResponse.setAllowedChildren(schema.getHierarchyRules().getAllowedChildren());
            hierarchyResponse.setMaxChildren(schema.getHierarchyRules().getMaxChildren());
            hierarchyResponse.setMaxDepth(schema.getHierarchyRules().getMaxDepth());
            response.setHierarchyRules(hierarchyResponse);
        }

        return response;
    }

    /**
     * Convert FieldDefinition to FieldDefinitionResponse
     */
    private AssetSchemaResponse.FieldDefinitionResponse toFieldDefinitionResponse(AssetSchema.FieldDefinition field) {
        if (field == null) {
            return null;
        }

        AssetSchemaResponse.FieldDefinitionResponse response = new AssetSchemaResponse.FieldDefinitionResponse();
        response.setName(field.getName());
        response.setLabel(field.getLabel());
        response.setType(field.getType());
        response.setRequired(field.getRequired());
        response.setSection(field.getSection());
        response.setOptions(field.getOptions());
        response.setDescription(field.getDescription());
        response.setPlaceholder(field.getPlaceholder());
        response.setOrder(field.getOrder());

        // Map validation rules
        if (field.getValidation() != null) {
            AssetSchemaResponse.ValidationRulesResponse validationResponse = new AssetSchemaResponse.ValidationRulesResponse();
            validationResponse.setPattern(field.getValidation().getPattern());
            validationResponse.setMinLength(field.getValidation().getMinLength());
            validationResponse.setMaxLength(field.getValidation().getMaxLength());
            validationResponse.setMin(field.getValidation().getMin());
            validationResponse.setMax(field.getValidation().getMax());
            validationResponse.setCustom(field.getValidation().getCustom());
            response.setValidation(validationResponse);
        }

        return response;
    }

    /**
     * Convert list of AssetSchema entities to list of AssetSchemaResponse DTOs
     */
    public List<AssetSchemaResponse> toSchemaResponseList(List<AssetSchema> schemas) {
        if (schemas == null) {
            return null;
        }

        return schemas.stream()
                .map(this::toSchemaResponse)
                .collect(Collectors.toList());
    }

    /**
     * Merge data from a response into an existing asset (for partial updates)
     */
    public Asset mergeFromResponse(Asset existingAsset, AssetResponse response) {
        if (existingAsset == null || response == null) {
            return existingAsset;
        }

        Asset.AssetMetadata metadata = existingAsset.getMetadata();
        if (metadata == null) {
            metadata = new Asset.AssetMetadata();
            existingAsset.setMetadata(metadata);
        }

        // Update only non-null fields from response
        if (response.getName() != null) {
            metadata.setName(response.getName());
        }
        if (response.getParentAssetId() != null) {
            metadata.setParentAssetId(response.getParentAssetId());
        }
        if (response.getParentAssetName() != null) {
            metadata.setParentAssetName(response.getParentAssetName());
        }
        if (response.getIsTestAsset() != null) {
            metadata.setIsTestAsset(response.getIsTestAsset());
        }
        if (response.getOperationType() != null) {
            metadata.setOperationType(response.getOperationType());
        }

        // Merge data maps
        if (response.getData() != null) {
            if (existingAsset.getData() == null) {
                existingAsset.setData(response.getData());
            } else {
                existingAsset.getData().putAll(response.getData());
            }
        }

        if (response.getAssetLinks() != null) {
            if (existingAsset.getAssetLinks() == null) {
                existingAsset.setAssetLinks(response.getAssetLinks());
            } else {
                existingAsset.getAssetLinks().putAll(response.getAssetLinks());
            }
        }

        return existingAsset;
    }

    /**
     * Create a summary response with limited fields (for list views)
     */
    public AssetResponse toSummaryResponse(Asset asset) {
        if (asset == null) {
            return null;
        }

        AssetResponse response = new AssetResponse();
        
        if (asset.getMetadata() != null) {
            Asset.AssetMetadata metadata = asset.getMetadata();
            response.setAssetId(metadata.getAssetId());
            response.setCategoryName(metadata.getCategoryName());
            response.setName(metadata.getName());
            response.setParentAssetId(metadata.getParentAssetId());
            response.setParentAssetName(metadata.getParentAssetName());
            response.setIsDeleted(metadata.getIsDeleted());
            response.setCreatedOn(metadata.getCreatedOn());
            response.setLastModifiedOn(metadata.getLastModifiedOn());
        }

        // Include only essential data fields for summary
        if (asset.getData() != null) {
            response.setData(asset.getData());
        }

        return response;
    }
}