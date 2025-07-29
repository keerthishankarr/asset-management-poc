package com.siemens.asset.management.service;

import com.siemens.asset.management.exception.ValidationException;
import com.siemens.asset.management.model.entity.AssetSchema;
import com.siemens.asset.management.repository.AssetSchemaRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Nested;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.Arrays;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.Mockito.*;

/**
 * Comprehensive unit tests for SchemaValidationService
 */
@ExtendWith(MockitoExtension.class)
class SchemaValidationServiceTest {

    @Mock
    private AssetSchemaRepository schemaRepository;

    @InjectMocks
    private SchemaValidationService schemaValidationService;

    private AssetSchema customerSchema;
    private AssetSchema vehicleSchema;

    @BeforeEach
    void setUp() {
        // Create customer schema for testing
        customerSchema = new AssetSchema();
        customerSchema.setAssetType("customer");
        
        AssetSchema.FieldDefinition emailField = new AssetSchema.FieldDefinition();
        emailField.setName("email");
        emailField.setType("string");
        emailField.setSection("data");
        emailField.setRequired(true);
        
        AssetSchema.ValidationRules emailRules = new AssetSchema.ValidationRules();
        emailRules.setPattern("^[\\w-\\.]+@([\\w-]+\\.)+[\\w-]{2,4}$");
        emailRules.setMinLength(5);
        emailRules.setMaxLength(100);
        emailField.setValidation(emailRules);

        AssetSchema.FieldDefinition countryField = new AssetSchema.FieldDefinition();
        countryField.setName("country");
        countryField.setType("select");
        countryField.setSection("data");
        countryField.setRequired(false);
        countryField.setOptions(Arrays.asList("USA", "Canada", "UK", "Germany"));

        AssetSchema.FieldDefinition idField = new AssetSchema.FieldDefinition();
        idField.setName("id");
        idField.setType("string");
        idField.setSection("data");
        idField.setRequired(true);

        customerSchema.setFields(Arrays.asList(emailField, countryField, idField));

        // Create vehicle schema for testing
        vehicleSchema = new AssetSchema();
        vehicleSchema.setAssetType("vehicle");
        
        AssetSchema.FieldDefinition vinField = new AssetSchema.FieldDefinition();
        vinField.setName("vin");
        vinField.setType("string");
        vinField.setSection("data");
        vinField.setRequired(true);
        
        AssetSchema.ValidationRules vinRules = new AssetSchema.ValidationRules();
        vinRules.setMinLength(17);
        vinRules.setMaxLength(17);
        vinField.setValidation(vinRules);

        AssetSchema.FieldDefinition yearField = new AssetSchema.FieldDefinition();
        yearField.setName("year");
        yearField.setType("number");
        yearField.setSection("data");
        yearField.setRequired(true);
        
        AssetSchema.ValidationRules yearRules = new AssetSchema.ValidationRules();
        yearRules.setMin(1900);
        yearRules.setMax(2030);
        yearField.setValidation(yearRules);

        AssetSchema.FieldDefinition colorsField = new AssetSchema.FieldDefinition();
        colorsField.setName("colors");
        colorsField.setType("multiselect");
        colorsField.setSection("data");
        colorsField.setRequired(false);
        colorsField.setOptions(Arrays.asList("Red", "Blue", "Green", "Black", "White"));

        vehicleSchema.setFields(Arrays.asList(vinField, yearField, colorsField));
    }

    @Nested
    @DisplayName("validateAssetData Tests")
    class ValidateAssetDataTests {

        @Test
        @DisplayName("Should pass validation with valid customer data")
        void validateAssetData_ValidCustomerData_ShouldPass() {
            // Given
            when(schemaRepository.findByAssetType("customer")).thenReturn(Optional.of(customerSchema));
            
            Map<String, Object> validData = new HashMap<>();
            validData.put("email", "test@example.com");
            validData.put("country", "USA");
            validData.put("id", "CUST-001");

            // When & Then
            assertDoesNotThrow(() -> schemaValidationService.validateAssetData("customer", validData));
            verify(schemaRepository).findByAssetType("customer");
        }

        @Test
        @DisplayName("Should throw exception for missing required field")
        void validateAssetData_MissingRequiredField_ShouldThrowException() {
            // Given
            when(schemaRepository.findByAssetType("customer")).thenReturn(Optional.of(customerSchema));
            
            Map<String, Object> invalidData = new HashMap<>();
            invalidData.put("country", "USA");
            // Missing required 'email' and 'id' fields

            // When & Then
            ValidationException exception = assertThrows(ValidationException.class, 
                () -> schemaValidationService.validateAssetData("customer", invalidData));
            
            assertTrue(exception.getMessage().contains("Required field"));
            assertTrue(exception.getMessage().contains("email") || exception.getMessage().contains("id"));
        }

        @Test
        @DisplayName("Should handle null data gracefully")
        void validateAssetData_NullData_ShouldReturnEarly() {
            // When & Then
            assertDoesNotThrow(() -> schemaValidationService.validateAssetData("customer", null));
            verify(schemaRepository, never()).findByAssetType(anyString());
        }

        @Test
        @DisplayName("Should handle empty data gracefully")
        void validateAssetData_EmptyData_ShouldReturnEarly() {
            // When & Then
            assertDoesNotThrow(() -> schemaValidationService.validateAssetData("customer", new HashMap<>()));
            verify(schemaRepository, never()).findByAssetType(anyString());
        }

        @Test
        @DisplayName("Should handle missing schema gracefully")
        void validateAssetData_MissingSchema_ShouldReturnEarly() {
            // Given
            when(schemaRepository.findByAssetType("unknown")).thenReturn(Optional.empty());
            
            Map<String, Object> data = Map.of("field", "value");

            // When & Then
            assertDoesNotThrow(() -> schemaValidationService.validateAssetData("unknown", data));
            verify(schemaRepository).findByAssetType("unknown");
        }

        @Test
        @DisplayName("Should handle schema with no fields")
        void validateAssetData_SchemaWithNoFields_ShouldReturnEarly() {
            // Given
            AssetSchema emptySchema = new AssetSchema();
            emptySchema.setAssetType("empty");
            emptySchema.setFields(null);
            
            when(schemaRepository.findByAssetType("empty")).thenReturn(Optional.of(emptySchema));
            
            Map<String, Object> data = Map.of("field", "value");

            // When & Then
            assertDoesNotThrow(() -> schemaValidationService.validateAssetData("empty", data));
        }
    }

    @Nested
    @DisplayName("Field Type Validation Tests")
    class FieldTypeValidationTests {

        @Test
        @DisplayName("Should validate string type correctly")
        void validateFieldType_StringType_ShouldPass() {
            // Given
            when(schemaRepository.findByAssetType("customer")).thenReturn(Optional.of(customerSchema));
            
            Map<String, Object> data = Map.of(
                "email", "test@example.com",
                "id", "CUST-001"
            );

            // When & Then
            assertDoesNotThrow(() -> schemaValidationService.validateAssetData("customer", data));
        }

        @Test
        @DisplayName("Should validate number type correctly")
        void validateFieldType_NumberType_ShouldPass() {
            // Given
            when(schemaRepository.findByAssetType("vehicle")).thenReturn(Optional.of(vehicleSchema));
            
            Map<String, Object> data = Map.of(
                "vin", "1HGCM82633A123456",
                "year", 2020
            );

            // When & Then
            assertDoesNotThrow(() -> schemaValidationService.validateAssetData("vehicle", data));
        }

        @Test
        @DisplayName("Should throw exception for invalid type")
        void validateFieldType_InvalidType_ShouldThrowException() {
            // Given
            when(schemaRepository.findByAssetType("vehicle")).thenReturn(Optional.of(vehicleSchema));
            
            Map<String, Object> data = Map.of(
                "vin", "1HGCM82633A123456",
                "year", "not-a-number" // Should be number
            );

            // When & Then
            ValidationException exception = assertThrows(ValidationException.class,
                () -> schemaValidationService.validateAssetData("vehicle", data));
            
            assertTrue(exception.getMessage().contains("invalid type"));
            assertTrue(exception.getMessage().contains("year"));
        }

        @Test
        @DisplayName("Should validate multiselect type with list")
        void validateFieldType_MultiselectWithList_ShouldPass() {
            // Given
            when(schemaRepository.findByAssetType("vehicle")).thenReturn(Optional.of(vehicleSchema));
            
            Map<String, Object> data = Map.of(
                "vin", "1HGCM82633A123456",
                "year", 2020,
                "colors", Arrays.asList("Red", "Blue")
            );

            // When & Then
            assertDoesNotThrow(() -> schemaValidationService.validateAssetData("vehicle", data));
        }
    }

    @Nested
    @DisplayName("Validation Rules Tests")
    class ValidationRulesTests {

        @Test
        @DisplayName("Should validate pattern correctly")
        void validateFieldRules_ValidPattern_ShouldPass() {
            // Given
            when(schemaRepository.findByAssetType("customer")).thenReturn(Optional.of(customerSchema));
            
            Map<String, Object> data = Map.of(
                "email", "user@domain.com",
                "id", "CUST-001"
            );

            // When & Then
            assertDoesNotThrow(() -> schemaValidationService.validateAssetData("customer", data));
        }

        @Test
        @DisplayName("Should handle pattern validation gracefully when regex is invalid")  
        void validateFieldRules_InvalidRegexPattern_ShouldSkipValidation() {
            // Given - Schema with invalid regex pattern that should be caught and logged
            AssetSchema schemaWithInvalidRegex = new AssetSchema();
            schemaWithInvalidRegex.setAssetType("customer");
            
            AssetSchema.FieldDefinition codeField = new AssetSchema.FieldDefinition();
            codeField.setName("code");
            codeField.setType("string");
            codeField.setSection("data");
            codeField.setRequired(true);
            
            AssetSchema.ValidationRules codeRules = new AssetSchema.ValidationRules();
            codeRules.setPattern("[invalid-regex"); // Invalid regex pattern
            codeField.setValidation(codeRules);

            AssetSchema.FieldDefinition idField = new AssetSchema.FieldDefinition();
            idField.setName("id");
            idField.setType("string");
            idField.setSection("data");
            idField.setRequired(true);

            schemaWithInvalidRegex.setFields(Arrays.asList(codeField, idField));
            
            when(schemaRepository.findByAssetType("customer")).thenReturn(Optional.of(schemaWithInvalidRegex));
            
            Map<String, Object> data = Map.of(
                "code", "any-value", // Should pass because invalid regex is ignored
                "id", "CUST-001"
            );

            // When & Then - Should not throw exception, invalid regex should be logged and ignored
            assertDoesNotThrow(() -> schemaValidationService.validateAssetData("customer", data));
        }

        @Test
        @DisplayName("Should validate string length correctly")
        void validateFieldRules_ValidLength_ShouldPass() {
            // Given
            when(schemaRepository.findByAssetType("vehicle")).thenReturn(Optional.of(vehicleSchema));
            
            Map<String, Object> data = Map.of(
                "vin", "1HGCM82633A123456", // Exactly 17 characters
                "year", 2020
            );

            // When & Then
            assertDoesNotThrow(() -> schemaValidationService.validateAssetData("vehicle", data));
        }

        @Test
        @DisplayName("Should throw exception for string too short")
        void validateFieldRules_StringTooShort_ShouldThrowException() {
            // Given
            when(schemaRepository.findByAssetType("vehicle")).thenReturn(Optional.of(vehicleSchema));
            
            Map<String, Object> data = Map.of(
                "vin", "SHORT", // Less than 17 characters
                "year", 2020
            );

            // When & Then
            ValidationException exception = assertThrows(ValidationException.class,
                () -> schemaValidationService.validateAssetData("vehicle", data));
            
            assertTrue(exception.getMessage().contains("too short"));
        }

        @Test
        @DisplayName("Should validate numeric range correctly")
        void validateFieldRules_ValidNumericRange_ShouldPass() {
            // Given
            when(schemaRepository.findByAssetType("vehicle")).thenReturn(Optional.of(vehicleSchema));
            
            Map<String, Object> data = Map.of(
                "vin", "1HGCM82633A123456",
                "year", 2020 // Within 1900-2030 range
            );

            // When & Then
            assertDoesNotThrow(() -> schemaValidationService.validateAssetData("vehicle", data));
        }

        @Test
        @DisplayName("Should throw exception for number below minimum")
        void validateFieldRules_NumberBelowMinimum_ShouldThrowException() {
            // Given
            when(schemaRepository.findByAssetType("vehicle")).thenReturn(Optional.of(vehicleSchema));
            
            Map<String, Object> data = Map.of(
                "vin", "1HGCM82633A123456",
                "year", 1800 // Below minimum of 1900
            );

            // When & Then
            ValidationException exception = assertThrows(ValidationException.class,
                () -> schemaValidationService.validateAssetData("vehicle", data));
            
            assertTrue(exception.getMessage().contains("below minimum value"));
        }

        @Test
        @DisplayName("Should throw exception for number above maximum")
        void validateFieldRules_NumberAboveMaximum_ShouldThrowException() {
            // Given
            when(schemaRepository.findByAssetType("vehicle")).thenReturn(Optional.of(vehicleSchema));
            
            Map<String, Object> data = Map.of(
                "vin", "1HGCM82633A123456",
                "year", 2050 // Above maximum of 2030
            );

            // When & Then
            ValidationException exception = assertThrows(ValidationException.class,
                () -> schemaValidationService.validateAssetData("vehicle", data));
            
            assertTrue(exception.getMessage().contains("exceeds maximum value"));
        }
    }

    @Nested
    @DisplayName("Options Validation Tests")
    class OptionsValidationTests {

        @Test
        @DisplayName("Should validate select option correctly")
        void validateFieldOptions_ValidSelectOption_ShouldPass() {
            // Given
            when(schemaRepository.findByAssetType("customer")).thenReturn(Optional.of(customerSchema));
            
            Map<String, Object> data = Map.of(
                "email", "test@example.com",
                "country", "USA", // Valid option
                "id", "CUST-001"
            );

            // When & Then
            assertDoesNotThrow(() -> schemaValidationService.validateAssetData("customer", data));
        }

        @Test
        @DisplayName("Should throw exception for invalid select option")
        void validateFieldOptions_InvalidSelectOption_ShouldThrowException() {
            // Given
            when(schemaRepository.findByAssetType("customer")).thenReturn(Optional.of(customerSchema));
            
            Map<String, Object> data = Map.of(
                "email", "test@example.com",
                "country", "Australia", // Not in allowed options
                "id", "CUST-001"
            );

            // When & Then
            ValidationException exception = assertThrows(ValidationException.class,
                () -> schemaValidationService.validateAssetData("customer", data));
            
            assertTrue(exception.getMessage().contains("invalid option"));
            assertTrue(exception.getMessage().contains("Australia"));
        }

        @Test
        @DisplayName("Should validate multiselect options correctly")
        void validateFieldOptions_ValidMultiselectOptions_ShouldPass() {
            // Given
            when(schemaRepository.findByAssetType("vehicle")).thenReturn(Optional.of(vehicleSchema));
            
            Map<String, Object> data = Map.of(
                "vin", "1HGCM82633A123456",
                "year", 2020,
                "colors", Arrays.asList("Red", "Blue") // Valid options
            );

            // When & Then
            assertDoesNotThrow(() -> schemaValidationService.validateAssetData("vehicle", data));
        }

        @Test
        @DisplayName("Should throw exception for invalid multiselect option")
        void validateFieldOptions_InvalidMultiselectOption_ShouldThrowException() {
            // Given
            when(schemaRepository.findByAssetType("vehicle")).thenReturn(Optional.of(vehicleSchema));
            
            Map<String, Object> data = Map.of(
                "vin", "1HGCM82633A123456",
                "year", 2020,
                "colors", Arrays.asList("Red", "Purple") // Purple not in allowed options
            );

            // When & Then
            ValidationException exception = assertThrows(ValidationException.class,
                () -> schemaValidationService.validateAssetData("vehicle", data));
            
            assertTrue(exception.getMessage().contains("invalid option"));
            assertTrue(exception.getMessage().contains("Purple"));
        }
    }

    @Nested
    @DisplayName("Utility Methods Tests")
    class UtilityMethodsTests {

        @Test
        @DisplayName("Should get schema by type with caching")
        void getSchemaByType_ValidType_ShouldReturnSchema() {
            // Given
            when(schemaRepository.findByAssetType("customer")).thenReturn(Optional.of(customerSchema));

            // When
            AssetSchema result = schemaValidationService.getSchemaByType("customer");

            // Then
            assertNotNull(result);
            assertEquals("customer", result.getAssetType());
            verify(schemaRepository).findByAssetType("customer");
        }

        @Test
        @DisplayName("Should return null for non-existent schema type")
        void getSchemaByType_NonExistentType_ShouldReturnNull() {
            // Given
            when(schemaRepository.findByAssetType("nonexistent")).thenReturn(Optional.empty());

            // When
            AssetSchema result = schemaValidationService.getSchemaByType("nonexistent");

            // Then
            assertNull(result);
        }

        @Test
        @DisplayName("Should validate required fields correctly")
        void validateRequiredFields_AllRequiredPresent_ShouldPass() {
            // Given
            when(schemaRepository.findByAssetType("customer")).thenReturn(Optional.of(customerSchema));
            
            Map<String, Object> data = Map.of(
                "email", "test@example.com",
                "id", "CUST-001"
            );

            // When & Then
            assertDoesNotThrow(() -> schemaValidationService.validateRequiredFields("customer", data));
        }

        @Test
        @DisplayName("Should throw exception when required field is missing")
        void validateRequiredFields_MissingRequiredField_ShouldThrowException() {
            // Given
            when(schemaRepository.findByAssetType("customer")).thenReturn(Optional.of(customerSchema));
            
            Map<String, Object> data = Map.of(
                "email", "test@example.com"
                // Missing required 'id' field
            );

            // When & Then
            ValidationException exception = assertThrows(ValidationException.class,
                () -> schemaValidationService.validateRequiredFields("customer", data));
            
            assertTrue(exception.getMessage().contains("Required field"));
            assertTrue(exception.getMessage().contains("id"));
        }

        @Test
        @DisplayName("Should get field definition correctly")
        void getFieldDefinition_ExistingField_ShouldReturnDefinition() {
            // Given
            when(schemaRepository.findByAssetType("customer")).thenReturn(Optional.of(customerSchema));

            // When
            AssetSchema.FieldDefinition result = schemaValidationService.getFieldDefinition("customer", "email");

            // Then
            assertNotNull(result);
            assertEquals("email", result.getName());
            assertEquals("string", result.getType());
            assertTrue(result.getRequired());
        }

        @Test
        @DisplayName("Should return null for non-existent field")
        void getFieldDefinition_NonExistentField_ShouldReturnNull() {
            // Given
            when(schemaRepository.findByAssetType("customer")).thenReturn(Optional.of(customerSchema));

            // When
            AssetSchema.FieldDefinition result = schemaValidationService.getFieldDefinition("customer", "nonexistent");

            // Then
            assertNull(result);
        }

        @Test
        @DisplayName("Should check field requirement correctly")
        void isFieldRequired_RequiredField_ShouldReturnTrue() {
            // Given
            when(schemaRepository.findByAssetType("customer")).thenReturn(Optional.of(customerSchema));

            // When
            boolean result = schemaValidationService.isFieldRequired("customer", "email");

            // Then
            assertTrue(result);
        }

        @Test
        @DisplayName("Should check field requirement correctly for optional field")
        void isFieldRequired_OptionalField_ShouldReturnFalse() {
            // Given
            when(schemaRepository.findByAssetType("customer")).thenReturn(Optional.of(customerSchema));

            // When
            boolean result = schemaValidationService.isFieldRequired("customer", "country");

            // Then
            assertFalse(result);
        }

        @Test
        @DisplayName("Should get all field names correctly")
        void getFieldNames_ValidSchema_ShouldReturnFieldNames() {
            // Given
            when(schemaRepository.findByAssetType("customer")).thenReturn(Optional.of(customerSchema));

            // When
            List<String> result = schemaValidationService.getFieldNames("customer");

            // Then
            assertNotNull(result);
            assertEquals(3, result.size());
            assertTrue(result.contains("email"));
            assertTrue(result.contains("country"));
            assertTrue(result.contains("id"));
        }

        @Test
        @DisplayName("Should return empty list for non-existent schema")
        void getFieldNames_NonExistentSchema_ShouldReturnEmptyList() {
            // Given
            when(schemaRepository.findByAssetType("nonexistent")).thenReturn(Optional.empty());

            // When
            List<String> result = schemaValidationService.getFieldNames("nonexistent");

            // Then
            assertNotNull(result);
            assertTrue(result.isEmpty());
        }
    }

    @Nested
    @DisplayName("Edge Cases Tests")
    class EdgeCasesTests {

        @Test
        @DisplayName("Should handle invalid regex pattern gracefully")
        void validateFieldRules_InvalidRegexPattern_ShouldLogWarning() {
            // Given
            AssetSchema schemaWithInvalidRegex = new AssetSchema();
            schemaWithInvalidRegex.setAssetType("test");
            
            AssetSchema.FieldDefinition field = new AssetSchema.FieldDefinition();
            field.setName("testField");
            field.setType("string");
            field.setSection("data");
            field.setRequired(false);
            
            AssetSchema.ValidationRules rules = new AssetSchema.ValidationRules();
            rules.setPattern("[invalid-regex"); // Invalid regex pattern
            field.setValidation(rules);
            
            schemaWithInvalidRegex.setFields(Arrays.asList(field));
            
            when(schemaRepository.findByAssetType("test")).thenReturn(Optional.of(schemaWithInvalidRegex));
            
            Map<String, Object> data = Map.of("testField", "some-value");

            // When & Then - Should not throw exception, should log warning instead
            assertDoesNotThrow(() -> schemaValidationService.validateAssetData("test", data));
        }

        @Test
        @DisplayName("Should handle empty string values for optional fields")
        void validateField_EmptyStringOptionalField_ShouldSkipValidation() {
            // Given
            when(schemaRepository.findByAssetType("customer")).thenReturn(Optional.of(customerSchema));
            
            Map<String, Object> data = Map.of(
                "email", "test@example.com",
                "country", "", // Empty string for optional field
                "id", "CUST-001"
            );

            // When & Then
            assertDoesNotThrow(() -> schemaValidationService.validateAssetData("customer", data));
        }

        @Test
        @DisplayName("Should handle whitespace-only values for required fields")
        void validateField_WhitespaceOnlyRequiredField_ShouldThrowException() {
            // Given
            when(schemaRepository.findByAssetType("customer")).thenReturn(Optional.of(customerSchema));
            
            Map<String, Object> data = Map.of(
                "email", "   ", // Whitespace only for required field
                "id", "CUST-001"
            );

            // When & Then
            ValidationException exception = assertThrows(ValidationException.class,
                () -> schemaValidationService.validateAssetData("customer", data));
            
            assertTrue(exception.getMessage().contains("Required field"));
            assertTrue(exception.getMessage().contains("email"));
        }
    }
}