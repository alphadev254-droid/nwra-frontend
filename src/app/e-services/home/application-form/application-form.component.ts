import {AfterViewInit, Component, OnInit} from '@angular/core';
import {Model} from "survey-core";
import {BorderlessLight} from "survey-core/themes";
import {SurveyModule} from "survey-angular-ui";
import {ActivatedRoute, Router, UrlTree} from "@angular/router";
import {CoreLicenseType} from "../../../shared/schema/core-license-type";
import {CoreLicenseTypeService} from "../../../shared/services/core-license-type.service";
import {CanComponentDeactivate} from "../../../shared/guards/can-deactivate.guard";
import {Observable} from "rxjs";
import {NotificationService} from "../../../shared/services/notification.service";
import {
  GROUND_WATER_FORM,
  iconDescriptionHideSvg,
  iconDescriptionShowSvg
} from "../../../shared/schema/form-schema/application-form";
import { SURFACE_WATER_APPLICATION_FORM } from "../../../shared/schema/form-schema/surface_water_form";
import { EFFLUENT_DISCHARGE_PERMIT_FORM } from "../../../shared/schema/form-schema/effluent_discharge_permit_form";
import { BOREHORE_COMPLETION_FORM } from "../../../shared/schema/form-schema/bore_completion_form";
import { DRILLING_APPLICATION_FORM } from "../../../shared/schema/form-schema/drilling_app_form";
import { CHANGE_OWNERSHIP_FORM } from "../../../shared/schema/form-schema/change_ownership_form";
import { BOREHOLE_REHABILITATION_FORM } from "../../../shared/schema/form-schema/borehole_rehabilitation";
import { EASEMENT_APPLICATION_FORM } from "../../../shared/schema/form-schema/easement_application_form";
import {COMMON_MODULES} from "../../../custom-material/custom-material.module";
import {CoreLicenseRequirementService} from "../../../shared/services/core-license-requirement.service";
import {CoreLicenseApplicationService} from "../../../shared/services/core-license-application.service";
import {CoreWaterSourceService} from "../../../shared/services/core-water-source.service";
import {SurfaceWaterPermitService} from "../../../shared/services/surface-water-permit.service";
import {GroundWaterPermitService} from "../../../shared/services/ground-water-permit.service";
import {EffluentDischargePermitService} from "../../../shared/services/effluent-discharge-permit.service";
import {BoreCompletionService} from "../../../shared/services/bore-completion.service";
import {DrillingApplicationService} from "../../../shared/services/drilling-application.service";
import {LicenseTransferService} from "../../../shared/services/license-transfer.service";
import {BoreholeRehabilitationService} from "../../../shared/services/borehole-rehabilitation.service";
import {EasementApplicationService} from "../../../shared/services/easement-application.service";
import { environment } from "../../../../environments/environment";
import { AuthService } from "../../../shared/services/auth.service";
import {GROUND_WATER_APPLICATION_FORM} from "../../../shared/schema/form-schema/ground_water_form";


const openMap = function () {
  alert("Map opened");
}

@Component({
  selector: 'app-application-form',
  standalone: true,
  imports: [
    SurveyModule,
    ...COMMON_MODULES
  ],
  templateUrl: './application-form.component.html',
  styleUrl: './application-form.component.scss'
})
export class ApplicationFormComponent implements OnInit, CanComponentDeactivate, AfterViewInit {

  surveyModel!: Model;
  licenseType!: CoreLicenseType;
  licenseTypeId: string = "Testing";
  saved = false;
  selectedSchema: any;
  isSubmitting = false;
  isLoading = true;
  isRenewal = false;
  isTransfer = false;
  isVariation = false;
  isEdit = false;
  applicationType = 'NEW';
  autofillApplied = false;
  routeSubscribed = false;
  applicationId: string | null = null;
  revisionDetails: any = null;

  constructor(private route: ActivatedRoute,
              private router: Router,
              private licenseTypeService: CoreLicenseTypeService,
              private licenseRequirementService: CoreLicenseRequirementService,
              private notificationService: NotificationService,
              private coreLicenseApplicationService: CoreLicenseApplicationService,
              private coreWaterSourceService: CoreWaterSourceService,
              private surfaceWaterPermitService: SurfaceWaterPermitService,
              private groundWaterPermitService: GroundWaterPermitService,
              private effluentDischargePermitService: EffluentDischargePermitService,
              private boreCompletionService: BoreCompletionService,
              private drillingApplicationService: DrillingApplicationService,
              private licenseTransferService: LicenseTransferService,
              private boreholeRehabilitationService: BoreholeRehabilitationService,
              private easementApplicationService: EasementApplicationService,
              private authService: AuthService
  ) {
  }

  async ngOnInit(): Promise<void> {
    console.log('=== ngOnInit called ===');
    
    // Prevent multiple initializations
    if (this.routeSubscribed) {
      console.log('Already initialized, skipping');
      return;
    }
    this.routeSubscribed = true;
    
    // Check if we're in edit mode
    this.isEdit = this.router.url.includes('/edit/');
    
    if (this.isEdit) {
      this.licenseTypeId = this.route.snapshot.params['id'];
      this.applicationId = this.route.snapshot.params['applicationId'];
      this.applicationType = 'EDIT';
    } else {
      this.licenseTypeId = this.route.snapshot.params['id'];

      // Check application type from URL
      this.isRenewal = this.router.url.includes('/renew');
      this.isTransfer = this.router.url.includes('/transfer');
      this.isVariation = this.router.url.includes('/vary');
      
      // Set application type
      if (this.isRenewal) {
        this.applicationType = 'RENEWAL';
      } else if (this.isTransfer) {
        this.applicationType = 'TRANSFER';
      } else if (this.isVariation) {
        this.applicationType = 'VARIATION';
      } else {
        this.applicationType = 'NEW';
      }
    }

    // Handle different data loading scenarios
    const queryParams = this.route.snapshot.queryParams;
    const shouldAutofill = queryParams['autofill'] === 'true';
    const sourceApplicationId = queryParams['sourceApplicationId'];
    const originalLicenseId = queryParams['originalLicenseId'];
    const licenseNumber = queryParams['licenseNumber'];
    const recipientEmail = queryParams['recipientEmail'];
    const isRevision = queryParams['revision'] === 'true';
    let autofillData = null;

    console.log('=== AUTOFILL DEBUG ===');
    console.log('Query params:', {
      shouldAutofill,
      sourceApplicationId,
      originalLicenseId,
      licenseNumber
    });
    console.log('URL:', this.router.url);
    console.log('Route query params:', queryParams);

    // Load application data for editing or auto-fill
    console.log('=== CONDITION CHECK ===');
    console.log('isEdit:', this.isEdit);
    console.log('applicationId:', this.applicationId);
    console.log('shouldAutofill:', shouldAutofill);
    console.log('sourceApplicationId:', sourceApplicationId);
    console.log('originalLicenseId:', originalLicenseId);

    if (this.isEdit && this.applicationId) {
      console.log('TAKING EDIT PATH');
      try {
        console.log('Fetching application data for editing:', this.applicationId);
        autofillData = await this.coreLicenseApplicationService.getApplicationById(this.applicationId);
        console.log('Edit data loaded:', autofillData);

        // If this is a revision, fetch revision details
        if (isRevision && autofillData?.status === 'NEEDS_REVISION') {
          try {
            const revisionResponse = await fetch(`${environment.apiURL}/workflow/revision-details/${this.applicationId}`, {
              headers: {
                'Authorization': `Bearer ${localStorage.getItem('token')}`
              }
            });
            if (revisionResponse.ok) {
              const revisionData = await revisionResponse.json();
              console.log('Revision details loaded:', revisionData);
              this.revisionDetails = revisionData;
            }
          } catch (revisionError) {
            console.warn('Could not load revision details:', revisionError);
          }
        }

        // Extract license type from application data
        // this.licenseTypeId = autofillData.licenseTypeId || autofillData.license_type_id;
      } catch (error) {
        console.error('Error loading application data for editing:', error);
        this.notificationService.error('Error', 'Could not load application data for editing.');
        this.router.navigate(['/e-services/my-applications']);
        return;
      }
    } else if (shouldAutofill && (sourceApplicationId || originalLicenseId)) {
      console.log('TAKING AUTOFILL PATH');
      try {
        if (sourceApplicationId) {
          console.log('Fetching application data for auto-fill using sourceApplicationId:', sourceApplicationId);
          autofillData = await this.coreLicenseApplicationService.getApplicationById(sourceApplicationId);
          console.log('Auto-fill data loaded from sourceApplicationId:', autofillData);
        } else if (originalLicenseId) {
          console.log('sourceApplicationId not available, trying to find application by originalLicenseId:', originalLicenseId);
          try {
            // Use the new endpoint to get application data by license ID
            const response = await this.coreLicenseApplicationService.getApplicationByLicenseId(originalLicenseId);
            console.log('Application data from license ID:', response);

            if (response && response.application) {
              autofillData = response.application;
              console.log('Auto-fill data loaded from license->application:', autofillData);
            } else {
              console.log('No application found for license ID');
              this.notificationService.warn('Warning', 'Could not find application data for the selected license.');
            }
          } catch (error) {
            console.error('Error finding application from license ID:', error);
            this.notificationService.warn('Warning', 'Could not load application data from license. Form will be empty.');
          }
        }
      } catch (error) {
        console.error('Error loading auto-fill data:', error);
        this.notificationService.warn('Warning', 'Could not load data from selected license. Form will be empty.');
      }
    } else {
      console.log('NO AUTOFILL - Conditions not met');
      console.log('shouldAutofill:', shouldAutofill);
      console.log('sourceApplicationId:', sourceApplicationId);
      console.log('originalLicenseId:', originalLicenseId);
    }

    // Load license type information
    if (this.licenseTypeId) {
      await this.licenseTypeService.getById(this.licenseTypeId).then(res => {
        this.licenseType = res;
      });
    } else {
      console.error('No license type ID available');
      this.notificationService.error('Error', 'License type information not available.');
      return;
    }

    // Select appropriate form schema based on application type and license type
    console.log('=== SELECTING FORM SCHEMA ===');
    console.log('Application Type:', this.applicationType);
    console.log('License type name:', this.licenseType.name);
    console.log('License type name (lowercase):', this.licenseType.name?.toLowerCase());
    console.log('Contains rehabilitation?', this.licenseType.name?.toLowerCase().includes('rehabilitation'));

    // Use transfer form for all transfer applications regardless of license type
    if (this.isTransfer) {
      this.selectedSchema = CHANGE_OWNERSHIP_FORM;
      console.log('Using CHANGE_OWNERSHIP_FORM for transfer');
    } else if (this.licenseType.name && (this.licenseType.name.toLowerCase().includes('rehabilitation') || this.licenseType.name === 'Borehole Rehabilitation Permit')) {
      this.selectedSchema = BOREHOLE_REHABILITATION_FORM;
      console.log('Using BOREHOLE_REHABILITATION_FORM');
      console.log('Form title:', BOREHOLE_REHABILITATION_FORM.title);
    } else if (this.licenseType.name && this.licenseType.name.toLowerCase().includes('easement')) {
      this.selectedSchema = EASEMENT_APPLICATION_FORM;
      console.log('Using EASEMENT_APPLICATION_FORM');
    } else if (this.licenseType.name && this.licenseType.name.toLowerCase().includes('surface water')) {
      this.selectedSchema = SURFACE_WATER_APPLICATION_FORM;
      console.log('Using SURFACE_WATER_APPLICATION_FORM');
    } else if (this.licenseType.name && this.licenseType.name.toLowerCase().includes('effluent discharge')) {
      this.selectedSchema = EFFLUENT_DISCHARGE_PERMIT_FORM;
      console.log('Using EFFLUENT_DISCHARGE_PERMIT_FORM');
    } else if (this.licenseType.name && this.licenseType.name.toLowerCase().includes('borehole construction')) {
      this.selectedSchema = BOREHORE_COMPLETION_FORM;
      console.log('Using BOREHORE_COMPLETION_FORM');
    } else if (this.licenseType.name && this.licenseType.name.toLowerCase().includes('drilling permit')) {
      this.selectedSchema = DRILLING_APPLICATION_FORM;
      console.log('Using DRILLING_APPLICATION_FORM');
    } else {
      // this.selectedSchema = GROUND_WATER_FORM;
      this.selectedSchema = GROUND_WATER_APPLICATION_FORM;
      console.log('Using GROUND_WATER_FORM');
    }

    // Update form title based on application type
    if (this.isRenewal) {
      this.selectedSchema.title = `Renew ${this.licenseType.name}`;
    } else if (this.isTransfer) {
      this.selectedSchema.title = `Transfer ${this.licenseType.name}`;
    } else if (this.isVariation) {
      this.selectedSchema.title = `Vary ${this.licenseType.name}`;
    } else {
      this.selectedSchema.title = this.licenseType.name;
    }

    let requirements = "";
    let requirementMaxSize = 0;
    await this.licenseRequirementService.getByLicenseType(this.licenseTypeId).then(res => {
      requirementMaxSize = res.length;
      for(let r of res) {
        requirements += "\n - " + r.description;
      }
    });
    this.selectedSchema['description'] = this.licenseType.description + " " + requirements;

    // Load water sources for step 2
    const waterSources = await this.coreWaterSourceService.getAll();

    const survey = new Model(this.selectedSchema);

    // Get user profile data for autofilling company info
    let userProfileData = null;
    try {
      const response = await fetch(`${environment.apiURL}/workflow/user-profile-data`, {
        headers: {
          'Authorization': this.authService.getToken() || ''
        }
      });
      if (response.ok) {
        userProfileData = await response.json();
        console.log('User profile data loaded:', userProfileData);
      }
    } catch (error) {
      console.error('Error loading user profile data:', error);
    }

    // Apply auto-fill data to the schema before initializing survey if available
    if (autofillData) {
      console.log('Pre-applying auto-fill data to survey schema:', autofillData);

      // Parse all the JSON fields from the database
      let applicationMetadata = {
        applicantName: undefined
      };
      let clientInfo = {
        clientName: undefined,
        email: false,
        telephone: undefined,
        address: undefined,
        mobileNumber: undefined,
        district: "",
        name: ""
      };
      let locationInfo = {};
      let formSpecificData = {};

      try {
        if (autofillData.applicationMetadata) {
          applicationMetadata = JSON.parse(autofillData.applicationMetadata);
        }
      } catch (error) {
        console.error('Error parsing applicationMetadata:', error);
      }

      try {
        if (autofillData.clientInfo) {
          clientInfo = JSON.parse(autofillData.clientInfo);
        }
      } catch (error) {
        console.error('Error parsing clientInfo:', error);
      }

      try {
        if (autofillData.locationInfo) {
          locationInfo = JSON.parse(autofillData.locationInfo);
        }
      } catch (error) {
        console.error('Error parsing locationInfo:', error);
      }

      try {
        if (autofillData.formSpecificData) {
          formSpecificData = JSON.parse(autofillData.formSpecificData);
        }
      } catch (error) {
        console.error('Error parsing formSpecificData:', error);
      }

      // Merge all data sources into one object for the survey
      const mergedData = {
        // Basic applicant info from multiple sources
        clientName: autofillData.applicantName || applicationMetadata.applicantName || clientInfo.clientName,
        clientEmail: autofillData.applicantEmail || clientInfo.email,

        // Client info fields
        ...clientInfo,

        // Location info fields
        ...locationInfo,

        // Form-specific data
        ...formSpecificData,

        // Application metadata
        ...applicationMetadata,

        // User profile data for company info (if not already filled from autofill data)
        ...(userProfileData && {
          // Company-prefixed fields
          companyName: clientInfo.clientName || userProfileData.companyName || userProfileData.name,
          companyEmail: clientInfo.email || userProfileData.email,
          companyTelephone: clientInfo.telephone || userProfileData.telephone,
          companyMobile: clientInfo.mobileNumber || userProfileData.mobileNumber || userProfileData.mobilePhone,
          companyAddress: clientInfo.address || userProfileData.address,
          companyDistrict: clientInfo.district || userProfileData.district || "",

          // Client-prefixed fields
          clientName: clientInfo.clientName || userProfileData.companyName || userProfileData.name,
          clientEmail: clientInfo.email || userProfileData.email,
          clientTelephone: clientInfo.telephone || userProfileData.telephone,
          clientMobile: clientInfo.mobileNumber || userProfileData.mobileNumber || userProfileData.mobilePhone,
          clientAddress: clientInfo.address || userProfileData.address,
          clientDistrict: clientInfo.district || userProfileData.district || "",

          // Applicant-prefixed fields
          applicantName: clientInfo.clientName || userProfileData.companyName || userProfileData.name,
          applicantEmail: clientInfo.email || userProfileData.email,
          applicantTelephone: clientInfo.telephone || userProfileData.telephone,
          applicantMobile: clientInfo.mobileNumber || userProfileData.mobileNumber || userProfileData.mobilePhone,
          applicantAddress: clientInfo.address || userProfileData.address,
          applicantDistrict: clientInfo.district || userProfileData.district || "",

          // Non-prefixed fields for forms that don't use prefixes
          name: clientInfo.name || userProfileData.name || "",
          email: clientInfo.email || userProfileData.email,
          telephone: clientInfo.telephone || userProfileData.telephone,
          mobileNumber: clientInfo.mobileNumber || userProfileData.mobileNumber || userProfileData.mobilePhone,
          mobilePhone: clientInfo.mobileNumber || userProfileData.mobilePhone || userProfileData.mobileNumber,
          mobile: clientInfo.mobileNumber || userProfileData.mobileNumber || userProfileData.mobilePhone,
          address: clientInfo.address || userProfileData.address,
          district: clientInfo.district || userProfileData.district || "",

          // Civil works specific fields
          civilCompanyName: clientInfo.clientName || userProfileData.companyName || userProfileData.name,
          civilCompanyAddress: clientInfo.address || userProfileData.address,
          civilCompanyTelephone: clientInfo.telephone || userProfileData.telephone,
          civilCompanyDistrict: clientInfo.district || userProfileData.district || ""
        })
      };

      console.log('Setting initial survey data:', mergedData);
      survey.data = mergedData;
      this.autofillApplied = true;
    } else if (userProfileData) {
      // Apply user profile data even if no autofill data from previous application
      console.log('Applying user profile data for new application:', userProfileData);

      // Map profile fields to form fields with proper naming conventions
      // This ensures compatibility with different form schemas
      const mappedProfileData = {
        // Company-prefixed fields (for drilling, construction forms)
        companyName: userProfileData.companyName || userProfileData.name,
        companyEmail: userProfileData.email,
        companyTelephone: userProfileData.telephone,
        companyMobile: userProfileData.mobileNumber || userProfileData.mobilePhone,
        companyAddress: userProfileData.address,
        companyDistrict: userProfileData.district || "",

        // Client-prefixed fields (for permit applications)
        clientName: userProfileData.companyName || userProfileData.name,
        clientEmail: userProfileData.email,
        clientTelephone: userProfileData.telephone,
        clientMobile: userProfileData.mobileNumber || userProfileData.mobilePhone,
        clientAddress: userProfileData.address,
        clientDistrict: userProfileData.district || "",

        // Applicant-prefixed fields (alternative naming)
        applicantName: userProfileData.companyName || userProfileData.name,
        applicantEmail: userProfileData.email,
        applicantTelephone: userProfileData.telephone,
        applicantMobile: userProfileData.mobileNumber || userProfileData.mobilePhone,
        applicantAddress: userProfileData.address,
        applicantDistrict: userProfileData.district || "",

        // Non-prefixed fields (for other form types)
        name: userProfileData.name,
        email: userProfileData.email,
        telephone: userProfileData.telephone,
        mobileNumber: userProfileData.mobileNumber || userProfileData.mobilePhone,
        mobilePhone: userProfileData.mobilePhone || userProfileData.mobileNumber,
        mobile: userProfileData.mobileNumber || userProfileData.mobilePhone,
        address: userProfileData.address,
        district: userProfileData.district || "",

        // Civil works specific fields (used in Form F2)
        civilCompanyName: userProfileData.companyName || userProfileData.name,
        civilCompanyAddress: userProfileData.address,
        civilCompanyTelephone: userProfileData.telephone,
        civilCompanyDistrict: userProfileData.district || "",

        // Keep original fields as well for compatibility
        ...userProfileData
      };

      console.log('Mapped profile data for new application:', mappedProfileData);
      survey.data = mappedProfileData;
      this.autofillApplied = true;
    }

    // Auto-fill license reference number for transfer applications
    if (this.isTransfer && licenseNumber) {
      console.log('Auto-filling license reference number for transfer:', licenseNumber);
      const currentData = survey.data || {};
      survey.data = {
        ...currentData,
        licenceReferenceNo: licenseNumber
      };
      this.autofillApplied = true;
    }

    // Auto-fill recipient email for transfer applications
    if (this.isTransfer && recipientEmail) {
      console.log('Auto-filling recipient email for transfer:', recipientEmail);
      const currentData = survey.data || {};
      survey.data = {
        ...currentData,
        recipientEmail: recipientEmail
      };
    }

    // Add console logs for debugging water source dropdowns

    survey.setVariable("waterSources", waterSources);
    survey.setVariable("licenceTypeId", this.licenseTypeId);
    survey.setVariable("requirementMaxSize", requirementMaxSize);
    survey.setVariable("wApplicationType", this.licenseType.name);

    // Add initial water source types loading
    console.log('=== LOADING INITIAL WATER SOURCE TYPES ===');
    try {
      const response = await fetch(`${environment.apiURL}/water-source-types`);
      console.log('Water source types response status:', response.status);
      
      if (response.ok) {
        const waterSourceTypes = await response.json();
        console.log('Water source types loaded:', waterSourceTypes);
        console.log('Count:', waterSourceTypes?.length || 0);
        
        // Set the water source types in the first dropdown
        const waterSourceTypeQuestion = survey.getQuestionByName('coreWaterSourceType');
        if (waterSourceTypeQuestion) {
          const typeChoices = waterSourceTypes.map((type: any) => ({
            value: type.id,
            text: type.name
          }));
          console.log('Setting water source type choices:', typeChoices);
          // @ts-ignore
          waterSourceTypeQuestion.choices = typeChoices;
        }
      } else {
        console.error('Failed to load water source types:', response.statusText);
      }
    } catch (error) {
      console.error('Error loading water source types:', error);
    }

    // Handle dynamic water source loading - FIXED VERSION
    survey.onValueChanged.add(async (sender, options) => {
      console.log('=== SURVEY VALUE CHANGED - DETAILED ===');
      console.log('Field name:', options.name);
      console.log('New value:', options.value);
      
      if (options.name === 'coreWaterSourceType') {
        console.log('=== WATER SOURCE TYPE CHANGED ===');

        if (options.value) {
          console.log('=== UPDATING WATER SOURCE SELECT ELEMENT ===');
          console.log('Selected water source type:', options.value);

          try {
            console.log('Making API call to get water sources by type...');
            const waterSourcesByType = await this.coreWaterSourceService.getByType(options.value);
            console.log('Raw API response:', waterSourcesByType);
            
            console.log('Formatted choices for dropdown:', waterSourcesByType);
            console.log('Number of choices:', waterSourcesByType.length);

            // Update the HTML select element
            setTimeout(() => {
              console.log('=== SEARCHING FOR HTML SELECT ELEMENT ===');
              console.log('Looking for element with ID: coreWaterSourceSelect');
              console.log('All elements with this ID:', document.querySelectorAll('#coreWaterSourceSelect'));
              console.log('Document ready state:', document.readyState);
              
              const selectElement = document.getElementById('coreWaterSourceSelect') as HTMLSelectElement;
              console.log('Select element found:', !!selectElement);
              console.log('Select element details:', selectElement);
              
              if (selectElement) {
                // Clear existing options
                selectElement.innerHTML = '';
                
                // Add default option
                const defaultOption = document.createElement('option');
                defaultOption.value = '';
                defaultOption.textContent = '-- Please select a water source --';
                selectElement.appendChild(defaultOption);
                
                // Add water source options
                waterSourcesByType.forEach((source: any) => {
                  const option = document.createElement('option');
                  option.value = source.id;
                  option.textContent = source.name;
                  selectElement.appendChild(option);
                });
                
                // Add event listener for changes
                selectElement.onchange = (event) => {
                  const selectedValue = (event.target as HTMLSelectElement).value;
                  console.log('=== WATER SOURCE SELECTED FROM HTML ===');
                  console.log('Selected water source ID:', selectedValue);
                  
                  // Update the hidden survey field
                  const hiddenQuestion = sender.getQuestionByName('coreWaterSource');
                  if (hiddenQuestion) {
                    hiddenQuestion.value = selectedValue;
                    console.log('Updated hidden field value:', selectedValue);
                  }
                };
                
                console.log('Select element updated with', waterSourcesByType.length, 'options');
                
                if (waterSourcesByType.length === 0) {
                  console.warn('⚠️ NO WATER SOURCES FOUND FOR THIS TYPE');
                  const noDataOption = document.createElement('option');
                  noDataOption.value = '';
                  noDataOption.textContent = 'No water sources available for this type';
                  noDataOption.disabled = true;
                  selectElement.appendChild(noDataOption);
                }
              } else {
                console.error('Could not find select element with ID: coreWaterSourceSelect');
              }
            }, 100);

          } catch (error) {
            console.error('Error loading water sources:', error);
            setTimeout(() => {
              const selectElement = document.getElementById('coreWaterSourceSelect') as HTMLSelectElement;
              if (selectElement) {
                selectElement.innerHTML = '<option value="">Error loading data</option>';
              }
            }, 100);
          }
        } else {
          console.log('Clearing water source choices (no type selected)');
          setTimeout(() => {
            const selectElement = document.getElementById('coreWaterSourceSelect') as HTMLSelectElement;
            if (selectElement) {
              selectElement.innerHTML = '<option value="">-- Please select a water source type first --</option>';
            }
            // Clear hidden field
            const hiddenQuestion = sender.getQuestionByName('coreWaterSource');
            if (hiddenQuestion) {
              hiddenQuestion.clearValue();
            }
          }, 100);
        }
      }
    });

    // Alternative approach using onAfterRenderQuestion for additional UI updates
    survey.onAfterRenderQuestion.add((sender, options) => {
      if (options.question.name === 'coreWaterSource') {
        // @ts-ignore

        console.log('Water source question rendered with choices:', options.question.choices?.length || 0);
      }
    });

    // Add validation for transfer effective date (must be within last 21 days)
    if (this.isTransfer) {
      survey.onValidateQuestion.add((sender, options) => {
        if (options.name === "effectiveDate") {
          const transferDate = new Date(options.value);
          const today = new Date();
          const diffTime = Math.abs(today.getTime() - transferDate.getTime());
          const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

          if (diffDays > 21) {
            options.error = "Transfer must be reported within 21 days of the effective date.";
          }
        }
      });
    }

    survey.onUploadFiles.add((sender, options) => {
      console.log('=== FILE UPLOAD STARTED ===');
      console.log('Files to upload:', options.files);
      
      const file = options.files[0];
      if (!file) {
        console.error('No file provided for upload');
        options.callback([]);
        return;
      }
      
      console.log('Processing file:', file.name, 'Size:', file.size, 'Type:', file.type);
      
      // For now, convert to base64 and store directly in the survey data
      // This avoids the need for a separate upload endpoint
      const reader = new FileReader();
      reader.onload = function(e) {
        const base64Content = e.target?.result as string;
        console.log('File converted to base64, length:', base64Content.length);
        
        // Return the file content in the expected format
        options.callback([
          {
            file: file,
            content: base64Content // This will be stored in survey data
          }
        ]);
        
        console.log('File upload completed successfully');
      };
      
      reader.onerror = function(error) {
        console.error('Error reading file:', error);
        options.callback([]);
      };
      
      // Read file as data URL (base64)
      reader.readAsDataURL(file);
    });

    survey.onComplete.add(async () => {
      if (this.isSubmitting) {
        console.log('Submission already in progress, ignoring duplicate');
        return;
      }
      
      this.isSubmitting = true;
      survey['showLoadingIndicator'] = false;
      survey.mode = 'display';
      
      try {
        const formData = survey.getData();
        const currentUser = this.authService.getCurrentUser();
        
        const queryParams = this.route.snapshot.queryParams;
        
        const applicationData = {
          ...formData,
          licenseTypeId: this.licenseTypeId,
          license_type_id: this.licenseType?.id || this.licenseTypeId,
          clientName: formData.clientName,
          clientEmail: formData.clientEmail,
          applicantEmail: formData.clientEmail,
          applicantName: formData.clientName,
          applicationDate: new Date().toISOString(),
          status: 'SUBMITTED',
          licenseType: this.licenseType?.name,
          lastHandledByUserId: currentUser?.id || null,
          applicationType: this.applicationType,
          originalLicenseId: queryParams['originalLicenseId'] || null,
          recipientEmail: queryParams['recipientEmail'] || null,

          // Emergency application fields
          applicationPriority: formData.applicationPriority || 'NORMAL',
          emergencyReason: formData.emergencyReason || null,
          emergencyJustificationDocument: formData.emergencyJustificationDocument?.[0]?.content || null
        };

        // Log emergency data for debugging
        console.log('=== EMERGENCY APPLICATION DATA ===');
        console.log('Application Priority:', applicationData.applicationPriority);
        console.log('Emergency Reason:', applicationData.emergencyReason);
        console.log('Emergency Document Present:', !!applicationData.emergencyJustificationDocument);
        if (applicationData.emergencyJustificationDocument) {
          console.log('Emergency Document Length:', applicationData.emergencyJustificationDocument.length);
          console.log('Emergency Document Type:', applicationData.emergencyJustificationDocument.substring(0, 50) + '...');
        }
        console.log('==================================');

        let submittedApplication;
        
        // Handle edit mode (revision submissions) - use license-type specific endpoints
        if (this.isEdit && this.applicationId) {
          console.log('Updating application:', this.applicationId, applicationData);

          // Check if this is a revision resubmission
          const isRevisionResubmission = this.revisionDetails?.needsRevision &&
                                         this.route.snapshot.queryParams['revision'] === 'true';

          if (isRevisionResubmission) {
            console.log('=== RESUBMITTING REVISED APPLICATION ===');
            console.log('Application ID:', this.applicationId);
            console.log('Revision details:', this.revisionDetails);

            // Use the workflow resubmit endpoint to handle status restoration
            const resubmitResponse = await fetch(`${environment.apiURL}/workflow/resubmit-application/${this.applicationId}`, {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${localStorage.getItem('token')}`
              },
              body: JSON.stringify({
                applicationData: applicationData,
                revisionNotes: 'Application revised and resubmitted by applicant'
              })
            });

            if (!resubmitResponse.ok) {
              throw new Error('Failed to resubmit revised application');
            }

            submittedApplication = await resubmitResponse.json();
            submittedApplication.id = this.applicationId; // Ensure ID is set for success handling
          } else {
            // Use license-type specific update endpoints for regular edits
            if (this.licenseType.name && this.licenseType.name.toLowerCase().includes('surface water')) {
              submittedApplication = await this.surfaceWaterPermitService.updatePermit(this.applicationId, applicationData);
            } else if (this.licenseType.name && this.licenseType.name.toLowerCase().includes('ground water')) {
              submittedApplication = await this.groundWaterPermitService.updatePermit(this.applicationId, applicationData);
            } else if (this.licenseType.name && this.licenseType.name.toLowerCase().includes('effluent discharge')) {
              submittedApplication = await this.effluentDischargePermitService.updatePermit(this.applicationId, applicationData);
            } else if (this.licenseType.name && this.licenseType.name.toLowerCase().includes('easement')) {
              submittedApplication = await this.easementApplicationService.updatePermit(this.applicationId, applicationData);
            } else if (this.licenseType.name && this.licenseType.name.toLowerCase().includes('borehole construction')) {
              submittedApplication = await this.boreCompletionService.updateReport(this.applicationId, applicationData);
            } else if (this.licenseType.name && (this.licenseType.name.toLowerCase().includes('drilling permit'))) {
              submittedApplication = await this.drillingApplicationService.updateApplication(this.applicationId, applicationData);
            } else {
              // Fallback to generic endpoint for unknown types
              submittedApplication = await this.coreLicenseApplicationService.updateApplication(this.applicationId, applicationData);
            }
          }
        }
        // Handle transfer applications with single generic endpoint
        else if (this.isTransfer) {
          console.log('Submitting license transfer application:', applicationData);
          submittedApplication = await this.licenseTransferService.submitTransferApplication(applicationData);
        } else if (this.licenseType.name && this.licenseType.name.toLowerCase().includes('rehabilitation')) {
          console.log('Submitting borehole rehabilitation application:', applicationData);
          if (this.isRenewal) {
            submittedApplication = await this.boreholeRehabilitationService.renewPermit(applicationData);
          } else if (this.isVariation) {
            submittedApplication = await this.boreholeRehabilitationService.varyPermit(applicationData);
          } else {
            submittedApplication = await this.boreholeRehabilitationService.applyForPermit(applicationData);
          }
        } else if (this.licenseType.name && this.licenseType.name.toLowerCase().includes('easement')) {
          console.log('Submitting easement application:', applicationData);
          if (this.isRenewal) {
            submittedApplication = await this.easementApplicationService.renewPermit(applicationData);
          } else if (this.isVariation) {
            submittedApplication = await this.easementApplicationService.varyPermit(applicationData);
          } else {
            submittedApplication = await this.easementApplicationService.applyForPermit(applicationData);
          }
        } else if (this.licenseType.name && this.licenseType.name.toLowerCase().includes('surface water')) {
          if (this.isRenewal) {
            submittedApplication = await this.surfaceWaterPermitService.renewPermit(applicationData);
          } else if (this.isVariation) {
            submittedApplication = await this.surfaceWaterPermitService.varyPermit(applicationData);
          } else {
            submittedApplication = await this.surfaceWaterPermitService.applyForPermit(applicationData);
          }
        } else if (this.licenseType.name && this.licenseType.name.toLowerCase().includes('ground water')) {
          console.log(applicationData)
          if (this.isRenewal) {
            submittedApplication = await this.groundWaterPermitService.renewPermit(applicationData);
          } else if (this.isVariation) {
            submittedApplication = await this.groundWaterPermitService.varyPermit(applicationData);
          } else {
            submittedApplication = await this.groundWaterPermitService.applyForPermit(applicationData);
          }
        } else if (this.licenseType.name && this.licenseType.name.toLowerCase().includes('effluent discharge')) {
          console.log('Submitting effluent discharge application:', applicationData);
          if (this.isRenewal) {
            submittedApplication = await this.effluentDischargePermitService.renewPermit(applicationData);
          } else if (this.isVariation) {
            submittedApplication = await this.effluentDischargePermitService.varyPermit(applicationData);
          } else {
            submittedApplication = await this.effluentDischargePermitService.applyForPermit(applicationData);
          }
        } else if (this.licenseType.name && this.licenseType.name.toLowerCase().includes('borehole construction')) {
          console.log('Submitting bore completion report:', applicationData);
          if (this.isRenewal) {
            submittedApplication = await this.boreCompletionService.renewPermit(applicationData);
          } else if (this.isVariation) {
            submittedApplication = await this.boreCompletionService.varyPermit(applicationData);
          } else {
            submittedApplication = await this.boreCompletionService.submitBoreCompletionReport(applicationData);
          }
        } else if (this.licenseType.name && (this.licenseType.name.toLowerCase().includes('drilling permit'))) {
          console.log('Submitting drilling construction permit application:', applicationData);
          if (this.isRenewal) {
            submittedApplication = await this.drillingApplicationService.renewPermit(applicationData);
          } else if (this.isVariation) {
            submittedApplication = await this.drillingApplicationService.varyPermit(applicationData);
          } else {
            submittedApplication = await this.drillingApplicationService.applyForDrillingPermit(applicationData);
          }
        } else {
          submittedApplication = await this.coreLicenseApplicationService.create(applicationData);
        }
        
        if (submittedApplication && (submittedApplication.id || this.isEdit)) {
          // Handle edit mode differently
          if (this.isEdit) {
            // Check if this was a revision resubmission
            const isRevisionResubmission = this.revisionDetails?.needsRevision &&
                                           this.route.snapshot.queryParams['revision'] === 'true';

            if (isRevisionResubmission) {
              this.notificationService.success('Revision Resubmitted!',
                'Your revised application has been successfully resubmitted and is now back under review. You will be notified of any updates.');
            } else {
              this.notificationService.success('Success', 'Application updated successfully!');
            }

            this.saved = true;
            this.isSubmitting = false;

            // Redirect to my applications after a brief delay
            setTimeout(() => {
              this.router.navigate(['/e-services/my-applications']);
            }, 2000);
          } else {
            this.showCompletionPage(submittedApplication);
            this.saved = true;
            
            if (submittedApplication.emailTaskId) {
              this.notificationService.info('Sending Email', `Sending invoice to ${submittedApplication.applicantEmail || submittedApplication.clientEmail}...`);
              this.pollEmailStatus(submittedApplication.emailTaskId, submittedApplication);
            }
            
            this.isSubmitting = false;
          }
        } else {
          throw new Error('Application submission failed');
        }
        
      } catch (error) {
        console.error('Error submitting application:', error);
        
        // Extract error message for better user feedback
        let errorMessage = 'Failed to submit application. Please try again.';
        
        if (error && typeof error === 'object') {
          // Handle different error response formats
          if (error.error) {
            errorMessage = error.error;
          } else if (error.message) {
            errorMessage = error.message;
          } else if (error.statusText) {
            errorMessage = error.statusText;
          }
        } else if (typeof error === 'string') {
          errorMessage = error;
        }
        
        // Show specific error message (including license validation errors)
        this.notificationService.error('Submission Error', errorMessage);
        this.isSubmitting = false;
        survey.mode = 'edit';
      }
    });

    survey.locale = 'en';
    survey['showLoadingIndicator'] = false;
    survey.applyTheme(BorderlessLight);

    // Override SurveyJS default completion text
    survey.completedHtml = "<h3>Thank you for completing the application</h3><p>Your application is being processed...</p>";
    survey.completeText = "Submit Application"; // Change button text from "Complete"

    this.surveyModel = survey;

    // Stop loading once everything is ready
    this.isLoading = false;

    // Show notification about auto-fill if data was applied
    if (this.autofillApplied) {
      setTimeout(() => {
        if (autofillData) {
          this.notificationService.info('Form Auto-filled', 
            `Form has been pre-populated with data from Application ${sourceApplicationId}. Please review and update as needed.`);
        } else {
          this.notificationService.info('Company Info Auto-filled', 
            'Company information has been pre-populated from your profile. Please review and update as needed.');
        }
      }, 500);
    }
  }

  canDeactivate(): Observable<boolean | UrlTree> | Promise<boolean | UrlTree> | boolean | UrlTree {
    if (this.saved) {
      return true;
    }
    return this.notificationService.coreConfirm('Confirm', 'Are you sure you want to leave without saving the data? \n All unsaved changes will be lost')
        .then( async (result: boolean) => {
              return !!result;
            }
        );
  }

  ngAfterViewInit(): void {
    setTimeout(()=> {
      document.querySelectorAll(".open-map").forEach( x => {
        x.addEventListener("click", ()=> {
          openMap();
        });
      });
    }, 100);
  }

  async generateAndSendInvoice(application: any) {
    console.log('=== GENERATING INVOICE ===');
    console.log('Application for invoice:', application);
    
    try {
      // Create invoice data
      const invoiceData = {
        applicationId: application.id,
        applicantName: application.applicantName || application.clientName,
        applicantEmail: application.applicantEmail || application.clientEmail,
        licenseType: this.licenseType.name,
        applicationDate: application.applicationDate,
        feeAmount: 5000.00, // Default fee - should come from backend
        dueDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(), // 30 days from now
        status: 'PENDING'
      };
      
      console.log('Invoice data:', invoiceData);
      
      // Use the appropriate service method to generate invoice
      let invoice;
      if (this.licenseType.name && this.licenseType.name.toLowerCase().includes('surface water')) {
        invoice = await this.surfaceWaterPermitService.generateInvoice(application.id, invoiceData);
      } else if (this.licenseType.name && this.licenseType.name.toLowerCase().includes('groundwater')) {
        invoice = await this.groundWaterPermitService.generateInvoice(application.id, invoiceData);
      } else if (this.licenseType.name && this.licenseType.name.toLowerCase().includes('effluent discharge')) {
        invoice = await this.effluentDischargePermitService.generateInvoice(application.id, invoiceData);
      } else {
        invoice = await this.coreLicenseApplicationService.generateInvoice(application.id, invoiceData);
      }
      console.log('Invoice generated and sent:', invoice);
      this.notificationService.success('Success', `Invoice has been sent to ${invoiceData.applicantEmail}`);
      return invoice;
      
    } catch (error) {
      console.error('Error generating invoice:', error);
      this.notificationService.warn('Warning', 'Application submitted but invoice email failed');
    }
  }

  showCompletionPageWithInvoice(application: any) {
    console.log('=== SHOWING COMPLETION PAGE ===');
    console.log('Application data:', application);
    
    // Use real data from the application response
    const applicantName = application.applicantName || 'N/A';
    const applicantEmail = application.applicantEmail || 'N/A';
    const licenseType = application.licenseType || this.licenseType.name;
    const applicationDate = application.applicationDate ? new Date(application.applicationDate).toLocaleDateString() : new Date().toLocaleDateString();
    const status = application.status || 'SUBMITTED';
    
  const completionHtml = `
  <div style="max-width: 600px; margin: 0 auto; padding: 20px; font-family: Arial, sans-serif;">
    <div style="text-align: center; margin-bottom: 30px;">
      <h2 style="color: #28a745; margin-bottom: 10px;">✅ Application Submitted Successfully!</h2>
      <p style="color: #6c757d;">Application ID: <strong>${application.id}</strong></p>
    </div>

    <div style="background-color: #f8f9fa; padding: 20px; border-radius: 8px; margin-bottom: 20px;">
      <h3 style="color: #333; margin-top: 0;">Application Details</h3>
      <p><strong>Applicant:</strong> ${applicantName}</p>
      <p><strong>Email:</strong> ${applicantEmail}</p>
      <p><strong>License Type:</strong> ${licenseType}</p>
      <p><strong>Submitted:</strong> ${applicationDate}</p>
      <p><strong>Status:</strong> <span style="color: #28a745;">${status}</span></p>
    </div>

    <div style="background-color: #e8f5e9; padding: 15px; border-radius: 6px; border-left: 3px solid #4caf50; margin-bottom: 25px;">
      <p style="color: #2e7d32; margin: 0; font-size: 14px; line-height: 1.6;">
        A confirmation email has been sent to <strong>${applicantEmail}</strong>.
        Track your application status in <strong>"My Applications"</strong> and receive email updates at each review stage.
      </p>
    </div>

    <div style="text-align: center; margin-top: 30px;">
      <button
        onclick="window.location.href='/e-services/my-applications'"
        style="background-color: #007bff; color: white; border: none; padding: 12px 24px; border-radius: 4px; cursor: pointer; font-size: 16px;">
        View My Applications
      </button>
    </div>
  </div>
`;
    
    this.surveyModel.completedHtml = completionHtml;
    this.surveyModel.render();
  }

  showCompletionPage(application: any) {
    const applicantName = application.applicantName || 'N/A';
    const applicantEmail = application.applicantEmail || 'N/A';
    const licenseType = application.licenseType || this.licenseType.name;
    const applicationDate = application.applicationDate ? new Date(application.applicationDate).toLocaleDateString() : new Date().toLocaleDateString();
    const status = application.status || 'SUBMITTED';
    
    const completionHtml = `
      <div style="max-width: 600px; margin: 0 auto; padding: 20px; font-family: Arial, sans-serif;">
        <div style="text-align: center; margin-bottom: 30px;">
          <h2 style="color: #28a745; margin-bottom: 10px;">✅ Application Submitted Successfully!</h2>
          <p style="color: #6c757d;">Application ID: <strong>${application.id}</strong></p>
        </div>

        <div style="background-color: #f8f9fa; padding: 20px; border-radius: 8px; margin-bottom: 20px;">
          <h3 style="color: #333; margin-top: 0;">Application Details</h3>
          <p><strong>Applicant:</strong> ${applicantName}</p>
          <p><strong>Email:</strong> ${applicantEmail}</p>
          <p><strong>License Type:</strong> ${licenseType}</p>
          <p><strong>Submitted:</strong> ${applicationDate}</p>
          <p><strong>Status:</strong> <span style="color: #28a745;">${status}</span></p>
        </div>

        <div style="background-color: #e8f5e9; padding: 15px; border-radius: 6px; border-left: 3px solid #4caf50; margin-bottom: 25px;">
          <p style="color: #2e7d32; margin: 0; font-size: 14px; line-height: 1.6;">
            A confirmation email has been sent to <strong>${applicantEmail}</strong>.
            Track your application status in <strong>"My Applications"</strong> and receive email updates at each review stage.
          </p>
        </div>

        <div style="text-align: center; margin-top: 30px;">
          <button onclick="window.location.href='/e-services/my-applications'"
            style="background-color: #007bff; color: white; border: none; padding: 12px 24px; border-radius: 4px; cursor: pointer; font-size: 16px;">
            View My Applications
          </button>
        </div>
      </div>
    `;
    
    this.surveyModel.completedHtml = completionHtml;
    this.surveyModel.render();
  }

  async pollEmailStatus(emailTaskId: string, application: any) {
    const maxAttempts = 30;
    let attempts = 0;
    const email = application.applicantEmail || application.clientEmail;
    
    const poll = async () => {
      try {
        const response = await fetch(`${environment.apiURL || 'http://localhost:8080/api/nwra-apis/ewaterpermit-ws/v1'}/license-applications/email-status/${emailTaskId}`);
        
        if (!response.ok) {
          throw new Error(`HTTP ${response.status}`);
        }
        
        const result = await response.json();
        
        if (result.status === 'SENT') {
          this.notificationService.success('Email Sent', `Invoice has been sent to ${email}. Please check your email.`);
          return;
        } else if (result.status === 'FAILED') {
          this.notificationService.warn('Email Failed', 'Failed to send invoice email.');
          return;
        } else if (attempts < maxAttempts && (result.status === 'SENDING' || result.status === 'PENDING')) {
          attempts++;
          setTimeout(poll, 1000);
        } else {
          this.notificationService.warn('Email Delayed', 'Email sending is taking longer than expected.');
        }
      } catch (error) {
        if (attempts < maxAttempts) {
          attempts++;
          setTimeout(poll, 2000);
        } else {
          this.notificationService.warn('Email Failed', 'Failed to send invoice email.');
        }
      }
    };
    
    poll();
  }



  getTypeId() {
    return this.licenseTypeId;
  }

  private applyAutofillData(autofillData: any, sourceApplicationId: string) {
    try {
      console.log('Applying auto-fill data to survey:', autofillData);
      
      // Parse the JSON fields if they exist
      let parsedData = {
        clientName: false,
        clientEmail: false
      };
      try {
        if (autofillData.jsonFields) {
          parsedData = JSON.parse(autofillData.jsonFields);
        }
      } catch (error) {
        console.error('Error parsing JSON fields:', error);
      }

      // Merge direct fields and parsed JSON fields
      const mergedData = {
        ...parsedData,
        clientName: autofillData.applicantName || parsedData.clientName,
        clientEmail: autofillData.applicantEmail || parsedData.clientEmail,
        // Add other direct field mappings as needed
      };

      console.log('Merged auto-fill data:', mergedData);
      
      // Apply the data to the survey more safely
      if (this.surveyModel) {
        // Use mergeData instead of direct assignment to avoid triggering re-renders
        this.surveyModel.mergeData(mergedData);
        
        console.log('Auto-fill data applied successfully');
        
        // Show notification about auto-fill
        this.notificationService.info('Form Auto-filled', 
          `Form has been pre-populated with data from Application ${sourceApplicationId}. Please review and update as needed.`);
      }
    } catch (error) {
      console.error('Error applying auto-fill data:', error);
      this.notificationService.warn('Warning', 'Failed to auto-fill form data. Please fill manually.');
    }
  }
}