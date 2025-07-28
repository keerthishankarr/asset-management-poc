package com.siemens.asset.management.model.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.util.Map;
import java.util.HashMap;

/**
 * DTO for creating a new asset
 */
public class CreateAssetRequest {

    @NotBlank(message = "Category name is required")
    @Size(max = 50, message = "Category name must not exceed 50 characters")
    private String categoryName;

    @NotBlank(message = "Asset name is required")
    @Size(max = 100, message = "Asset name must not exceed 100 characters")
    private String name;

    @Size(max = 50, message = "Parent asset ID must not exceed 50 characters")
    private String parentAssetId; // null for root assets (customers)

    @NotNull(message = "Asset data is required")
    private Map<String, Object> data = new HashMap<>();

    private Map<String, Object> assetLinks = new HashMap<>();

    private Boolean isTestAsset = false;

    // Default constructor
    public CreateAssetRequest() {}

    // Constructor with required fields
    public CreateAssetRequest(String categoryName, String name, Map<String, Object> data) {
        this.categoryName = categoryName;
        this.name = name;
        this.data = data != null ? data : new HashMap<>();
    }

    // Builder pattern
    public static Builder builder() {
        return new Builder();
    }

    public static class Builder {
        private CreateAssetRequest request = new CreateAssetRequest();

        public Builder categoryName(String categoryName) {
            request.categoryName = categoryName;
            return this;
        }

        public Builder name(String name) {
            request.name = name;
            return this;
        }

        public Builder parentAssetId(String parentAssetId) {
            request.parentAssetId = parentAssetId;
            return this;
        }

        public Builder data(Map<String, Object> data) {
            request.data = data != null ? data : new HashMap<>();
            return this;
        }

        public Builder assetLinks(Map<String, Object> assetLinks) {
            request.assetLinks = assetLinks != null ? assetLinks : new HashMap<>();
            return this;
        }

        public Builder isTestAsset(Boolean isTestAsset) {
            request.isTestAsset = isTestAsset;
            return this;
        }

        public Builder addDataField(String key, Object value) {
            if (request.data == null) {
                request.data = new HashMap<>();
            }
            request.data.put(key, value);
            return this;
        }

        public CreateAssetRequest build() {
            return request;
        }
    }

    // Getters and Setters
    public String getCategoryName() { return categoryName; }
    public void setCategoryName(String categoryName) { this.categoryName = categoryName; }

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }

    public String getParentAssetId() { return parentAssetId; }
    public void setParentAssetId(String parentAssetId) { this.parentAssetId = parentAssetId; }

    public Map<String, Object> getData() { return data; }
    public void setData(Map<String, Object> data) { this.data = data; }

    public Map<String, Object> getAssetLinks() { return assetLinks; }
    public void setAssetLinks(Map<String, Object> assetLinks) { this.assetLinks = assetLinks; }

    public Boolean getIsTestAsset() { return isTestAsset; }
    public void setIsTestAsset(Boolean isTestAsset) { this.isTestAsset = isTestAsset; }

    // Convenience methods
    public boolean isRootAsset() {
        return parentAssetId == null || parentAssetId.trim().isEmpty();
    }

    public boolean hasDataField(String fieldName) {
        return data != null && data.containsKey(fieldName);
    }

    public Object getDataField(String fieldName) {
        return data != null ? data.get(fieldName) : null;
    }

    @Override
    public String toString() {
        return "CreateAssetRequest{" +
                "categoryName='" + categoryName + '\'' +
                ", name='" + name + '\'' +
                ", parentAssetId='" + parentAssetId + '\'' +
                ", isTestAsset=" + isTestAsset +
                ", dataFields=" + (data != null ? data.size() : 0) +
                '}';
    }
}