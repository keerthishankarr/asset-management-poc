import { NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import { HttpClientModule } from '@angular/common/http';
import { ReactiveFormsModule, FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';

// NG-Zorro modules
import { NzLayoutModule } from 'ng-zorro-antd/layout';
import { NzTreeModule } from 'ng-zorro-antd/tree';
import { NzCardModule } from 'ng-zorro-antd/card';
import { NzButtonModule } from 'ng-zorro-antd/button';
import { NzIconModule } from 'ng-zorro-antd/icon';
import { NzFormModule } from 'ng-zorro-antd/form';
import { NzInputModule } from 'ng-zorro-antd/input';
import { NzSelectModule } from 'ng-zorro-antd/select';
import { NzModalModule } from 'ng-zorro-antd/modal';
import { NzTableModule } from 'ng-zorro-antd/table';
import { NzSpinModule } from 'ng-zorro-antd/spin';
import { NzAlertModule } from 'ng-zorro-antd/alert';
import { NzBreadCrumbModule } from 'ng-zorro-antd/breadcrumb';
import { NzDropDownModule } from 'ng-zorro-antd/dropdown';
import { NzMenuModule } from 'ng-zorro-antd/menu';
import { NzToolTipModule } from 'ng-zorro-antd/tooltip';
import { NzPopconfirmModule } from 'ng-zorro-antd/popconfirm';
import { NzTagModule } from 'ng-zorro-antd/tag';
import { NzDividerModule } from 'ng-zorro-antd/divider';
import { NzEmptyModule } from 'ng-zorro-antd/empty';
import { NzDescriptionsModule } from 'ng-zorro-antd/descriptions';

// Components
import { AppComponent } from './app.component';
import { AssetTreeComponent } from './components/asset-tree/asset-tree.component';
import { AssetFormComponent } from './components/asset-form/asset-form.component';
import { AssetDetailComponent } from './components/asset-detail/asset-detail.component';
import { AssetListComponent } from './components/asset-list/asset-list.component';
import { HierarchyViewComponent } from './components/hierarchy-view/hierarchy-view.component';

// Services
import { AssetService } from './services/asset.service';
import { HierarchyService } from './services/hierarchy.service';
import { EventBusService } from './services/event-bus.service';

// Icon imports
import {
  PlusOutline,
  EditOutline,
  DeleteOutline,
  EyeOutline,
  ReloadOutline,
  SearchOutline,
  FilterOutline,
  DownOutline,
  RightOutline,
  DatabaseOutline,
  NodeExpandOutline,
  NodeCollapseOutline,
  FileOutline,
  FolderOpenOutline,
  FolderOutline,
  SettingOutline,
  ExclamationCircleOutline,
  CheckCircleOutline,
  CloseCircleOutline,
  InfoCircleOutline
} from '@ant-design/icons-angular/icons';

const icons = [
  PlusOutline,
  EditOutline,
  DeleteOutline,
  EyeOutline,
  ReloadOutline,
  SearchOutline,
  FilterOutline,
  DownOutline,
  RightOutline,
  DatabaseOutline,
  NodeExpandOutline,
  NodeCollapseOutline,
  FileOutline,
  FolderOpenOutline,
  FolderOutline,
  SettingOutline,
  ExclamationCircleOutline,
  CheckCircleOutline,
  CloseCircleOutline,
  InfoCircleOutline
];

@NgModule({
  declarations: [
    AppComponent,
    AssetTreeComponent,
    AssetFormComponent,
    AssetDetailComponent,
    AssetListComponent,
    HierarchyViewComponent
  ],
  imports: [
    BrowserModule,
    BrowserAnimationsModule,
    HttpClientModule,
    ReactiveFormsModule,
    FormsModule,
    RouterModule.forRoot([
      { path: '', redirectTo: '/hierarchy', pathMatch: 'full' },
      { path: 'hierarchy', component: HierarchyViewComponent },
      { path: 'create', component: AssetFormComponent },
      { path: 'edit/:id', component: AssetFormComponent },
      { path: 'detail/:id', component: AssetDetailComponent },
      { path: 'list', component: AssetListComponent }
    ], { 
      enableTracing: false,
      // Configure for micro frontend
      useHash: false
    }),
    
    // NG-Zorro modules
    NzLayoutModule,
    NzTreeModule,
    NzCardModule,
    NzButtonModule,
    NzIconModule.forChild(icons),
    NzFormModule,
    NzInputModule,
    NzSelectModule,
    NzModalModule,
    NzTableModule,
    NzSpinModule,
    NzAlertModule,
    NzBreadCrumbModule,
    NzDropDownModule,
    NzMenuModule,
    NzToolTipModule,
    NzPopconfirmModule,
    NzTagModule,
    NzDividerModule,
    NzEmptyModule,
    NzDescriptionsModule
  ],
  providers: [
    AssetService,
    HierarchyService,
    EventBusService
  ],
  bootstrap: [AppComponent]
})
export class AppModule { }