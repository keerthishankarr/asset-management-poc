import { Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';
import { map } from 'rxjs/operators';

import { 
  Asset, 
  AssetTreeNode, 
  AssetCategory, 
  ASSET_HIERARCHY_RULES, 
  CATEGORY_INFO 
} from '../models/asset.model';

@Injectable({ providedIn: 'root' })
export class HierarchyService {

  constructor() {}

  // Tree transformation methods
  transformAssetsToTreeNodes(assets: Asset[]): AssetTreeNode[] {
    const rootAssets = assets.filter(asset => !asset.parentAssetId);
    return rootAssets.map(asset => this.assetToTreeNode(asset, assets, 0));
  }

  private assetToTreeNode(asset: Asset, allAssets: Asset[], level: number): AssetTreeNode {
    const children = allAssets.filter(a => a.parentAssetId === asset.assetId);
    const categoryInfo = CATEGORY_INFO[asset.categoryName as AssetCategory];
    
    return {
      key: asset.assetId,
      title: this.getAssetDisplayTitle(asset),
      icon: categoryInfo?.icon || 'file',
      children: children.map(child => this.assetToTreeNode(child, allAssets, level + 1)),
      isLeaf: children.length === 0,
      expanded: level < 2, // Auto-expand first 2 levels
      selected: false,
      asset: asset,
      level: level
    };
  }

  // Tree operations
  expandNode(node: AssetTreeNode): AssetTreeNode {
    return { ...node, expanded: true };
  }

  collapseNode(node: AssetTreeNode): AssetTreeNode {
    return { ...node, expanded: false };
  }

  selectNode(node: AssetTreeNode): AssetTreeNode {
    return { ...node, selected: true };
  }

  findNodeByAssetId(nodes: AssetTreeNode[], assetId: string): AssetTreeNode | null {
    for (const node of nodes) {
      if (node.key === assetId) {
        return node;
      }
      if (node.children) {
        const found = this.findNodeByAssetId(node.children, assetId);
        if (found) {
          return found;
        }
      }
    }
    return null;
  }

  getNodePath(nodes: AssetTreeNode[], assetId: string, path: AssetTreeNode[] = []): AssetTreeNode[] {
    for (const node of nodes) {
      const currentPath = [...path, node];
      
      if (node.key === assetId) {
        return currentPath;
      }
      
      if (node.children) {
        const found = this.getNodePath(node.children, assetId, currentPath);
        if (found.length > 0) {
          return found;
        }
      }
    }
    return [];
  }

  // Hierarchy validation methods
  canHaveParent(childCategory: AssetCategory, parentCategory: AssetCategory): boolean {
    const rules = ASSET_HIERARCHY_RULES[childCategory];
    return rules.allowedParents.includes(parentCategory);
  }

  canHaveChild(parentCategory: AssetCategory, childCategory: AssetCategory): boolean {
    const rules = ASSET_HIERARCHY_RULES[parentCategory];
    return rules.allowedChildren.includes(childCategory);
  }

  isValidHierarchy(parentAsset: Asset | null, childCategory: AssetCategory): boolean {
    if (!parentAsset) {
      // Check if this category can be a root asset
      const rules = ASSET_HIERARCHY_RULES[childCategory];
      return rules.isRoot;
    }

    return this.canHaveChild(parentAsset.categoryName as AssetCategory, childCategory);
  }

  getAllowedChildCategories(parentCategory: AssetCategory): AssetCategory[] {
    return ASSET_HIERARCHY_RULES[parentCategory].allowedChildren;
  }

  getAllowedParentCategories(childCategory: AssetCategory): AssetCategory[] {
    return ASSET_HIERARCHY_RULES[childCategory].allowedParents;
  }

  getRootCategories(): AssetCategory[] {
    return Object.entries(ASSET_HIERARCHY_RULES)
      .filter(([_, rules]) => rules.isRoot)
      .map(([category, _]) => category as AssetCategory);
  }

  // Display and formatting methods
  getAssetDisplayTitle(asset: Asset): string {
    const categoryInfo = CATEGORY_INFO[asset.categoryName as AssetCategory];
    return `${asset.name} (${categoryInfo?.label || asset.categoryName})`;
  }

  getCategoryIcon(category: AssetCategory): string {
    return CATEGORY_INFO[category]?.icon || 'file';
  }

  getCategoryColor(category: AssetCategory): string {
    return CATEGORY_INFO[category]?.color || '#666666';
  }

  getCategoryLabel(category: AssetCategory): string {
    return CATEGORY_INFO[category]?.label || category;
  }

  getCategoryDescription(category: AssetCategory): string {
    return CATEGORY_INFO[category]?.description || '';
  }

  // Tree filtering and searching
  filterTreeNodes(nodes: AssetTreeNode[], searchText: string): AssetTreeNode[] {
    if (!searchText) {
      return nodes;
    }

    const filteredNodes: AssetTreeNode[] = [];
    
    for (const node of nodes) {
      const nodeMatches = this.nodeMatchesSearch(node, searchText);
      const filteredChildren = node.children ? this.filterTreeNodes(node.children, searchText) : [];
      
      if (nodeMatches || filteredChildren.length > 0) {
        filteredNodes.push({
          ...node,
          children: filteredChildren,
          expanded: filteredChildren.length > 0 || node.expanded
        });
      }
    }
    
    return filteredNodes;
  }

  private nodeMatchesSearch(node: AssetTreeNode, searchText: string): boolean {
    const lowerSearchText = searchText.toLowerCase();
    const asset = node.asset;
    
    // Search in asset name
    if (asset.name.toLowerCase().includes(lowerSearchText)) {
      return true;
    }
    
    // Search in category name
    if (asset.categoryName.toLowerCase().includes(lowerSearchText)) {
      return true;
    }
    
    // Search in asset data
    if (asset.data) {
      for (const [key, value] of Object.entries(asset.data)) {
        if (typeof value === 'string' && value.toLowerCase().includes(lowerSearchText)) {
          return true;
        }
      }
    }
    
    return false;
  }

  // Statistics and analysis
  getHierarchyStatistics(assets: Asset[]): { [category: string]: number } {
    const stats: { [category: string]: number } = {};
    
    for (const asset of assets) {
      if (!asset.isDeleted) {
        stats[asset.categoryName] = (stats[asset.categoryName] || 0) + 1;
      }
    }
    
    return stats;
  }

  getMaxDepth(nodes: AssetTreeNode[]): number {
    let maxDepth = 0;
    
    for (const node of nodes) {
      let nodeDepth = node.level;
      
      if (node.children && node.children.length > 0) {
        nodeDepth = Math.max(nodeDepth, this.getMaxDepth(node.children));
      }
      
      maxDepth = Math.max(maxDepth, nodeDepth);
    }
    
    return maxDepth;
  }

  getTotalNodeCount(nodes: AssetTreeNode[]): number {
    let count = nodes.length;
    
    for (const node of nodes) {
      if (node.children) {
        count += this.getTotalNodeCount(node.children);
      }
    }
    
    return count;
  }

  // Tree manipulation utilities
  updateNodeInTree(nodes: AssetTreeNode[], assetId: string, updater: (node: AssetTreeNode) => AssetTreeNode): AssetTreeNode[] {
    return nodes.map(node => {
      if (node.key === assetId) {
        return updater(node);
      }
      
      if (node.children) {
        return {
          ...node,
          children: this.updateNodeInTree(node.children, assetId, updater)
        };
      }
      
      return node;
    });
  }

  removeNodeFromTree(nodes: AssetTreeNode[], assetId: string): AssetTreeNode[] {
    return nodes
      .filter(node => node.key !== assetId)
      .map(node => ({
        ...node,
        children: node.children ? this.removeNodeFromTree(node.children, assetId) : undefined
      }));
  }

  addNodeToTree(nodes: AssetTreeNode[], parentAssetId: string | null, newNode: AssetTreeNode): AssetTreeNode[] {
    if (parentAssetId === null) {
      // Add as root node
      return [...nodes, newNode];
    }

    return nodes.map(node => {
      if (node.key === parentAssetId) {
        return {
          ...node,
          children: [...(node.children || []), newNode],
          isLeaf: false
        };
      }
      
      if (node.children) {
        return {
          ...node,
          children: this.addNodeToTree(node.children, parentAssetId, newNode)
        };
      }
      
      return node;
    });
  }

  // Bulk operations
  expandAllNodes(nodes: AssetTreeNode[]): AssetTreeNode[] {
    return nodes.map(node => ({
      ...node,
      expanded: true,
      children: node.children ? this.expandAllNodes(node.children) : undefined
    }));
  }

  collapseAllNodes(nodes: AssetTreeNode[]): AssetTreeNode[] {
    return nodes.map(node => ({
      ...node,
      expanded: false,
      children: node.children ? this.collapseAllNodes(node.children) : undefined
    }));
  }

  expandToLevel(nodes: AssetTreeNode[], targetLevel: number): AssetTreeNode[] {
    return nodes.map(node => ({
      ...node,
      expanded: node.level < targetLevel,
      children: node.children ? this.expandToLevel(node.children, targetLevel) : undefined
    }));
  }
}