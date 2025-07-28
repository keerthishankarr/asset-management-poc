import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { AssetListComponent } from './components/asset-list/asset-list.component';
import { AssetDetailComponent } from './components/asset-detail/asset-detail.component';
import { AssetHierarchyComponent } from './components/asset-hierarchy/asset-hierarchy.component';
import { AssetManagementLayoutComponent } from './components/asset-management-layout/asset-management-layout.component';
import { MfeHostComponent } from './components/mfe-host/mfe-host.component';
import { SimpleDemoComponent } from './components/simple-demo/simple-demo.component';
import { CreateCustomerComponent } from './components/create-customer/create-customer.component';
import { CreateDepotComponent } from './components/create-depot/create-depot.component';
import { CreateLocationComponent } from './components/create-location/create-location.component';
import { CreateChargepointComponent } from './components/create-chargepoint/create-chargepoint.component';
import { CreateEvseComponent } from './components/create-evse/create-evse.component';
import { CreateFleetComponent } from './components/create-fleet/create-fleet.component';
import { CreateVehicleComponent } from './components/create-vehicle/create-vehicle.component';

const routes: Routes = [
  { path: '', component: SimpleDemoComponent },
  { path: 'demo', component: SimpleDemoComponent },
  { path: 'assets', component: AssetManagementLayoutComponent },
  { path: 'assets-table-only', component: AssetListComponent }, // Keep original for reference
  { path: 'assets/create/customer', component: CreateCustomerComponent },
  { path: 'assets/create/depot', component: CreateDepotComponent },
  { path: 'assets/create/location', component: CreateLocationComponent },
  { path: 'assets/create/chargepoint', component: CreateChargepointComponent },
  { path: 'assets/create/evse', component: CreateEvseComponent },
  { path: 'assets/create/fleet', component: CreateFleetComponent },
  { path: 'assets/create/vehicle', component: CreateVehicleComponent },
  { path: 'assets/:id', component: AssetDetailComponent },
  { path: 'hierarchy', component: AssetHierarchyComponent },
  { path: 'dashboard', component: MfeHostComponent },
  { path: '**', redirectTo: '/demo' }
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule]
})
export class AppRoutingModule { }