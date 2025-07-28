package com.siemens.asset.management.model.dto;

import com.fasterxml.jackson.annotation.JsonInclude;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

/**
 * DTO for asset response
 */
@JsonInclude(JsonInclude.Include.NON_NULL)
public class AssetResponse {

    private String assetId;
    private String categoryName;
    private String name;
    private String parentAssetId;
    private String parentAssetName;
    private Map<String, Object> data;
    private Map<String, Object> assetLinks;
    private List<AssetResponse> children;
    private LocalDateTime createdOn;
    private LocalDateTime lastModifiedOn;
    private LocalDateTime docCreatedDate;
    private LocalDateTime docUpdatedDate;
    private String operationType;
    private Boolean isTestAsset;
    private Boolean isDeleted;
    private String etag;
    private UserInfoResponse createdBy;
    private String messageDigest;
    
    // Statistics fields (optional)
    private Long childCount;
    private Integer hierarchyLevel;
    private String hierarchyPath;

    // Default constructor
    public AssetResponse() {}

    // Constructor with essential fields
    public AssetResponse(String assetId, String categoryName, String name, String parentAssetId) {
        this.assetId = assetId;
        this.categoryName = categoryName;
        this.name = name;
        this.parentAssetId = parentAssetId;
    }

    // Builder pattern
    public static Builder builder() {
        return new Builder();
    }

    public static class Builder {
        private AssetResponse response = new AssetResponse();

        public Builder assetId(String assetId) {
            response.assetId = assetId;
            return this;
        }

        public Builder categoryName(String categoryName) {
            response.categoryName = categoryName;
            return this;
        }

        public Builder name(String name) {
            response.name = name;
            return this;
        }

        public Builder parentAssetId(String parentAssetId) {
            response.parentAssetId = parentAssetId;
            return this;
        }

        public Builder parentAssetName(String parentAssetName) {
            response.parentAssetName = parentAssetName;
            return this;
        }

        public Builder data(Map<String, Object> data) {
            response.data = data;
            return this;
        }

        public Builder assetLinks(Map<String, Object> assetLinks) {
            response.assetLinks = assetLinks;
            return this;
        }

        public Builder children(List<AssetResponse> children) {
            response.children = children;
            return this;
        }

        public Builder createdOn(LocalDateTime createdOn) {
            response.createdOn = createdOn;
            return this;
        }

        public Builder lastModifiedOn(LocalDateTime lastModifiedOn) {
            response.lastModifiedOn = lastModifiedOn;
            return this;
        }

        public Builder operationType(String operationType) {
            response.operationType = operationType;
            return this;
        }

        public Builder isTestAsset(Boolean isTestAsset) {
            response.isTestAsset = isTestAsset;
            return this;
        }

        public Builder isDeleted(Boolean isDeleted) {
            response.isDeleted = isDeleted;
            return this;
        }

        public Builder childCount(Long childCount) {
            response.childCount = childCount;
            return this;
        }

        public AssetResponse build() {
            return response;
        }
    }

    // Nested class for user info
    public static class UserInfoResponse {
        private String id;
        private String name;

        public UserInfoResponse() {}

        public UserInfoResponse(String id, String name) {
            this.id = id;
            this.name = name;
        }

        public String getId() { return id; }
        public void setId(String id) { this.id = id; }

        public String getName() { return name; }
        public void setName(String name) { this.name = name; }
    }

    // Getters and Setters
    public String getAssetId() { return assetId; }
    public void setAssetId(String assetId) { this.assetId = assetId; }

    public String getCategoryName() { return categoryName; }
    public void setCategoryName(String categoryName) { this.categoryName = categoryName; }

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }

    public String getParentAssetId() { return parentAssetId; }
    public void setParentAssetId(String parentAssetId) { this.parentAssetId = parentAssetId; }

    public String getParentAssetName() { return parentAssetName; }
    public void setParentAssetName(String parentAssetName) { this.parentAssetName = parentAssetName; }

    public Map<String, Object> getData() { return data; }
    public void setData(Map<String, Object> data) { this.data = data; }

    public Map<String, Object> getAssetLinks() { return assetLinks; }
    public void setAssetLinks(Map<String, Object> assetLinks) { this.assetLinks = assetLinks; }

    public List<AssetResponse> getChildren() { return children; }
    public void setChildren(List<AssetResponse> children) { this.children = children; }

    public LocalDateTime getCreatedOn() { return createdOn; }
    public void setCreatedOn(LocalDateTime createdOn) { this.createdOn = createdOn; }

    public LocalDateTime getLastModifiedOn() { return lastModifiedOn; }
    public void setLastModifiedOn(LocalDateTime lastModifiedOn) { this.lastModifiedOn = lastModifiedOn; }

    public LocalDateTime getDocCreatedDate() { return docCreatedDate; }
    public void setDocCreatedDate(LocalDateTime docCreatedDate) { this.docCreatedDate = docCreatedDate; }

    public LocalDateTime getDocUpdatedDate() { return docUpdatedDate; }
    public void setDocUpdatedDate(LocalDateTime docUpdatedDate) { this.docUpdatedDate = docUpdatedDate; }

    public String getOperationType() { return operationType; }
    public void setOperationType(String operationType) { this.operationType = operationType; }

    public Boolean getIsTestAsset() { return isTestAsset; }
    public void setIsTestAsset(Boolean isTestAsset) { this.isTestAsset = isTestAsset; }

    public Boolean getIsDeleted() { return isDeleted; }
    public void setIsDeleted(Boolean isDeleted) { this.isDeleted = isDeleted; }

    public String getEtag() { return etag; }
    public void setEtag(String etag) { this.etag = etag; }

    public UserInfoResponse getCreatedBy() { return createdBy; }
    public void setCreatedBy(UserInfoResponse createdBy) { this.createdBy = createdBy; }

    public String getMessageDigest() { return messageDigest; }
    public void setMessageDigest(String messageDigest) { this.messageDigest = messageDigest; }

    public Long getChildCount() { return childCount; }
    public void setChildCount(Long childCount) { this.childCount = childCount; }

    public Integer getHierarchyLevel() { return hierarchyLevel; }
    public void setHierarchyLevel(Integer hierarchyLevel) { this.hierarchyLevel = hierarchyLevel; }

    public String getHierarchyPath() { return hierarchyPath; }
    public void setHierarchyPath(String hierarchyPath) { this.hierarchyPath = hierarchyPath; }

    // Convenience methods
    public boolean isRootAsset() {
        return parentAssetId == null || parentAssetId.trim().isEmpty();
    }

    public boolean hasChildren() {
        return children != null && !children.isEmpty();
    }

    public boolean hasChildCount() {
        return childCount != null && childCount > 0;
    }

    public Object getDataField(String fieldName) {
        return data != null ? data.get(fieldName) : null;
    }

    public String getDisplayName() {
        return name + " (" + categoryName + ")";
    }

    @Override
    public String toString() {
        return "AssetResponse{" +
                "assetId='" + assetId + '\'' +
                ", categoryName='" + categoryName + '\'' +
                ", name='" + name + '\'' +
                ", parentAssetId='" + parentAssetId + '\'' +
                ", isDeleted=" + isDeleted +
                ", childCount=" + childCount +
                '}';
    }
}