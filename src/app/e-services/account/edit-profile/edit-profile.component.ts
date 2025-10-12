import {Component, OnInit} from '@angular/core';
import {FormBuilder, FormGroup, Validators} from "@angular/forms";
import {DataService} from "../../../shared/services/data.service";
import {SysUserAccountService} from "../../../shared/services/sys-user-account.service";
import {NotificationService} from "../../../shared/services/notification.service";
import {CustomFormValidationService} from "../../../shared/services/custom-form-validation.service";
import {SysUserAccount} from "../../../shared/schema/sys-user-account";
import {SpinnerService} from "../../../shared/services/spinner.service";
import {COMMON_MODULES} from "../../../custom-material/custom-material.module";

@Component({
  selector: 'app-edit-profile',
  standalone: true,
  imports: [
    ...COMMON_MODULES
  ],
  templateUrl: './edit-profile.component.html',
  styleUrl: './edit-profile.component.scss'
})
export class EditProfileComponent implements OnInit {
  profileForm!: FormGroup;
  userAccount: SysUserAccount;
  disableSubmit!: boolean;
  isUpdating: boolean = false;

  constructor(private builder: FormBuilder,
              private dataService: DataService,
              private userAccountService: SysUserAccountService,
              private notificationService: NotificationService,
              private validationService: CustomFormValidationService,
              private spinnerService: SpinnerService) {
  }

  ngOnInit(): void {
    this.userAccount = this.dataService.get('userAccount');

    // profile form
    this.profileForm = this.builder.group({
      username: [
        this.userAccount?.username,
        {
          validators: [Validators.required, Validators.minLength(3)],
          asyncValidators: [this.validationService.usernameExists.bind(this)],
          updateOn: 'blur'
        }
      ],
      emailAddress: [
        this.userAccount?.emailAddress,
        {
          validators: [Validators.required, Validators.email],
          asyncValidators: [this.validationService.emailExists.bind(this)],
          updateOn: 'blur'
        }
      ]
    });

    this.spinnerService.visibility.subscribe((value) => {
      this.disableSubmit = value;
    });
  }

  get form() {
    return this.profileForm.controls;
  }

  async updateProfile() {
    Object.keys(this.form).forEach(key => {
      this.form[key].markAsTouched();
    });

    // stop here if form is invalid
    if (this.profileForm.invalid) {
      return;
    }

    // Show spinner/submitting state
    this.isUpdating = true;
    this.spinnerService.show();

    await this.userAccountService.updateMyProfile(
      this.form['username'].value,
      this.form['emailAddress'].value
    ).then((updatedUser) => {
      this.isUpdating = false;
      this.spinnerService.hide();
      // Update the stored user account
      this.dataService.set('userAccount', updatedUser);
      this.userAccount = updatedUser;
      this.notificationService.success('Success', 'Profile updated successfully');
      // Mark form as pristine after successful update
      this.profileForm.markAsPristine();
    }, (error) => {
      this.isUpdating = false;
      this.spinnerService.hide();
      // Show error message to user
      const errorMessage = error?.error?.message || 'Failed to update profile. Please try again.';
      this.notificationService.error('Error', errorMessage);
    });
  }
}
