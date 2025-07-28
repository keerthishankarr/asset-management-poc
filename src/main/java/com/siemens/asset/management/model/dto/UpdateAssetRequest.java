package com.siemens.asset.management.model.dto;

import jakarta.validation.constraints.Size;

import java.util.Map;
import java.util.HashMap;

/**
 * DTO for updating an existing asset
 */
public class UpdateAssetRequest {

    @Size(max = 100, message = "Asset name must not exceed 100 characters")
    private String name;

    @Size(max = 50, message = "Parent asset ID must not exceed 50 characters")
    private String parentAssetId;

    private Map<String, Object> data;

    private Map<String, Object> assetLinks;

    private Boolean isTestAsset;

    // Default constructor
    public UpdateAssetRequest() {}

    // Builder pattern
    public static Builder builder() {
        return new Builder();
    }

    public static class Builder {
        private UpdateAssetRequest request = new UpdateAssetRequest();

        public Builder name(String name) {
            request.name = name;
            return this;
        }

        public Builder parentAssetId(String parentAssetId) {
            request.parentAssetId = parentAssetId;
            return this;
        }

        public Builder data(Map<String, Object> data) {
            request.data = data;
            return this;
        }

        public Builder assetLinks(Map<String, Object> assetLinks) {
            request.assetLinks = assetLinks;
            return this;
        }

        public Builder isTestAsset(Boolean isTestAsset) {
            request.isTestAsset = isTestAsset;
            return this;
        }

        public Builder updateDataField(String key, Object value) {
            if (request.data == null) {
                request.data = new HashMap<>();
            }
            request.data.put(key, value);
            return this;
        }

        public Builder removeDataField(String key) {
            if (request.data != null) {
                request.data.remove(key);
            }
            return this;
        }

        public UpdateAssetRequest build() {
            return request;
        }
    }

    // Getters and Setters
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
    public boolean hasNameUpdate() {
        return name != null && !name.trim().isEmpty();
    }

    public boolean hasParentUpdate() {
        return parentAssetId != null;
    }

    public boolean hasDataUpdates() {
        return data != null && !data.isEmpty();
    }

    public boolean hasAssetLinksUpdates() {
        return assetLinks != null && !assetLinks.isEmpty();
    }

    public boolean hasTestAssetUpdate() {
        return isTestAsset != null;
    }

    public boolean hasAnyUpdates() {
        return hasNameUpdate() || hasParentUpdate() || hasDataUpdates() || 
               hasAssetLinksUpdates() || hasTestAssetUpdate();
    }

    @Override
    public String toString() {
        return "UpdateAssetRequest{" +
                "name='" + name + '\'' +
                ", parentAssetId='" + parentAssetId + '\'' +
                ", isTestAsset=" + isTestAsset +
                ", hasDataUpdates=" + hasDataUpdates() +
                ", hasAssetLinksUpdates=" + hasAssetLinksUpdates() +
                '}';
    }
}