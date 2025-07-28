package com.siemens.asset.management.model.entity;

import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.annotation.Id;
import org.springframework.data.annotation.LastModifiedDate;
import org.springframework.data.mongodb.core.mapping.Document;
import org.springframework.data.mongodb.core.mapping.Field;
import org.springframework.data.mongodb.core.index.Indexed;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

/**
 * AssetSchema entity defining the structure and validation rules for different asset types
 */
@Document(collection = "AssetSchemas")
public class AssetSchema {

    @Id
    private String id;

    @Indexed(unique = true)
    @Field("assetType")
    private String assetType;

    @Field("version")
    private String version;

    @Field("fields")
    private List<FieldDefinition> fields;

    @Field("hierarchyRules")
    private HierarchyRules hierarchyRules;

    @CreatedDate
    @Field("createdAt")
    private LocalDateTime createdAt;

    @LastModifiedDate
    @Field("updatedAt")
    private LocalDateTime updatedAt;

    public static class FieldDefinition {
        @Field("name")
        private String name;

        @Field("label")
        private String label;

        @Field("type")
        private String type; // string, number, boolean, date, select, multiselect

        @Field("required")
        private Boolean required = false;

        @Field("section")
        private String section; // data, metadata

        @Field("validation")
        private ValidationRules validation;

        @Field("options")
        private List<String> options; // for select/multiselect types

        @Field("description")
        private String description;

        @Field("placeholder")
        private String placeholder;

        @Field("order")
        private Integer order;

        // Constructors
        public FieldDefinition() {}

        public FieldDefinition(String name, String label, String type, Boolean required) {
            this.name = name;
            this.label = label;
            this.type = type;
            this.required = required;
        }

        // Getters and Setters
        public String getName() { return name; }
        public void setName(String name) { this.name = name; }

        public String getLabel() { return label; }
        public void setLabel(String label) { this.label = label; }

        public String getType() { return type; }
        public void setType(String type) { this.type = type; }

        public Boolean getRequired() { return required; }
        public void setRequired(Boolean required) { this.required = required; }

        public String getSection() { return section; }
        public void setSection(String section) { this.section = section; }

        public ValidationRules getValidation() { return validation; }
        public void setValidation(ValidationRules validation) { this.validation = validation; }

        public List<String> getOptions() { return options; }
        public void setOptions(List<String> options) { this.options = options; }

        public String getDescription() { return description; }
        public void setDescription(String description) { this.description = description; }

        public String getPlaceholder() { return placeholder; }
        public void setPlaceholder(String placeholder) { this.placeholder = placeholder; }

        public Integer getOrder() { return order; }
        public void setOrder(Integer order) { this.order = order; }
    }

    public static class ValidationRules {
        @Field("pattern")
        private String pattern;

        @Field("minLength")
        private Integer minLength;

        @Field("maxLength")
        private Integer maxLength;

        @Field("min")
        private Number min;

        @Field("max")
        private Number max;

        @Field("custom")
        private Map<String, Object> custom;

        // Constructors
        public ValidationRules() {}

        // Getters and Setters
        public String getPattern() { return pattern; }
        public void setPattern(String pattern) { this.pattern = pattern; }

        public Integer getMinLength() { return minLength; }
        public void setMinLength(Integer minLength) { this.minLength = minLength; }

        public Integer getMaxLength() { return maxLength; }
        public void setMaxLength(Integer maxLength) { this.maxLength = maxLength; }

        public Number getMin() { return min; }
        public void setMin(Number min) { this.min = min; }

        public Number getMax() { return max; }
        public void setMax(Number max) { this.max = max; }

        public Map<String, Object> getCustom() { return custom; }
        public void setCustom(Map<String, Object> custom) { this.custom = custom; }
    }

    public static class HierarchyRules {
        @Field("allowedParents")
        private List<String> allowedParents;

        @Field("allowedChildren")
        private List<String> allowedChildren;

        @Field("maxChildren")
        private Integer maxChildren;

        @Field("maxDepth")
        private Integer maxDepth;

        // Constructors
        public HierarchyRules() {}

        public HierarchyRules(List<String> allowedParents, List<String> allowedChildren) {
            this.allowedParents = allowedParents;
            this.allowedChildren = allowedChildren;
        }

        // Getters and Setters
        public List<String> getAllowedParents() { return allowedParents; }
        public void setAllowedParents(List<String> allowedParents) { this.allowedParents = allowedParents; }

        public List<String> getAllowedChildren() { return allowedChildren; }
        public void setAllowedChildren(List<String> allowedChildren) { this.allowedChildren = allowedChildren; }

        public Integer getMaxChildren() { return maxChildren; }
        public void setMaxChildren(Integer maxChildren) { this.maxChildren = maxChildren; }

        public Integer getMaxDepth() { return maxDepth; }
        public void setMaxDepth(Integer maxDepth) { this.maxDepth = maxDepth; }
    }

    // Constructors
    public AssetSchema() {}

    public AssetSchema(String assetType, String version) {
        this.assetType = assetType;
        this.version = version;
    }

    // Getters and Setters
    public String getId() { return id; }
    public void setId(String id) { this.id = id; }

    public String getAssetType() { return assetType; }
    public void setAssetType(String assetType) { this.assetType = assetType; }

    public String getVersion() { return version; }
    public void setVersion(String version) { this.version = version; }

    public List<FieldDefinition> getFields() { return fields; }
    public void setFields(List<FieldDefinition> fields) { this.fields = fields; }

    public HierarchyRules getHierarchyRules() { return hierarchyRules; }
    public void setHierarchyRules(HierarchyRules hierarchyRules) { this.hierarchyRules = hierarchyRules; }

    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }

    public LocalDateTime getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(LocalDateTime updatedAt) { this.updatedAt = updatedAt; }

    @Override
    public String toString() {
        return "AssetSchema{" +
                "id='" + id + '\'' +
                ", assetType='" + assetType + '\'' +
                ", version='" + version + '\'' +
                ", fieldsCount=" + (fields != null ? fields.size() : 0) +
                '}';
    }
}