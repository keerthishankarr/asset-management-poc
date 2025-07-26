import { Component, OnInit, ChangeDetectorRef, AfterViewInit } from '@angular/core';
import { Router } from '@angular/router';
import { AssetService, Asset } from '../../services/asset.service';
import { NzTreeNodeOptions, NzFormatEmitEvent } from 'ng-zorro-antd/tree';

@Component({
  selector: 'app-asset-hierarchy',
  templateUrl: './asset-hierarchy.component.html',
  styleUrls: ['./asset-hierarchy.component.scss']
})
export class AssetHierarchyComponent implements OnInit, AfterViewInit {
  nodes: NzTreeNodeOptions[] = [];
  originalNodes: NzTreeNodeOptions[] = []; // Keep original nodes for search
  loading = false;
  selectedNode: any = null;
  searchValue = '';
  allAssets: Asset[] = []; // Cache all assets for efficient hierarchy building

  constructor(
    private assetService: AssetService,
    private router: Router,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.loadHierarchy();
  }

  ngAfterViewInit(): void {
    // Ensure tree renders properly after view initialization
    setTimeout(() => {
      this.cdr.detectChanges();
    }, 100);
  }

  loadHierarchy(): void {
    this.loading = true;
    console.log('Loading real asset hierarchy...');
    
    // Load root assets (assets with no parent)
    this.loadRootAssets();
  }

  private loadRootAssets(): void {
    // Load all assets first to build efficient hierarchy
    this.loadAllAssets();
  }

  private loadAllAssets(page: number = 0, allAssets: Asset[] = []): void {
    const pageSize = 100; // Load in chunks
    this.assetService.getAssets(page, pageSize)
      .subscribe({
        next: (response) => {
          const newAssets = response.content || [];
          allAssets = [...allAssets, ...newAssets];
          
          console.log(`Loaded page ${page + 1}, total assets so far: ${allAssets.length}`);
          
          // If we got a full page, there might be more data
          if (newAssets.length === pageSize) {
            this.loadAllAssets(page + 1, allAssets);
          } else {
            // We've loaded all assets, now build the hierarchy
            console.log(`Finished loading all ${allAssets.length} assets`);
            this.allAssets = allAssets;
            this.buildHierarchyFromCache();
            this.loading = false;
            // Ensure tree height constraints are applied after loading
            this.enforceTreeHeight();
          }
        },
        error: (error) => {
          console.error('Failed to load hierarchy data:', error);
          console.log('Falling back to sample hierarchy...');
          this.createSampleHierarchy();
          this.loading = false;
          // Ensure tree height constraints are applied after loading
          this.enforceTreeHeight();
        }
      });
  }

  private buildHierarchyFromCache(): void {
    // Get only Customer assets as root nodes (customers have no parent)
    const customerAssets = this.allAssets.filter(asset => 
      asset.categoryName === 'Customer' && (!asset.parentAssetId || asset.parentAssetId === '') && !asset.isDeleted
    );
    
    console.log(`Building customer-based hierarchy from ${customerAssets.length} customer assets`);
    
    // Create tree nodes directly from customers (no category grouping)
    this.originalNodes = customerAssets.map(customer => this.createTreeNodeWithChildren(customer));
    this.nodes = [...this.originalNodes]; // Copy for display
    
    console.log(`Created ${this.nodes.length} customer root nodes`);
  }

  private groupAssetsByCategory(assets: Asset[]): { [category: string]: Asset[] } {
    return assets.reduce((groups, asset) => {
      const category = asset.categoryName || 'Uncategorized';
      if (!groups[category]) {
        groups[category] = [];
      }
      groups[category].push(asset);
      return groups;
    }, {} as { [category: string]: Asset[] });
  }

  private createCategoryNodes(groupedAssets: { [category: string]: Asset[] }): NzTreeNodeOptions[] {
    return Object.entries(groupedAssets).map(([category, assets]) => ({
      title: `${category} (${assets.length})`,
      key: `category-${category}`,
      icon: this.getIconForCategory(category),
      isLeaf: false,
      expanded: category === 'Customer', // Expand Customer category by default
      category: category,
      children: assets.map(asset => this.createTreeNodeWithChildren(asset))
    }));
  }

  private createTreeNodeWithChildren(asset: Asset): NzTreeNodeOptions {
    const children = this.allAssets.filter(child => 
      child.parentAssetId === asset.assetId && !child.isDeleted
    );
    
    return {
      title: asset.name,
      key: asset.assetId,
      icon: this.getIconForCategory(asset.categoryName),
      isLeaf: children.length === 0,
      expanded: asset.categoryName === 'Customer', // Expand customers by default
      category: asset.categoryName,
      assetData: asset,
      children: children.map(child => this.createTreeNodeWithChildren(child))
    };
  }

  private buildHierarchyNodes(assets: Asset[]): void {
    this.nodes = assets.map(asset => this.createTreeNode(asset));
  }

  private createTreeNode(asset: Asset): NzTreeNodeOptions {
    return {
      title: asset.name,
      key: asset.assetId,
      icon: this.getIconForCategory(asset.categoryName),
      isLeaf: false, // Will load children dynamically
      expanded: false,
      category: asset.categoryName,
      assetData: asset,
      children: [] // Children will be loaded on expand
    };
  }

  private getIconForCategory(category: string): string {
    const iconMap: { [key: string]: string } = {
      'Customer': 'user',
      'Depot': 'home',
      'Location': 'environment',
      'Chargepoint': 'thunderbolt',
      'EVSE': 'api',
      'Connector': 'link',
      'Fleet': 'car',
      'Vehicle': 'car',
      'IdTag': 'credit-card',
      'Connection': 'swap'
    };
    return iconMap[category] || 'folder';
  }

  createSampleHierarchy(): void {
    // Sample customer-based hierarchy
    this.originalNodes = [
      {
        title: 'AMS QA Customerx',
        key: 'customer-1',
        icon: 'user',
        isLeaf: false,
        expanded: true,
        category: 'Customer',
        children: [
          {
            title: 'Toronto Depot',
            key: 'depot-1',
            icon: 'home',
            isLeaf: false,
            expanded: false,
            category: 'Depot',
            children: [
              {
                title: 'Downtown Location',
                key: 'location-1',
                icon: 'environment',
                isLeaf: false,
                expanded: false,
                category: 'Location',
                children: [
                  {
                    title: 'Chargepoint Station A',
                    key: 'chargepoint-1',
                    icon: 'thunderbolt',
                    isLeaf: false,
                    category: 'Chargepoint',
                    children: [
                      {
                        title: 'EVSE Unit 001',
                        key: 'evse-1',
                        icon: 'api',
                        isLeaf: false,
                        category: 'EVSE',
                        children: [
                          {
                            title: 'Connector CCS',
                            key: 'connector-1',
                            icon: 'link',
                            isLeaf: true,
                            category: 'Connector'
                          },
                          {
                            title: 'Connector CHAdeMO',
                            key: 'connector-2',
                            icon: 'link',
                            isLeaf: true,
                            category: 'Connector'
                          }
                        ]
                      }
                    ]
                  }
                ]
              }
            ]
          },
          {
            title: 'Company Fleet',
            key: 'fleet-1',
            icon: 'car',
            isLeaf: false,
            category: 'Fleet',
            children: [
              {
                title: 'Vehicle Tesla Model 3',
                key: 'vehicle-1',
                icon: 'car',
                isLeaf: false,
                category: 'Vehicle',
                children: [
                  {
                    title: 'RFID Card 12345',
                    key: 'rfid-1',
                    icon: 'credit-card',
                    isLeaf: true,
                    category: 'IdTag'
                  }
                ]
              }
            ]
          }
        ]
      },
      {
        title: 'Sample Customer 2',
        key: 'customer-2',
        icon: 'user',
        isLeaf: false,
        expanded: true,
        category: 'Customer',
        children: [
          {
            title: 'Montreal Depot',
            key: 'depot-2',
            icon: 'home',
            isLeaf: false,
            expanded: false,
            category: 'Depot',
            children: [
              {
                title: 'Central Location',
                key: 'location-2',
                icon: 'environment',
                isLeaf: false,
                expanded: false,
                category: 'Location',
                children: [
                  {
                    title: 'Chargepoint Station B',
                    key: 'chargepoint-2',
                    icon: 'thunderbolt',
                    isLeaf: false,
                    category: 'Chargepoint',
                    children: [
                      {
                        title: 'EVSE Unit 002',
                        key: 'evse-2',
                        icon: 'api',
                        isLeaf: true,
                        category: 'EVSE',
                        children: []
                      }
                    ]
                  }
                ]
              }
            ]
          }
        ]
      }
    ];
    this.nodes = [...this.originalNodes];
  }

  onNodeClick(event: NzFormatEmitEvent): void {
    this.selectedNode = event.node;
    console.log('Node clicked:', event.node?.title, 'Key:', event.node?.key);
  }

  onNodeExpand(event: NzFormatEmitEvent): void {
    const node = event.node;
    if (node) {
      console.log(`Node ${node.isExpanded ? 'expanded' : 'collapsed'}:`, node.title);
      
      // Update the expanded state in our original data structure to maintain state
      this.updateNodeExpandedState(this.originalNodes, node.key, node.isExpanded);
      
      // If we're currently searching, also update the filtered nodes
      if (this.searchValue) {
        this.updateNodeExpandedState(this.nodes, node.key, node.isExpanded);
      }
    }
  }

  private updateNodeExpandedState(nodes: NzTreeNodeOptions[], nodeKey: string, expanded: boolean): void {
    for (const node of nodes) {
      if (node.key === nodeKey) {
        node.expanded = expanded;
        break;
      }
      if (node.children && node.children.length > 0) {
        this.updateNodeExpandedState(node.children, nodeKey, expanded);
      }
    }
  }

  viewAssetDetails(node: any): void {
    if (node?.key) {
      this.router.navigate(['/assets', node.key]);
    }
  }

  getCategoryColor(category: string): string {
    const colors: { [key: string]: string } = {
      'Customer': 'blue',
      'Depot': 'green',
      'Location': 'orange',
      'Chargepoint': 'purple',
      'EVSE': 'red',
      'Connector': 'cyan',
      'Fleet': 'magenta',
      'Vehicle': 'lime',
      'IdTag': 'gold'
    };
    return colors[category] || 'default';
  }

  getNodeCount(node: any): number {
    if (!node?.children) return 0;
    
    let count = node.children.length;
    node.children.forEach((child: any) => {
      count += this.getNodeCount(child);
    });
    
    return count;
  }

  expandAll(): void {
    this.expandAllNodes(this.nodes, true);
    this.nodes = [...this.nodes]; // Trigger change detection
  }

  collapseAll(): void {
    this.expandAllNodes(this.nodes, false);
    this.nodes = [...this.nodes]; // Trigger change detection
  }

  private expandAllNodes(nodes: any[], expand: boolean): void {
    nodes.forEach(node => {
      node.expanded = expand;
      if (node.children) {
        this.expandAllNodes(node.children, expand);
      }
    });
  }

  onSearch(): void {
    if (!this.searchValue.trim()) {
      // If search is empty, show all nodes
      this.nodes = [...this.originalNodes];
      return;
    }

    const searchTerm = this.searchValue.toLowerCase().trim();
    console.log(`Searching hierarchy for: "${searchTerm}"`);
    
    // Filter and highlight matching nodes
    this.nodes = this.filterNodesRecursively(this.originalNodes, searchTerm);
    
    // Expand all nodes that contain matches
    this.expandMatchingNodes(this.nodes);
  }

  private filterNodesRecursively(nodes: NzTreeNodeOptions[], searchTerm: string): NzTreeNodeOptions[] {
    const filteredNodes: NzTreeNodeOptions[] = [];

    for (const node of nodes) {
      const nodeMatches = node.title?.toLowerCase().includes(searchTerm) || 
                         (node as any).category?.toLowerCase().includes(searchTerm) ||
                         ((node as any).assetData?.assetId?.toLowerCase().includes(searchTerm));

      let filteredChildren: NzTreeNodeOptions[] = [];
      if (node.children && node.children.length > 0) {
        filteredChildren = this.filterNodesRecursively(node.children, searchTerm);
      }

      // Include node if it matches or has matching children
      if (nodeMatches || filteredChildren.length > 0) {
        const filteredNode = {
          ...node,
          children: filteredChildren,
          isLeaf: filteredChildren.length === 0,
          // Preserve original expanded state, but expand if has search matches
          expanded: node.expanded || (filteredChildren.length > 0 || nodeMatches)
        };
        filteredNodes.push(filteredNode);
      }
    }

    return filteredNodes;
  }

  private expandMatchingNodes(nodes: NzTreeNodeOptions[]): void {
    nodes.forEach(node => {
      if (node.children && node.children.length > 0) {
        node.expanded = true;
        this.expandMatchingNodes(node.children);
      }
    });
  }

  clearSearch(): void {
    this.searchValue = '';
    // Deep copy the original nodes to preserve expanded states
    this.nodes = this.deepCopyNodes(this.originalNodes);
  }

  private deepCopyNodes(nodes: NzTreeNodeOptions[]): NzTreeNodeOptions[] {
    return nodes.map(node => ({
      ...node,
      children: node.children ? this.deepCopyNodes(node.children) : []
    }));
  }

  // Debug method to manually refresh the tree
  refreshTree(): void {
    console.log('Refreshing tree structure...');
    this.nodes = [...this.nodes]; // Force Angular change detection
    this.cdr.detectChanges(); // Force change detection
  }

  // Method to ensure tree height constraints are applied
  enforceTreeHeight(): void {
    setTimeout(() => {
      const treeElements = document.querySelectorAll('.tree-scroll-container .ant-tree');
      treeElements.forEach((element) => {
        const htmlElement = element as HTMLElement;
        htmlElement.style.height = '100%';
        htmlElement.style.maxHeight = 'none';
      });
    }, 50);
  }

  // Method to get tree statistics for debugging
  getTreeStats(): any {
    const countNodes = (nodes: NzTreeNodeOptions[]): number => {
      let count = nodes.length;
      nodes.forEach(node => {
        if (node.children) {
          count += countNodes(node.children);
        }
      });
      return count;
    };

    const countExpanded = (nodes: NzTreeNodeOptions[]): number => {
      let count = 0;
      nodes.forEach(node => {
        if (node.expanded) count++;
        if (node.children) {
          count += countExpanded(node.children);
        }
      });
      return count;
    };

    return {
      totalNodes: countNodes(this.originalNodes),
      displayedNodes: countNodes(this.nodes),
      expandedNodes: countExpanded(this.nodes),
      isSearching: !!this.searchValue
    };
  }
}