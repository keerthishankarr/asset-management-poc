package com.siemens.asset.management.model.dto;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

/**
 * DTO for asset search criteria
 */
public class AssetSearchCriteria {
    
    private String name;
    private String categoryName;
    private String parentAssetId;
    private List<String> categoryNames;
    private Boolean isDeleted = false;
    private Boolean isTestAsset;
    private LocalDateTime createdAfter;
    private LocalDateTime createdBefore;
    private LocalDateTime modifiedAfter;
    private LocalDateTime modifiedBefore;
    private String operationType;
    private Map<String, Object> dataFields;
    private String searchText; // General text search across name and data fields
    private List<String> assetIds;
    private String createdByUserId;
    private Double latitude;
    private Double longitude;
    private Double radiusInMeters;

    // Default constructor
    public AssetSearchCriteria() {}

    // Builder pattern
    public static Builder builder() {
        return new Builder();
    }

    public static class Builder {
        private AssetSearchCriteria criteria = new AssetSearchCriteria();

        public Builder name(String name) {
            criteria.name = name;
            return this;
        }

        public Builder categoryName(String categoryName) {
            criteria.categoryName = categoryName;
            return this;
        }

        public Builder parentAssetId(String parentAssetId) {
            criteria.parentAssetId = parentAssetId;
            return this;
        }

        public Builder categoryNames(List<String> categoryNames) {
            criteria.categoryNames = categoryNames;
            return this;
        }

        public Builder isDeleted(Boolean isDeleted) {
            criteria.isDeleted = isDeleted;
            return this;
        }

        public Builder isTestAsset(Boolean isTestAsset) {
            criteria.isTestAsset = isTestAsset;
            return this;
        }

        public Builder createdAfter(LocalDateTime createdAfter) {
            criteria.createdAfter = createdAfter;
            return this;
        }

        public Builder createdBefore(LocalDateTime createdBefore) {
            criteria.createdBefore = createdBefore;
            return this;
        }

        public Builder modifiedAfter(LocalDateTime modifiedAfter) {
            criteria.modifiedAfter = modifiedAfter;
            return this;
        }

        public Builder modifiedBefore(LocalDateTime modifiedBefore) {
            criteria.modifiedBefore = modifiedBefore;
            return this;
        }

        public Builder operationType(String operationType) {
            criteria.operationType = operationType;
            return this;
        }

        public Builder dataFields(Map<String, Object> dataFields) {
            criteria.dataFields = dataFields;
            return this;
        }

        public Builder searchText(String searchText) {
            criteria.searchText = searchText;
            return this;
        }

        public Builder assetIds(List<String> assetIds) {
            criteria.assetIds = assetIds;
            return this;
        }

        public Builder createdByUserId(String createdByUserId) {
            criteria.createdByUserId = createdByUserId;
            return this;
        }

        public Builder location(Double latitude, Double longitude, Double radiusInMeters) {
            criteria.latitude = latitude;
            criteria.longitude = longitude;
            criteria.radiusInMeters = radiusInMeters;
            return this;
        }

        public AssetSearchCriteria build() {
            return criteria;
        }
    }

    // Getters and Setters
    public String getName() { return name; }
    public void setName(String name) { this.name = name; }

    public String getCategoryName() { return categoryName; }
    public void setCategoryName(String categoryName) { this.categoryName = categoryName; }

    public String getParentAssetId() { return parentAssetId; }
    public void setParentAssetId(String parentAssetId) { this.parentAssetId = parentAssetId; }

    public List<String> getCategoryNames() { return categoryNames; }
    public void setCategoryNames(List<String> categoryNames) { this.categoryNames = categoryNames; }

    public Boolean getIsDeleted() { return isDeleted; }
    public void setIsDeleted(Boolean isDeleted) { this.isDeleted = isDeleted; }

    public Boolean getIsTestAsset() { return isTestAsset; }
    public void setIsTestAsset(Boolean isTestAsset) { this.isTestAsset = isTestAsset; }

    public LocalDateTime getCreatedAfter() { return createdAfter; }
    public void setCreatedAfter(LocalDateTime createdAfter) { this.createdAfter = createdAfter; }

    public LocalDateTime getCreatedBefore() { return createdBefore; }
    public void setCreatedBefore(LocalDateTime createdBefore) { this.createdBefore = createdBefore; }

    public LocalDateTime getModifiedAfter() { return modifiedAfter; }
    public void setModifiedAfter(LocalDateTime modifiedAfter) { this.modifiedAfter = modifiedAfter; }

    public LocalDateTime getModifiedBefore() { return modifiedBefore; }
    public void setModifiedBefore(LocalDateTime modifiedBefore) { this.modifiedBefore = modifiedBefore; }

    public String getOperationType() { return operationType; }
    public void setOperationType(String operationType) { this.operationType = operationType; }

    public Map<String, Object> getDataFields() { return dataFields; }
    public void setDataFields(Map<String, Object> dataFields) { this.dataFields = dataFields; }

    public String getSearchText() { return searchText; }
    public void setSearchText(String searchText) { this.searchText = searchText; }

    public List<String> getAssetIds() { return assetIds; }
    public void setAssetIds(List<String> assetIds) { this.assetIds = assetIds; }

    public String getCreatedByUserId() { return createdByUserId; }
    public void setCreatedByUserId(String createdByUserId) { this.createdByUserId = createdByUserId; }

    public Double getLatitude() { return latitude; }
    public void setLatitude(Double latitude) { this.latitude = latitude; }

    public Double getLongitude() { return longitude; }
    public void setLongitude(Double longitude) { this.longitude = longitude; }

    public Double getRadiusInMeters() { return radiusInMeters; }
    public void setRadiusInMeters(Double radiusInMeters) { this.radiusInMeters = radiusInMeters; }

    // Convenience methods
    public boolean hasLocationCriteria() {
        return latitude != null && longitude != null && radiusInMeters != null;
    }

    public boolean hasDateRangeCriteria() {
        return createdAfter != null || createdBefore != null || modifiedAfter != null || modifiedBefore != null;
    }

    public boolean hasTextSearchCriteria() {
        return searchText != null && !searchText.trim().isEmpty();
    }

    public boolean hasDataFieldsCriteria() {
        return dataFields != null && !dataFields.isEmpty();
    }

    @Override
    public String toString() {
        return "AssetSearchCriteria{" +
                "name='" + name + '\'' +
                ", categoryName='" + categoryName + '\'' +
                ", parentAssetId='" + parentAssetId + '\'' +
                ", isDeleted=" + isDeleted +
                ", searchText='" + searchText + '\'' +
                '}';
    }
}