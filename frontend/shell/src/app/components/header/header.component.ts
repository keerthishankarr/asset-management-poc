import { Component, Input, Output, EventEmitter } from '@angular/core';

@Component({
  selector: 'app-header',
  templateUrl: './header.component.html',
  styleUrls: ['./header.component.scss']
})
export class HeaderComponent {
  @Input() isCollapsed = false;
  @Output() toggleSidebar = new EventEmitter<void>();

  userMenuVisible = false;
  currentUser = {
    name: 'John Doe',
    email: 'john.doe@siemens.com',
    role: 'Asset Manager'
  };

  onToggleSidebar(): void {
    this.toggleSidebar.emit();
  }

  onUserMenuClick(): void {
    this.userMenuVisible = !this.userMenuVisible;
  }

  onLogout(): void {
    // TODO: Implement logout logic
    console.log('Logout clicked');
  }

  onProfile(): void {
    // TODO: Navigate to profile page
    console.log('Profile clicked');
  }

  onSettings(): void {
    // TODO: Navigate to settings page
    console.log('Settings clicked');
  }
}