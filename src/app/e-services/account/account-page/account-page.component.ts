import { Component } from '@angular/core';
import {ChangePasswordComponent} from "../change-password/change-password.component";
import {ProfileDetailComponent} from "../profile-detail/profile-detail.component";
import {EditProfileComponent} from "../edit-profile/edit-profile.component";
import {COMMON_MODULES} from "../../../custom-material/custom-material.module";

@Component({
  selector: 'app-account-page',
  standalone: true,
  imports: [
    ChangePasswordComponent,
    ProfileDetailComponent,
    EditProfileComponent,
    ...COMMON_MODULES
  ],
  templateUrl: './account-page.component.html',
  styleUrl: './account-page.component.scss'
})
export class AccountPageComponent {
  activeTab: number = 0;

  tabs = [
    { label: 'Edit Profile', icon: 'person' },
    { label: 'Change Password', icon: 'lock' },
    { label: 'Preferences', icon: 'settings' }
  ];

  setActiveTab(index: number) {
    this.activeTab = index;
  }
}
