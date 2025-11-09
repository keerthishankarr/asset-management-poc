import { NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import { HttpClientModule } from '@angular/common/http';
import { RouterModule } from '@angular/router';

import { NZ_I18N } from 'ng-zorro-antd/i18n';
import { en_US } from 'ng-zorro-antd/i18n';
import { registerLocaleData } from '@angular/common';
import en from '@angular/common/locales/en';

import { NzLayoutModule } from 'ng-zorro-antd/layout';
import { NzMenuModule } from 'ng-zorro-antd/menu';
import { NzIconModule } from 'ng-zorro-antd/icon';
import { NzBreadCrumbModule } from 'ng-zorro-antd/breadcrumb';
import { NzSpinModule } from 'ng-zorro-antd/spin';
import { NzAlertModule } from 'ng-zorro-antd/alert';
import { NzTableModule } from 'ng-zorro-antd/table';
import { NzButtonModule } from 'ng-zorro-antd/button';
import { NzInputModule } from 'ng-zorro-antd/input';
import { NzSelectModule } from 'ng-zorro-antd/select';
import { NzCardModule } from 'ng-zorro-antd/card';
import { NzTagModule } from 'ng-zorro-antd/tag';
import { NzTreeModule } from 'ng-zorro-antd/tree';
import { NzModalModule } from 'ng-zorro-antd/modal';
import { NzEmptyModule } from 'ng-zorro-antd/empty';
import { NzBadgeModule } from 'ng-zorro-antd/badge';
import { NzDropDownModule } from 'ng-zorro-antd/dropdown';
import { NzResizableModule } from 'ng-zorro-antd/resizable';
import { NzDatePickerModule } from 'ng-zorro-antd/date-picker';
import { NzFormModule } from 'ng-zorro-antd/form';
import { NzGridModule } from 'ng-zorro-antd/grid';
import { NzInputNumberModule } from 'ng-zorro-antd/input-number';
import { NzToolTipModule } from 'ng-zorro-antd/tooltip';
import { NzDrawerModule } from 'ng-zorro-antd/drawer';
import { NzResultModule } from 'ng-zorro-antd/result';
import { NzMessageModule } from 'ng-zorro-antd/message';
import { FormsModule } from '@angular/forms';

import { AppComponent } from './app.component';
import { MfeHostComponent } from './components/mfe-host/mfe-host.component';
import { AssetListComponent } from './components/asset-list/asset-list.component';
import { AssetDetailComponent } from './components/asset-detail/asset-detail.component';
import { AssetHierarchyComponent } from './components/asset-hierarchy/asset-hierarchy.component';
import { AssetManagementLayoutComponent } from './components/asset-management-layout/asset-management-layout.component';
import { SimpleDemoComponent } from './components/simple-demo/simple-demo.component';
import { CreateCustomerComponent } from './components/create-customer/create-customer.component';
import { CreateLocationComponent } from './components/create-location/create-location.component';
import { CreateChargepointComponent } from './components/create-chargepoint/create-chargepoint.component';
import { CreateEvseComponent } from './components/create-evse/create-evse.component';
import { CreateFleetComponent } from './components/create-fleet/create-fleet.component';
import { CreateVehicleComponent } from './components/create-vehicle/create-vehicle.component';
import { AssetDetailDrawerComponent } from './components/asset-detail-drawer/asset-detail-drawer.component';
import { AppRoutingModule } from './app-routing.module';

// Icon imports
import {
  MenuFoldOutline,
  MenuUnfoldOutline,
  HomeOutline,
  DatabaseOutline,
  SearchOutline,
  SettingOutline,
  UserOutline,
  LogoutOutline,
  CopyOutline,
  EnvironmentOutline,
  ThunderboltOutline,
  ApiOutline,
  LinkOutline,
  CarOutline,
  CreditCardOutline,
  SwapOutline,
  FolderOutline,
  ArrowUpOutline,
  ArrowRightOutline,
  EditOutline,
  ApartmentOutline,
  ReloadOutline,
  DownloadOutline,
  ArrowLeftOutline,
  PlusOutline,
  DownOutline,
  SaveOutline,
  CloseOutline,
  ClearOutline,
  FilterOutline,
  PlusSquareOutline,
  MinusSquareOutline
} from '@ant-design/icons-angular/icons';
import { CreateDepotComponent } from './components/create-depot/create-depot.component';

const icons = [
  MenuFoldOutline,
  MenuUnfoldOutline,
  HomeOutline,
  DatabaseOutline,
  SearchOutline,
  SettingOutline,
  UserOutline,
  LogoutOutline,
  CopyOutline,
  EnvironmentOutline,
  ThunderboltOutline,
  ApiOutline,
  LinkOutline,
  CarOutline,
  CreditCardOutline,
  SwapOutline,
  FolderOutline,
  ArrowUpOutline,
  ArrowRightOutline,
  EditOutline,
  ApartmentOutline,
  ReloadOutline,
  DownloadOutline,
  ArrowLeftOutline,
  PlusOutline,
  DownOutline,
  SaveOutline,
  CloseOutline,
  ClearOutline,
  FilterOutline,
  PlusSquareOutline,
  MinusSquareOutline
];

registerLocaleData(en);

@NgModule({
  declarations: [
    AppComponent,
    MfeHostComponent,
    AssetListComponent,
    AssetDetailComponent,
    AssetHierarchyComponent,
    AssetManagementLayoutComponent,
    SimpleDemoComponent,
    CreateCustomerComponent,
    CreateDepotComponent,
    CreateLocationComponent,
    CreateChargepointComponent,
    CreateEvseComponent,
    CreateFleetComponent,
    CreateVehicleComponent,
    AssetDetailDrawerComponent
  ],
  imports: [
    BrowserModule,
    BrowserAnimationsModule,
    HttpClientModule,
    AppRoutingModule,
    
    FormsModule,
    
    // NG-Zorro modules
    NzLayoutModule,
    NzMenuModule,
    NzIconModule.forRoot(icons),
    NzBreadCrumbModule,
    NzSpinModule,
    NzAlertModule,
    NzTableModule,
    NzButtonModule,
    NzInputModule,
    NzSelectModule,
    NzCardModule,
    NzTagModule,
    NzTreeModule,
    NzModalModule,
    NzEmptyModule,
    NzBadgeModule,
    NzDropDownModule,
    NzResizableModule,
    NzDatePickerModule,
    NzFormModule,
    NzGridModule,
    NzInputNumberModule,
    NzToolTipModule,
    NzDrawerModule,
    NzResultModule,
    NzMessageModule
  ],
  providers: [
    { provide: NZ_I18N, useValue: en_US }
  ],
  bootstrap: [AppComponent]
})
export class AppModule { }