export interface Asset {
  assetId: string;
  categoryName: string;
  name: string;
  parentAssetId?: string;
  parentAssetName?: string;
  data: Record<string, any>;
  children?: Asset[];
  createdOn: string;
  lastModifiedOn?: string;
  isDeleted: boolean;
  level?: number; // For tree display
  expanded?: boolean; // For tree display
  loading?: boolean; // For tree display
}

export interface AssetMetadata {
  parentAssetName?: string;
  categoryName: string;
  name: string;
  createdOn: string;
  lastModifiedOn?: string;
  operationType?: string;
  assetId: string;
  parentAssetId?: string;
  isTestAsset: boolean;
  isDeleted: boolean;
}

export interface CreateAssetRequest {
  categoryName: string;
  name: string;
  parentAssetId?: string;
  data: Record<string, any>;
}

export interface UpdateAssetRequest {
  name?: string;
  data?: Record<string, any>;
}

export interface AssetSearchCriteria {
  name?: string;
  categoryName?: string;
  parentAssetId?: string;
  searchText?: string;
  isDeleted?: boolean;
}

export interface AssetResponse {
  assetId: string;
  categoryName: string;
  name: string;
  parentAssetId?: string;
  parentAssetName?: string;
  data: Record<string, any>;
  children?: AssetResponse[];
  createdOn: string;
  lastModifiedOn?: string;
  isDeleted: boolean;
}

export interface PagedResponse<T> {
  content: T[];
  totalElements: number;
  totalPages: number;
  size: number;
  number: number;
  first: boolean;
  last: boolean;
}

export interface AssetTreeNode {
  key: string;
  title: string;
  icon?: string;
  children?: AssetTreeNode[];
  isLeaf?: boolean;
  expanded?: boolean;
  selected?: boolean;
  asset: Asset;
  level: number;
}

export interface HierarchyPath {
  assetId: string;
  name: string;
  categoryName: string;
  level: number;
}

export interface AssetStatistics {
  [categoryName: string]: number;
}

export const ASSET_CATEGORIES = [
  'customer',
  'depot',
  'location', 
  'chargepoint',
  'evse',
  'connector',
  'fleet',
  'vehicle',
  'rfid'
] as const;

export type AssetCategory = typeof ASSET_CATEGORIES[number];

export const ASSET_HIERARCHY_RULES: Record<AssetCategory, {
  allowedParents: AssetCategory[];
  allowedChildren: AssetCategory[];
  isRoot: boolean;
}> = {
  customer: {
    allowedParents: [],
    allowedChildren: ['depot', 'fleet'],
    isRoot: true
  },
  depot: {
    allowedParents: ['customer'],
    allowedChildren: ['location'],
    isRoot: false
  },
  location: {
    allowedParents: ['depot'],
    allowedChildren: ['chargepoint'],
    isRoot: false
  },
  chargepoint: {
    allowedParents: ['location'],
    allowedChildren: ['evse'],
    isRoot: false
  },
  evse: {
    allowedParents: ['chargepoint'],
    allowedChildren: ['connector'],
    isRoot: false
  },
  connector: {
    allowedParents: ['evse'],
    allowedChildren: [],
    isRoot: false
  },
  fleet: {
    allowedParents: ['customer'],
    allowedChildren: ['vehicle'],
    isRoot: false
  },
  vehicle: {
    allowedParents: ['fleet'],
    allowedChildren: ['rfid'],
    isRoot: false
  },
  rfid: {
    allowedParents: ['vehicle'],
    allowedChildren: [],
    isRoot: false
  }
};

export interface CategoryInfo {
  name: AssetCategory;
  label: string;
  icon: string;
  color: string;
  description: string;
}

export const CATEGORY_INFO: Record<AssetCategory, CategoryInfo> = {
  customer: {
    name: 'customer',
    label: 'Customer',
    icon: 'user',
    color: '#1890ff',
    description: 'Top-level customer organization'
  },
  depot: {
    name: 'depot',
    label: 'Depot',
    icon: 'home',
    color: '#52c41a',
    description: 'Physical depot location'
  },
  location: {
    name: 'location',
    label: 'Location',
    icon: 'environment',
    color: '#722ed1',
    description: 'Specific location within depot'
  },
  chargepoint: {
    name: 'chargepoint',
    label: 'Charge Point',
    icon: 'thunderbolt',
    color: '#fa8c16',
    description: 'EV charging station'
  },
  evse: {
    name: 'evse',
    label: 'EVSE',
    icon: 'control',
    color: '#eb2f96',
    description: 'Electric Vehicle Supply Equipment'
  },
  connector: {
    name: 'connector',
    label: 'Connector',
    icon: 'api',
    color: '#13c2c2',
    description: 'Physical charging connector'
  },
  fleet: {
    name: 'fleet',
    label: 'Fleet',
    icon: 'car',
    color: '#2f54eb',
    description: 'Vehicle fleet management'
  },
  vehicle: {
    name: 'vehicle',
    label: 'Vehicle',
    icon: 'car',
    color: '#a0d911',
    description: 'Individual electric vehicle'
  },
  rfid: {
    name: 'rfid',
    label: 'RFID',
    icon: 'credit-card',
    color: '#faad14',
    description: 'RFID authentication device'
  }
};