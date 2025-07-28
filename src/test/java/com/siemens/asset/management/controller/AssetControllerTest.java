package com.siemens.asset.management.controller;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.siemens.asset.management.model.dto.*;
import com.siemens.asset.management.service.AssetManagementService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.Pageable;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;

import java.time.LocalDateTime;
import java.util.Arrays;
import java.util.List;
import java.util.Map;

import static org.hamcrest.Matchers.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

/**
 * Unit tests for AssetController
 */
@WebMvcTest(AssetController.class)
class AssetControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @MockBean
    private AssetManagementService assetManagementService;

    @Autowired
    private ObjectMapper objectMapper;

    private AssetResponse sampleAssetResponse;
    private CreateAssetRequest createRequest;
    private UpdateAssetRequest updateRequest;

    @BeforeEach
    void setUp() {
        sampleAssetResponse = AssetResponse.builder()
                .assetId("test-asset-id")
                .categoryName("customer")
                .name("Test Customer")
                .data(Map.of("id", "CUST-001", "email", "test@example.com"))
                .createdOn(LocalDateTime.now())
                .isDeleted(false)
                .build();

        createRequest = CreateAssetRequest.builder()
                .categoryName("customer")
                .name("Test Customer")
                .data(Map.of("id", "CUST-001", "email", "test@example.com"))
                .build();

        updateRequest = UpdateAssetRequest.builder()
                .name("Updated Customer")
                .updateDataField("email", "updated@example.com")
                .build();
    }

    @Test
    void createAsset_ValidRequest_ReturnsCreated() throws Exception {
        // Given
        when(assetManagementService.createAsset(any(CreateAssetRequest.class)))
                .thenReturn(sampleAssetResponse);

        // When & Then
        mockMvc.perform(post("/api/v1/assets")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(createRequest)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.assetId", is("test-asset-id")))
                .andExpect(jsonPath("$.categoryName", is("customer")))
                .andExpect(jsonPath("$.name", is("Test Customer")));

        verify(assetManagementService).createAsset(any(CreateAssetRequest.class));
    }

    @Test
    void createAsset_InvalidRequest_ReturnsBadRequest() throws Exception {
        // Given - Request without required fields
        CreateAssetRequest invalidRequest = new CreateAssetRequest();

        // When & Then
        mockMvc.perform(post("/api/v1/assets")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(invalidRequest)))
                .andExpect(status().isBadRequest());
    }

    @Test
    void getAsset_ExistingAsset_ReturnsAsset() throws Exception {
        // Given
        String assetId = "test-asset-id";
        when(assetManagementService.getAsset(assetId)).thenReturn(sampleAssetResponse);

        // When & Then
        mockMvc.perform(get("/api/v1/assets/{assetId}", assetId))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.assetId", is(assetId)))
                .andExpect(jsonPath("$.name", is("Test Customer")));

        verify(assetManagementService).getAsset(assetId);
    }

    @Test
    void updateAsset_ValidRequest_ReturnsUpdatedAsset() throws Exception {
        // Given
        String assetId = "test-asset-id";
        AssetResponse updatedResponse = AssetResponse.builder()
                .assetId(assetId)
                .categoryName("customer")
                .name("Updated Customer")
                .build();

        when(assetManagementService.updateAsset(eq(assetId), any(UpdateAssetRequest.class)))
                .thenReturn(updatedResponse);

        // When & Then
        mockMvc.perform(put("/api/v1/assets/{assetId}", assetId)
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(updateRequest)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.name", is("Updated Customer")));

        verify(assetManagementService).updateAsset(eq(assetId), any(UpdateAssetRequest.class));
    }

    @Test
    void deleteAsset_ExistingAsset_ReturnsNoContent() throws Exception {
        // Given
        String assetId = "test-asset-id";
        doNothing().when(assetManagementService).deleteAsset(assetId);

        // When & Then
        mockMvc.perform(delete("/api/v1/assets/{assetId}", assetId))
                .andExpect(status().isNoContent());

        verify(assetManagementService).deleteAsset(assetId);
    }

    @Test
    void getAssetHierarchy_ValidRequest_ReturnsHierarchy() throws Exception {
        // Given
        List<AssetResponse> hierarchy = Arrays.asList(sampleAssetResponse);
        when(assetManagementService.getAssetHierarchy(null, null)).thenReturn(hierarchy);

        // When & Then
        mockMvc.perform(get("/api/v1/assets/hierarchy"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(1)))
                .andExpect(jsonPath("$[0].assetId", is("test-asset-id")));

        verify(assetManagementService).getAssetHierarchy(null, null);
    }

    @Test
    void getAssetHierarchy_WithParameters_ReturnsFilteredHierarchy() throws Exception {
        // Given
        String parentAssetId = "parent-id";
        Integer maxDepth = 3;
        List<AssetResponse> hierarchy = Arrays.asList(sampleAssetResponse);
        when(assetManagementService.getAssetHierarchy(parentAssetId, maxDepth)).thenReturn(hierarchy);

        // When & Then
        mockMvc.perform(get("/api/v1/assets/hierarchy")
                .param("parentAssetId", parentAssetId)
                .param("maxDepth", "3"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(1)));

        verify(assetManagementService).getAssetHierarchy(parentAssetId, maxDepth);
    }

    @Test
    void getAssetChildren_ValidParent_ReturnsChildren() throws Exception {
        // Given
        String parentAssetId = "parent-id";
        List<AssetResponse> children = Arrays.asList(sampleAssetResponse);
        when(assetManagementService.getAssetChildren(parentAssetId)).thenReturn(children);

        // When & Then
        mockMvc.perform(get("/api/v1/assets/{assetId}/children", parentAssetId))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(1)));

        verify(assetManagementService).getAssetChildren(parentAssetId);
    }

    @Test
    void searchAssets_WithCriteria_ReturnsPagedResults() throws Exception {
        // Given
        Page<AssetResponse> page = new PageImpl<>(Arrays.asList(sampleAssetResponse));
        when(assetManagementService.searchAssets(any(AssetSearchCriteria.class), any(Pageable.class)))
                .thenReturn(page);

        // When & Then
        mockMvc.perform(get("/api/v1/assets/search")
                .param("categoryName", "customer")
                .param("name", "Test")
                .param("size", "10"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.content", hasSize(1)))
                .andExpect(jsonPath("$.totalElements", is(1)));

        verify(assetManagementService).searchAssets(any(AssetSearchCriteria.class), any(Pageable.class));
    }

    @Test
    void getAllCategories_ReturnsAllCategories() throws Exception {
        // Given
        List<String> categories = Arrays.asList("customer", "depot", "location", "chargepoint");
        when(assetManagementService.getAllCategories()).thenReturn(categories);

        // When & Then
        mockMvc.perform(get("/api/v1/assets/categories"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(4)))
                .andExpect(jsonPath("$", hasItem("customer")))
                .andExpect(jsonPath("$", hasItem("depot")));

        verify(assetManagementService).getAllCategories();
    }

    @Test
    void getHierarchyStatistics_ReturnsStatistics() throws Exception {
        // Given
        Map<String, Long> stats = Map.of("customer", 5L, "depot", 10L);
        when(assetManagementService.getHierarchyStatistics(null)).thenReturn(stats);

        // When & Then
        mockMvc.perform(get("/api/v1/assets/statistics"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.customer", is(5)))
                .andExpect(jsonPath("$.depot", is(10)));

        verify(assetManagementService).getHierarchyStatistics(null);
    }

    @Test
    void moveAsset_ValidMove_ReturnsUpdatedAsset() throws Exception {
        // Given
        String assetId = "test-asset-id";
        String newParentId = "new-parent-id";
        AssetResponse movedAsset = AssetResponse.builder()
                .assetId(assetId)
                .parentAssetId(newParentId)
                .name("Moved Asset")
                .build();

        when(assetManagementService.moveAsset(assetId, newParentId)).thenReturn(movedAsset);

        // When & Then
        mockMvc.perform(post("/api/v1/assets/{assetId}/move", assetId)
                .param("newParentAssetId", newParentId))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.assetId", is(assetId)))
                .andExpect(jsonPath("$.parentAssetId", is(newParentId)));

        verify(assetManagementService).moveAsset(assetId, newParentId);
    }

    @Test
    void healthCheck_ReturnsHealthStatus() throws Exception {
        // When & Then
        mockMvc.perform(get("/api/v1/assets/health"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status", is("UP")))
                .andExpect(jsonPath("$.service", is("Asset Management Service")))
                .andExpect(jsonPath("$.timestamp", notNullValue()));
    }
}