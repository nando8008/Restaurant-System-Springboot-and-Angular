<<<<<<< HEAD
import { Routes,RouterModule } from '@angular/router';
import { HomeComponent } from './home/home.component';
import { MenuComponent } from './menu/menu.component';
import { OrderComponent } from './order/order.component';
import { CartComponent } from './cart/cart.component';

export const routes: Routes = [
    { path:'home' , component:HomeComponent},
    { path:'menu' , component:MenuComponent},
    { path:'order' , component:OrderComponent},
    { path:'cart', component:CartComponent}
=======
import { Routes } from '@angular/router';
import { HomeComponent } from './home/home.component';
import { MenuComponent } from './menu/menu.component';
import { CartComponent } from './cart/cart.component';
import { OrderNowComponent } from './order-now/order-now.component';
import { LocationComponent } from './location/location.component';
import { PaymentComponent } from './payment/payment.component';
import { TablesComponent } from './tables/tables.component';
import { EmpMenuComponent } from './emp-menu/emp-menu.component';
import { KitchenComponent } from './kitchen/kitchen.component';
import { ServingComponent } from './serving/serving.component';
import { BillComponent } from './bill/bill.component';
import { LoginComponent } from './login/login.component';
import { AuthGuard } from './auth.guard'; 
import { RoleGuard } from './role.guard';
import { DeliveryComponent } from './deliveries/deliveries.component';
import { ReserveComponent } from './reserve/reserve.component';
import { MessageUsComponent } from './message-us/message-us.component';
import { AlltimeComponent } from './alltime/alltime.component';
import { OrderBillComponent } from './order-bill/order-bill.component';


export const routes: Routes = [
    { path: '', redirectTo: '/home', pathMatch: 'full' },
    { path:'home' , component:HomeComponent},
    { path:'menu', component:MenuComponent},
    { path:'cart' , component:CartComponent,canActivate: [AuthGuard]},
    { path:'orderNow', component:OrderNowComponent },
    { path:'location', component:LocationComponent,canActivate: [AuthGuard]},
    { path:'payment', component:PaymentComponent,canActivate: [AuthGuard]},
    { path:'tables', component:TablesComponent,canActivate: [RoleGuard],
    data: { roles: ['WAITER']}},
    { path:'empMenu', component:EmpMenuComponent,canActivate: [RoleGuard],
    data: { roles: ['WAITER']}},
    { path:'kitchen', component:KitchenComponent,canActivate: [RoleGuard],
    data: { roles: ['CHEF']}},
    { path:'serving', component:ServingComponent,canActivate: [RoleGuard],
    data: { roles: ['WAITER']}},
    { path:'bill', component:BillComponent,canActivate: [RoleGuard],
    data: { roles: ['WAITER']}},
    { path:'login', component:LoginComponent},
    { path:'deliveries',component:DeliveryComponent,canActivate: [RoleGuard],
    data: { roles: ['WAITER']}},
    { path:'reserve',component:ReserveComponent},
    { path:'messageUs',component:MessageUsComponent},
    { path:'alltime',component:AlltimeComponent,canActivate: [AuthGuard]},
    { path:'orderBill/:orderId',component:OrderBillComponent }
>>>>>>> master
];
