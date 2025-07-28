import { Component, Input, OnInit } from '@angular/core';
import { Router } from '@angular/router';

interface MenuItem {
  key: string;
  title: string;
  icon: string;
  route: string;
  children?: MenuItem[];
}

@Component({
  selector: 'app-sidebar',
  templateUrl: './sidebar.component.html',
  styleUrls: ['./sidebar.component.scss']
})
export class SidebarComponent implements OnInit {
  @Input() currentRoute = '';
  @Input() isCollapsed = false;

  selectedKeys: string[] = [];
  openKeys: string[] = [];

  menuItems: MenuItem[] = [
    {
      key: 'assets',
      title: 'Assets',
      icon: 'database',
      route: '/assets'
    },
    {
      key: 'hierarchy',
      title: 'Asset Hierarchy',
      icon: 'cluster',
      route: '/hierarchy'
    },
    {
      key: 'dashboard',
      title: 'Dashboard',
      icon: 'home',
      route: '/dashboard'
    },
    {
      key: 'search',
      title: 'Search & Filter',
      icon: 'search',
      route: '/search',
      children: [
        {
          key: 'search-assets',
          title: 'Search Assets',
          icon: 'file-search',
          route: '/search/assets'
        },
        {
          key: 'search-advanced',
          title: 'Advanced Search',
          icon: 'filter',
          route: '/search/advanced'
        }
      ]
    },
    {
      key: 'reports',
      title: 'Reports',
      icon: 'bar-chart',
      route: '/reports',
      children: [
        {
          key: 'reports-hierarchy',
          title: 'Hierarchy Reports',
          icon: 'pie-chart',
          route: '/reports/hierarchy'
        },
        {
          key: 'reports-statistics',
          title: 'Asset Statistics',
          icon: 'line-chart',
          route: '/reports/statistics'
        }
      ]
    },
    {
      key: 'settings',
      title: 'Settings',
      icon: 'setting',
      route: '/settings',
      children: [
        {
          key: 'settings-schemas',
          title: 'Asset Schemas',
          icon: 'code',
          route: '/settings/schemas'
        },
        {
          key: 'settings-permissions',
          title: 'Permissions',
          icon: 'security-scan',
          route: '/settings/permissions'
        }
      ]
    }
  ];

  constructor(private router: Router) {}

  ngOnInit(): void {
    this.updateSelectedKeys();
  }

  ngOnChanges(): void {
    this.updateSelectedKeys();
  }

  private updateSelectedKeys(): void {
    const currentPath = this.currentRoute;
    
    // Find matching menu item
    for (const item of this.menuItems) {
      if (currentPath.startsWith(item.route)) {
        this.selectedKeys = [item.key];
        
        // Check for submenu items
        if (item.children) {
          for (const child of item.children) {
            if (currentPath === child.route || currentPath.startsWith(child.route + '/')) {
              this.selectedKeys = [child.key];
              this.openKeys = [item.key];
              break;
            }
          }
        }
        break;
      }
    }
  }

  onMenuClick(item: MenuItem): void {
    if (item.route) {
      this.router.navigate([item.route]);
    }
  }

  onOpenChange(openKeys: string[]): void {
    this.openKeys = openKeys;
  }
}