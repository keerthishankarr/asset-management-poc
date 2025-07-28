package com.siemens.asset.management.model.dto;

import com.fasterxml.jackson.annotation.JsonInclude;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

/**
 * DTO for asset schema response
 */
@JsonInclude(JsonInclude.Include.NON_NULL)
public class AssetSchemaResponse {

    private String id;
    private String assetType;
    private String version;
    private List<FieldDefinitionResponse> fields;
    private HierarchyRulesResponse hierarchyRules;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;

    // Default constructor
    public AssetSchemaResponse() {}

    // Builder pattern
    public static Builder builder() {
        return new Builder();
    }

    public static class Builder {
        private AssetSchemaResponse response = new AssetSchemaResponse();

        public Builder id(String id) {
            response.id = id;
            return this;
        }

        public Builder assetType(String assetType) {
            response.assetType = assetType;
            return this;
        }

        public Builder version(String version) {
            response.version = version;
            return this;
        }

        public Builder fields(List<FieldDefinitionResponse> fields) {
            response.fields = fields;
            return this;
        }

        public Builder hierarchyRules(HierarchyRulesResponse hierarchyRules) {
            response.hierarchyRules = hierarchyRules;
            return this;
        }

        public Builder createdAt(LocalDateTime createdAt) {
            response.createdAt = createdAt;
            return this;
        }

        public Builder updatedAt(LocalDateTime updatedAt) {
            response.updatedAt = updatedAt;
            return this;
        }

        public AssetSchemaResponse build() {
            return response;
        }
    }

    // Nested classes for field definitions
    public static class FieldDefinitionResponse {
        private String name;
        private String label;
        private String type;
        private Boolean required;
        private String section;
        private ValidationRulesResponse validation;
        private List<String> options;
        private String description;
        private String placeholder;
        private Integer order;

        // Default constructor
        public FieldDefinitionResponse() {}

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

        public ValidationRulesResponse getValidation() { return validation; }
        public void setValidation(ValidationRulesResponse validation) { this.validation = validation; }

        public List<String> getOptions() { return options; }
        public void setOptions(List<String> options) { this.options = options; }

        public String getDescription() { return description; }
        public void setDescription(String description) { this.description = description; }

        public String getPlaceholder() { return placeholder; }
        public void setPlaceholder(String placeholder) { this.placeholder = placeholder; }

        public Integer getOrder() { return order; }
        public void setOrder(Integer order) { this.order = order; }
    }

    public static class ValidationRulesResponse {
        private String pattern;
        private Integer minLength;
        private Integer maxLength;
        private Number min;
        private Number max;
        private Map<String, Object> custom;

        // Default constructor
        public ValidationRulesResponse() {}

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

    public static class HierarchyRulesResponse {
        private List<String> allowedParents;
        private List<String> allowedChildren;
        private Integer maxChildren;
        private Integer maxDepth;

        // Default constructor
        public HierarchyRulesResponse() {}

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

    // Getters and Setters
    public String getId() { return id; }
    public void setId(String id) { this.id = id; }

    public String getAssetType() { return assetType; }
    public void setAssetType(String assetType) { this.assetType = assetType; }

    public String getVersion() { return version; }
    public void setVersion(String version) { this.version = version; }

    public List<FieldDefinitionResponse> getFields() { return fields; }
    public void setFields(List<FieldDefinitionResponse> fields) { this.fields = fields; }

    public HierarchyRulesResponse getHierarchyRules() { return hierarchyRules; }
    public void setHierarchyRules(HierarchyRulesResponse hierarchyRules) { this.hierarchyRules = hierarchyRules; }

    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }

    public LocalDateTime getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(LocalDateTime updatedAt) { this.updatedAt = updatedAt; }

    // Convenience methods
    public int getFieldCount() {
        return fields != null ? fields.size() : 0;
    }

    public boolean hasHierarchyRules() {
        return hierarchyRules != null;
    }

    @Override
    public String toString() {
        return "AssetSchemaResponse{" +
                "id='" + id + '\'' +
                ", assetType='" + assetType + '\'' +
                ", version='" + version + '\'' +
                ", fieldCount=" + getFieldCount() +
                '}';
    }
}