package com.siemens.asset.management.model.entity;

import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.annotation.Id;
import org.springframework.data.annotation.LastModifiedDate;
import org.springframework.data.mongodb.core.mapping.Document;
import org.springframework.data.mongodb.core.mapping.Field;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.index.CompoundIndex;
import org.springframework.data.mongodb.core.index.CompoundIndexes;

import java.time.LocalDateTime;
import java.util.Map;
import java.util.HashMap;

/**
 * Asset entity representing the hierarchical structure of EV charging infrastructure
 * Maps to MongoDB collection "AdpAssets"
 */
@Document(collection = "AdpAssets")
@CompoundIndexes({
    @CompoundIndex(name = "category_parent_idx", def = "{'metadata.categoryName': 1, 'metadata.parentAssetId': 1}"),
    @CompoundIndex(name = "parent_created_idx", def = "{'metadata.parentAssetId': 1, 'metadata.createdOn': -1}"),
    @CompoundIndex(name = "deleted_created_idx", def = "{'metadata.isDeleted': 1, 'metadata.createdOn': -1}")
})
public class Asset {

    @Id
    private String id;

    @Field("metadata")
    private AssetMetadata metadata;

    @Field("data")
    private Map<String, Object> data = new HashMap<>();

    @Field("assetLinks")
    private Map<String, Object> assetLinks = new HashMap<>();

    @Field("messageDigest")
    private String messageDigest;

    @CreatedDate
    @Field("docCreatedDate")
    private LocalDateTime docCreatedDate;

    @LastModifiedDate
    @Field("docUpdatedDate")
    private LocalDateTime docUpdatedDate;

    public static class AssetMetadata {
        
        @Field("parentAssetName")
        private String parentAssetName;

        @Indexed
        @Field("categoryName")
        private String categoryName;

        @Field("name")
        private String name;

        @Field("createdOn")
        private LocalDateTime createdOn;

        @Field("lastModifiedOn")
        private LocalDateTime lastModifiedOn;

        @Field("operationType")
        private String operationType;

        @Indexed(unique = true)
        @Field("assetId")
        private String assetId;

        @Indexed
        @Field("parentAssetId")
        private String parentAssetId;

        @Field("isTestAsset")
        private Boolean isTestAsset = false;

        @Indexed
        @Field("isDeleted")
        private Boolean isDeleted = false;

        @Field("createdBy")
        private UserInfo createdBy;

        @Field("parentPending")
        private Boolean parentPending = false;

        @Field("etag")
        private String etag;

        // Constructors
        public AssetMetadata() {}

        public AssetMetadata(String categoryName, String name, String assetId, String parentAssetId) {
            this.categoryName = categoryName;
            this.name = name;
            this.assetId = assetId;
            this.parentAssetId = parentAssetId;
            this.createdOn = LocalDateTime.now();
            this.lastModifiedOn = LocalDateTime.now();
            this.operationType = "AssetInsert";
        }

        // Getters and Setters
        public String getParentAssetName() { return parentAssetName; }
        public void setParentAssetName(String parentAssetName) { this.parentAssetName = parentAssetName; }

        public String getCategoryName() { return categoryName; }
        public void setCategoryName(String categoryName) { this.categoryName = categoryName; }

        public String getName() { return name; }
        public void setName(String name) { this.name = name; }

        public LocalDateTime getCreatedOn() { return createdOn; }
        public void setCreatedOn(LocalDateTime createdOn) { this.createdOn = createdOn; }

        public LocalDateTime getLastModifiedOn() { return lastModifiedOn; }
        public void setLastModifiedOn(LocalDateTime lastModifiedOn) { this.lastModifiedOn = lastModifiedOn; }

        public String getOperationType() { return operationType; }
        public void setOperationType(String operationType) { this.operationType = operationType; }

        public String getAssetId() { return assetId; }
        public void setAssetId(String assetId) { this.assetId = assetId; }

        public String getParentAssetId() { return parentAssetId; }
        public void setParentAssetId(String parentAssetId) { this.parentAssetId = parentAssetId; }

        public Boolean getIsTestAsset() { return isTestAsset; }
        public void setIsTestAsset(Boolean isTestAsset) { this.isTestAsset = isTestAsset; }

        public Boolean getIsDeleted() { return isDeleted; }
        public void setIsDeleted(Boolean isDeleted) { this.isDeleted = isDeleted; }

        public UserInfo getCreatedBy() { return createdBy; }
        public void setCreatedBy(UserInfo createdBy) { this.createdBy = createdBy; }

        public Boolean getParentPending() { return parentPending; }
        public void setParentPending(Boolean parentPending) { this.parentPending = parentPending; }

        public String getEtag() { return etag; }
        public void setEtag(String etag) { this.etag = etag; }
    }

    public static class UserInfo {
        @Field("Id")
        private String id;
        
        @Field("name")
        private String name;

        public UserInfo() {}

        public UserInfo(String id, String name) {
            this.id = id;
            this.name = name;
        }

        public String getId() { return id; }
        public void setId(String id) { this.id = id; }

        public String getName() { return name; }
        public void setName(String name) { this.name = name; }
    }

    // Constructors
    public Asset() {
        this.metadata = new AssetMetadata();
    }

    public Asset(String categoryName, String name, String assetId, String parentAssetId) {
        this.metadata = new AssetMetadata(categoryName, name, assetId, parentAssetId);
    }

    // Getters and Setters
    public String getId() { return id; }
    public void setId(String id) { this.id = id; }

    public AssetMetadata getMetadata() { return metadata; }
    public void setMetadata(AssetMetadata metadata) { this.metadata = metadata; }

    public Map<String, Object> getData() { return data; }
    public void setData(Map<String, Object> data) { this.data = data; }

    public Map<String, Object> getAssetLinks() { return assetLinks; }
    public void setAssetLinks(Map<String, Object> assetLinks) { this.assetLinks = assetLinks; }

    public String getMessageDigest() { return messageDigest; }
    public void setMessageDigest(String messageDigest) { this.messageDigest = messageDigest; }

    public LocalDateTime getDocCreatedDate() { return docCreatedDate; }
    public void setDocCreatedDate(LocalDateTime docCreatedDate) { this.docCreatedDate = docCreatedDate; }

    public LocalDateTime getDocUpdatedDate() { return docUpdatedDate; }
    public void setDocUpdatedDate(LocalDateTime docUpdatedDate) { this.docUpdatedDate = docUpdatedDate; }

    // Convenience methods
    public String getAssetId() {
        return metadata != null ? metadata.getAssetId() : null;
    }

    public String getCategoryName() {
        return metadata != null ? metadata.getCategoryName() : null;
    }

    public String getName() {
        return metadata != null ? metadata.getName() : null;
    }

    public String getParentAssetId() {
        return metadata != null ? metadata.getParentAssetId() : null;
    }

    public Boolean getIsDeleted() {
        return metadata != null ? metadata.getIsDeleted() : false;
    }

    @Override
    public String toString() {
        return "Asset{" +
                "id='" + id + '\'' +
                ", assetId='" + getAssetId() + '\'' +
                ", categoryName='" + getCategoryName() + '\'' +
                ", name='" + getName() + '\'' +
                ", parentAssetId='" + getParentAssetId() + '\'' +
                '}';
    }
}