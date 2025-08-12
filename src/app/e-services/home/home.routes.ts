import {Routes} from "@angular/router";
import {HomePageComponent} from "./home-page/home-page.component";
import {ApplicationFormComponent} from "./application-form/application-form.component";
import {CanDeactivateGuard} from "../../shared/guards/can-deactivate.guard";
import {AuthGuard} from "../../shared/guards/auth.guard";

export const HOME_ROUTES: Routes = [
  {
    path: '',
    component: HomePageComponent,
    canActivate: [AuthGuard],
    data: {
      title: 'Application Portal',
      breadcrumb: [
        {
          label: 'Application Portal',
          url: ''
        }
      ]
    }
  },
  {
    path: ':id/apply',
    component: ApplicationFormComponent,
    data: {
      title: 'Licence Application',
      breadcrumb: [
        {
          label: 'Licence Application',
          url: ''
        }
      ]
    },
    canDeactivate: [CanDeactivateGuard],
    canActivate: [AuthGuard]
  },
  {
    path: ':id/renew',
    component: ApplicationFormComponent,
    data: {
      title: 'Renew License',
      breadcrumb: [
        {
          label: 'Home',
          url: ''
        },
        {
          label: 'Renew License',
          url: ''
        }
      ]
    },
    canDeactivate: [CanDeactivateGuard],
    canActivate: [AuthGuard]
  },
  {
    path: ':id/transfer',
    component: ApplicationFormComponent,
    data: {
      title: 'Transfer License',
      breadcrumb: [
        {
          label: 'Home',
          url: ''
        },
        {
          label: 'Transfer License',
          url: ''
        }
      ]
    },
    canDeactivate: [CanDeactivateGuard],
    canActivate: [AuthGuard]
  },
  {
    path: ':id/vary',
    component: ApplicationFormComponent,
    data: {
      title: 'Vary License',
      breadcrumb: [
        {
          label: 'Home',
          url: ''
        },
        {
          label: 'Vary License',
          url: ''
        }
      ]
    },
    canDeactivate: [CanDeactivateGuard],
    canActivate: [AuthGuard]
  },
  {
    path: ':id/edit/:applicationId',
    component: ApplicationFormComponent,
    data: {
      title: 'Edit Application',
      breadcrumb: [
        {
          label: 'Home',
          url: ''
        },
        {
          label: 'Edit Application',
          url: ''
        }
      ]
    },
    canDeactivate: [CanDeactivateGuard],
    canActivate: [AuthGuard]
  },
  // {
  //   path: 'map',
  //   component: CustomMapComponent,
  //   data: {
  //     title: 'Water resources',
  //     breadcrumb: [
  //       {
  //         label: 'Water sources',
  //         url: ''
  //       }
  //     ]
  //   },
  // },
  { path: "**", redirectTo: "" }
]
