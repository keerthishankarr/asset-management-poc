package com.siemens.asset.management.model.enums;

import java.util.Arrays;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

/**
 * Enum defining the asset categories and their hierarchical relationships
 */
public enum AssetCategory {
    CUSTOMER("customer", null, Arrays.asList("depot", "fleet")),
    DEPOT("depot", "customer", Arrays.asList("location")),
    LOCATION("location", "depot", Arrays.asList("chargepoint")),
    CHARGEPOINT("chargepoint", "location", Arrays.asList("evse")),
    EVSE("evse", "chargepoint", Arrays.asList("connector")),
    CONNECTOR("connector", "evse", null),
    FLEET("fleet", "customer", Arrays.asList("vehicle")),
    VEHICLE("vehicle", "fleet", Arrays.asList("rfid")),
    RFID("rfid", "vehicle", null);

    private final String categoryName;
    private final String parentCategory;
    private final List<String> childCategories;

    AssetCategory(String categoryName, String parentCategory, List<String> childCategories) {
        this.categoryName = categoryName;
        this.parentCategory = parentCategory;
        this.childCategories = childCategories;
    }

    public String getCategoryName() {
        return categoryName;
    }

    public String getParentCategory() {
        return parentCategory;
    }

    public List<String> getChildCategories() {
        return childCategories;
    }

    public static AssetCategory fromString(String categoryName) {
        return Arrays.stream(values())
                .filter(category -> category.categoryName.equalsIgnoreCase(categoryName))
                .findFirst()
                .orElseThrow(() -> new IllegalArgumentException("Unknown asset category: " + categoryName));
    }

    public static boolean isValidCategory(String categoryName) {
        return Arrays.stream(values())
                .anyMatch(category -> category.categoryName.equalsIgnoreCase(categoryName));
    }

    public static boolean isValidParentChild(String parentCategory, String childCategory) {
        if (parentCategory == null && childCategory.equalsIgnoreCase("customer")) {
            return true; // Customer is root
        }
        
        try {
            AssetCategory parent = fromString(parentCategory);
            return parent.getChildCategories() != null && 
                   parent.getChildCategories().contains(childCategory.toLowerCase());
        } catch (IllegalArgumentException e) {
            return false;
        }
    }

    public static List<String> getAllCategories() {
        return Arrays.stream(values())
                .map(AssetCategory::getCategoryName)
                .collect(Collectors.toList());
    }

    public static Map<String, List<String>> getHierarchyMap() {
        return Arrays.stream(values())
                .collect(Collectors.toMap(
                    AssetCategory::getCategoryName,
                    category -> category.getChildCategories() != null ? 
                               category.getChildCategories() : 
                               Arrays.asList()
                ));
    }

    public boolean isRoot() {
        return parentCategory == null;
    }

    public boolean isLeaf() {
        return childCategories == null || childCategories.isEmpty();
    }

    public int getHierarchyLevel() {
        switch (this) {
            case CUSTOMER: return 0;
            case DEPOT:
            case FLEET: return 1;
            case LOCATION:
            case VEHICLE: return 2;
            case CHARGEPOINT:
            case RFID: return 3;
            case EVSE: return 4;
            case CONNECTOR: return 5;
            default: return -1;
        }
    }
}