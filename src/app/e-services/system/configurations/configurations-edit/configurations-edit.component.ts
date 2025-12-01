import {Component, OnInit} from '@angular/core';
import {ActivatedRoute, Router} from "@angular/router";
import {FormBuilder, FormGroup, ReactiveFormsModule, Validators} from "@angular/forms";
import {NgDynamicBreadcrumbService} from "ng-dynamic-breadcrumb";
import {NotificationService} from "../../../../shared/services/notification.service";
import {SysConfig} from "../../../../shared/schema/sys-config";
import {ConfigService} from "../../../../shared/services/config.service";
import {COMMON_MODULES} from "../../../../custom-material/custom-material.module";

@Component({
  selector: 'app-configurations-edit',
  standalone: true,
  imports: [ReactiveFormsModule,
    ...COMMON_MODULES
  ],
  templateUrl: './configurations-edit.component.html',
  styleUrls: ['./configurations-edit.component.scss']
})
export class ConfigurationsEditComponent implements OnInit {
  configForm!: FormGroup;
  configId: string;
  config: SysConfig;
  isSaving: boolean = false;
  isLoading: boolean = true;

  constructor(
    private builder: FormBuilder,
    private notificationService: NotificationService,
    private route: ActivatedRoute,
    private router: Router,
    private ngDynamicBreadcrumbService: NgDynamicBreadcrumbService,
    private configService: ConfigService,
  ) {}

  ngOnInit(): void {
    this.configForm = this.builder.group({
      id: [null],
      systemName: [null, [Validators.required, Validators.minLength(3)]],
      systemNameFull: [null],
      systemUrl: [null],
      frontendUrl: [null, [Validators.pattern('https?://.+')]],
      backendUrl: [null, [Validators.pattern('https?://.+')]],
      systemLogoUrl: [null],
      favicon: [null],
      storageUrl: [null],
      uploadDirectory: [null],
      notFoundImage: [null],
      systemDescription: [null],
      systemDisclaimer: [null],
      contactPhone: [null],
      contactFax: [null],
      contactEmailAddress: [null, [Validators.email]],
      contactPostalAddress: [null],
      contactPhysicalAddress: [null],
      systemEmailAddress: [null, [Validators.email]],
      systemEmailAuth: [null],
      systemEmailSmtp: [null],
      systemEmailPort: [null],
      systemEmailSmtpSecurity: [null],
      baseLang: [null],
      availableLang: [null],
      userSessionTimeout: [600, [Validators.min(60)]],
      lockUserMaximumAttempts: [5, [Validators.min(1)]],
      lockUserTime: [600, [Validators.min(60)]],
      registerUserOnEmailFailure: [null],
      wrmisAllowedIps: [null],
      wrmisClientId: [null, [Validators.minLength(5)]],
      wrmisClientSecret: [null, [Validators.minLength(8)]],
    });

    this.configId = this.route.snapshot.params['id'];
    this.ngDynamicBreadcrumbService.updateBreadcrumbLabels({action: 'Edit'});
    this.loadConfiguration();
  }

  loadConfiguration() {
    this.isLoading = true;
    this.configService.getConfigurationById(this.configId).then((config) => {
      this.config = config;
      this.configForm.patchValue(this.config);
      this.isLoading = false;
    }).catch((error) => {
      this.isLoading = false;
      this.notificationService.error('Error', 'Failed to load configuration');
      console.error('Error loading configuration:', error);
    });
  }

  get form() {
    return this.configForm.controls;
  }

  save() {
    if (this.configForm.invalid) {
      this.notificationService.error('Validation Error', 'Please fill in all required fields correctly');
      return;
    }

    this.isSaving = true;
    this.configService.updateConfiguration(this.configForm.value).then((config) => {
      this.isSaving = false;
      this.notificationService.success('Success', 'Configuration updated successfully');
      this.router.navigate(['/e-services/system/configurations']);
    }).catch((error) => {
      this.isSaving = false;
      console.error('Error saving configuration:', error);
      const errorMessage = error?.error?.message || 'Failed to save configuration. Please try again.';
      this.notificationService.error('Error', errorMessage);
    });
  }

  cancel() {
    this.router.navigate(['/system/configurations']);
  }
}
