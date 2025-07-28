package com.siemens.asset.management.service;

import com.siemens.asset.management.exception.ValidationException;
import com.siemens.asset.management.model.entity.AssetSchema;
import com.siemens.asset.management.repository.AssetSchemaRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Map;
import java.util.regex.Pattern;

/**
 * Service for validating asset data against schemas
 */
@Service
public class SchemaValidationService {

    private static final Logger logger = LoggerFactory.getLogger(SchemaValidationService.class);

    private final AssetSchemaRepository schemaRepository;

    @Autowired
    public SchemaValidationService(AssetSchemaRepository schemaRepository) {
        this.schemaRepository = schemaRepository;
    }

    /**
     * Validate asset data against the schema for the given asset type
     */
    public void validateAssetData(String assetType, Map<String, Object> data) {
        logger.debug("Validating asset data for type: {}", assetType);

        if (data == null || data.isEmpty()) {
            logger.debug("No data to validate for asset type: {}", assetType);
            return;
        }

        AssetSchema schema = getSchemaByType(assetType);
        if (schema == null) {
            logger.warn("No schema found for asset type: {}, skipping validation", assetType);
            return;
        }

        List<AssetSchema.FieldDefinition> fields = schema.getFields();
        if (fields == null || fields.isEmpty()) {
            logger.debug("No field definitions in schema for asset type: {}", assetType);
            return;
        }

        // Validate each field definition
        for (AssetSchema.FieldDefinition field : fields) {
            if ("data".equals(field.getSection())) {
                validateField(field, data.get(field.getName()), assetType);
            }
        }

        logger.debug("Asset data validation completed successfully for type: {}", assetType);
    }

    /**
     * Get schema by asset type (cached)
     */
    @Cacheable(value = "asset-schemas", key = "#assetType")
    public AssetSchema getSchemaByType(String assetType) {
        return schemaRepository.findByAssetType(assetType.toLowerCase()).orElse(null);
    }

    /**
     * Validate individual field
     */
    private void validateField(AssetSchema.FieldDefinition field, Object value, String assetType) {
        String fieldName = field.getName();
        boolean isRequired = field.getRequired() != null && field.getRequired();

        // Check required fields
        if (isRequired && (value == null || (value instanceof String && ((String) value).trim().isEmpty()))) {
            throw new ValidationException(
                String.format("Required field '%s' is missing or empty for asset type '%s'", fieldName, assetType));
        }

        // Skip validation if value is null/empty and field is not required
        if (value == null || (value instanceof String && ((String) value).trim().isEmpty())) {
            return;
        }

        // Type validation
        validateFieldType(field, value, assetType);

        // Validation rules
        if (field.getValidation() != null) {
            validateFieldRules(field, value, assetType);
        }

        // Options validation (for select/multiselect fields)
        if (field.getOptions() != null && !field.getOptions().isEmpty()) {
            validateFieldOptions(field, value, assetType);
        }
    }

    /**
     * Validate field type
     */
    private void validateFieldType(AssetSchema.FieldDefinition field, Object value, String assetType) {
        String fieldName = field.getName();
        String fieldType = field.getType();

        if (fieldType == null) {
            return; // No type constraint
        }

        boolean isValid = switch (fieldType.toLowerCase()) {
            case "string", "text" -> value instanceof String;
            case "number", "integer" -> value instanceof Number;
            case "boolean" -> value instanceof Boolean;
            case "date" -> value instanceof String; // Date strings are validated separately
            case "select" -> value instanceof String;
            case "multiselect" -> value instanceof List || value instanceof String;
            default -> true; // Unknown types are allowed
        };

        if (!isValid) {
            throw new ValidationException(
                String.format("Field '%s' has invalid type. Expected: %s, Got: %s for asset type '%s'",
                             fieldName, fieldType, value.getClass().getSimpleName(), assetType));
        }
    }

    /**
     * Validate field against validation rules
     */
    private void validateFieldRules(AssetSchema.FieldDefinition field, Object value, String assetType) {
        String fieldName = field.getName();
        AssetSchema.ValidationRules rules = field.getValidation();

        // String validations
        if (value instanceof String stringValue) {
            // Pattern validation
            if (rules.getPattern() != null && !rules.getPattern().trim().isEmpty()) {
                try {
                    Pattern pattern = Pattern.compile(rules.getPattern());
                    if (!pattern.matcher(stringValue).matches()) {
                        throw new ValidationException(
                            String.format("Field '%s' does not match required pattern '%s' for asset type '%s'",
                                         fieldName, rules.getPattern(), assetType));
                    }
                } catch (Exception e) {
                    logger.warn("Invalid regex pattern for field {}: {}", fieldName, rules.getPattern());
                }
            }

            // Length validations
            if (rules.getMinLength() != null && stringValue.length() < rules.getMinLength()) {
                throw new ValidationException(
                    String.format("Field '%s' is too short. Minimum length: %d, Current length: %d for asset type '%s'",
                                 fieldName, rules.getMinLength(), stringValue.length(), assetType));
            }

            if (rules.getMaxLength() != null && stringValue.length() > rules.getMaxLength()) {
                throw new ValidationException(
                    String.format("Field '%s' is too long. Maximum length: %d, Current length: %d for asset type '%s'",
                                 fieldName, rules.getMaxLength(), stringValue.length(), assetType));
            }
        }

        // Numeric validations
        if (value instanceof Number numberValue) {
            double numValue = numberValue.doubleValue();

            if (rules.getMin() != null && numValue < rules.getMin().doubleValue()) {
                throw new ValidationException(
                    String.format("Field '%s' is below minimum value. Minimum: %s, Current: %s for asset type '%s'",
                                 fieldName, rules.getMin(), numValue, assetType));
            }

            if (rules.getMax() != null && numValue > rules.getMax().doubleValue()) {
                throw new ValidationException(
                    String.format("Field '%s' exceeds maximum value. Maximum: %s, Current: %s for asset type '%s'",
                                 fieldName, rules.getMax(), numValue, assetType));
            }
        }
    }

    /**
     * Validate field against allowed options
     */
    @SuppressWarnings("unchecked")
    private void validateFieldOptions(AssetSchema.FieldDefinition field, Object value, String assetType) {
        String fieldName = field.getName();
        List<String> allowedOptions = field.getOptions();

        if ("multiselect".equals(field.getType()) && value instanceof List) {
            List<String> selectedValues = (List<String>) value;
            for (String selectedValue : selectedValues) {
                if (!allowedOptions.contains(selectedValue)) {
                    throw new ValidationException(
                        String.format("Field '%s' contains invalid option '%s'. Allowed options: %s for asset type '%s'",
                                     fieldName, selectedValue, allowedOptions, assetType));
                }
            }
        } else if (value instanceof String stringValue) {
            if (!allowedOptions.contains(stringValue)) {
                throw new ValidationException(
                    String.format("Field '%s' has invalid option '%s'. Allowed options: %s for asset type '%s'",
                                 fieldName, stringValue, allowedOptions, assetType));
            }
        }
    }

    /**
     * Validate that all required fields are present
     */
    public void validateRequiredFields(String assetType, Map<String, Object> data) {
        AssetSchema schema = getSchemaByType(assetType);
        if (schema == null || schema.getFields() == null) {
            return;
        }

        for (AssetSchema.FieldDefinition field : schema.getFields()) {
            if ("data".equals(field.getSection()) && 
                field.getRequired() != null && field.getRequired()) {
                
                Object value = data != null ? data.get(field.getName()) : null;
                if (value == null || (value instanceof String && ((String) value).trim().isEmpty())) {
                    throw new ValidationException(
                        String.format("Required field '%s' is missing for asset type '%s'",
                                     field.getName(), assetType));
                }
            }
        }
    }

    /**
     * Get field definition for a specific field in an asset type
     */
    public AssetSchema.FieldDefinition getFieldDefinition(String assetType, String fieldName) {
        AssetSchema schema = getSchemaByType(assetType);
        if (schema == null || schema.getFields() == null) {
            return null;
        }

        return schema.getFields().stream()
                .filter(field -> fieldName.equals(field.getName()))
                .findFirst()
                .orElse(null);
    }

    /**
     * Check if a field is required for an asset type
     */
    public boolean isFieldRequired(String assetType, String fieldName) {
        AssetSchema.FieldDefinition field = getFieldDefinition(assetType, fieldName);
        return field != null && field.getRequired() != null && field.getRequired();
    }

    /**
     * Get all field names for an asset type
     */
    public List<String> getFieldNames(String assetType) {
        AssetSchema schema = getSchemaByType(assetType);
        if (schema == null || schema.getFields() == null) {
            return List.of();
        }

        return schema.getFields().stream()
                .map(AssetSchema.FieldDefinition::getName)
                .toList();
    }
}