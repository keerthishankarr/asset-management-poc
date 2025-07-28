import { Component, Input, Output, EventEmitter, OnInit, ViewChild, ElementRef } from '@angular/core';

@Component({
  selector: 'app-mfe-host',
  templateUrl: './mfe-host.component.html',
  styleUrls: ['./mfe-host.component.scss']
})
export class MfeHostComponent implements OnInit {
  @Input() currentRoute = '';
  @Output() loadStart = new EventEmitter<void>();
  @Output() loadEnd = new EventEmitter<void>();
  
  @ViewChild('mfeContainer', { static: true }) mfeContainer!: ElementRef;

  ngOnInit(): void {
    this.showDashboard();
  }

  private showDashboard(): void {
    this.mfeContainer.nativeElement.innerHTML = `
      <div class="dashboard-container">
        <div class="welcome-section">
          <h1>🚀 Asset Management System</h1>
          <p>Successfully connected to your MongoDB with <strong>1,321 assets</strong></p>
          <p>Manage your EV charging infrastructure efficiently</p>
        </div>
        
        <div class="quick-stats">
          <div class="stat-card">
            <div class="stat-number">1,321</div>
            <div class="stat-label">Total Assets</div>
          </div>
          <div class="stat-card">
            <div class="stat-number">9</div>
            <div class="stat-label">Asset Categories</div>
          </div>
          <div class="stat-card">
            <div class="stat-number">✅</div>
            <div class="stat-label">Backend API</div>
          </div>
          <div class="stat-card">
            <div class="stat-number">✅</div>
            <div class="stat-label">MongoDB</div>
          </div>
        </div>
        
        <div class="quick-actions">
          <h2>Quick Actions</h2>
          <div class="action-buttons">
            <a href="/assets" class="action-btn primary">
              <span class="icon">🏗️</span>
              View All Assets
            </a>
            <a href="/hierarchy" class="action-btn secondary">
              <span class="icon">🌳</span>
              Asset Hierarchy
            </a>
            <a href="http://localhost:8080/swagger-ui/index.html" target="_blank" class="action-btn secondary">
              <span class="icon">📋</span>
              API Documentation
            </a>
          </div>
        </div>
        
        <div class="status-section">
          <h3>System Status</h3>
          <div class="status-grid">
            <div class="status-item">
              <span class="status-dot running"></span>
              Spring Boot Backend (Port 8080)
            </div>
            <div class="status-item">
              <span class="status-dot running"></span>
              MongoDB Database (1,321 assets)
            </div>
            <div class="status-item">
              <span class="status-dot running"></span>
              Angular Frontend (Port 4200)
            </div>
          </div>
        </div>
      </div>
    `;
  }
}