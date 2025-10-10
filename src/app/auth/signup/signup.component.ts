import {Component, OnInit} from '@angular/core';
// import {ErrorComponent} from "../../ui/error/error.component";
import {Router, RouterLink} from "@angular/router";
import {FormsModule} from "@angular/forms";
import {Model} from "survey-core";
import {SIGNUP_FORM as schema} from "../../shared/schema/form-schema/signup-form";
import {BorderlessLight} from "survey-core/themes";
import {SurveyModule} from "survey-angular-ui";
import {AuthService} from "../../shared/services/auth.service";
import {NotificationService} from "../../shared/services/notification.service";
import {ErrorComponent} from '../../components/ui/error/error.component';
import {COMMON_MODULES} from '../../custom-material/custom-material.module';

@Component({
  selector: 'app-signup',
  standalone: true,
  imports: [
    FormsModule,
    SurveyModule
  ],
  templateUrl: './signup.component.html',
  styleUrl: './signup.component.scss'
})
export class SignupComponent implements OnInit {
  surveyModel!: Model;
  saved = false;
  isSubmitting = false;

  constructor(public router: Router, private authService:AuthService, private notificationService:NotificationService) {
  }

  async ngOnInit(): Promise<void> {
    if(this.authService.isLogged()) {
      this.notificationService.info("Already logged in");
      this.router.navigate(['/home']).then( ()=> {});
      return;
    }
    // schema.title = this.licenseType.name;
    // schema['description'] = this.licenseType.description;
    const survey = new Model(schema);

    survey.onUploadFiles.add((sender, options) => {
      console.log('File upload initiated');
      // Handle file upload - files will be processed during form submission
      options.callback('success');
    });

    // survey.onServerValidateQuestions.add(async (sender, options) => {
    //
    // });
    survey.onCompleting.add(async (survey, options) => {
      if (this.isSubmitting) {
        options.allow = false;
        return;
      }

      this.isSubmitting = true;
      options.allow = false;

      // Disable the register button to prevent multiple clicks
      const registerButton = document.querySelector('[title="Register"]') as HTMLButtonElement;
      if (registerButton) {
        registerButton.disabled = true;
        registerButton.style.opacity = '0.6';
        registerButton.style.cursor = 'not-allowed';
        registerButton.innerHTML = 'Registering...';
      }

      // Show loading spinner
      survey.showProgressBar = true;
      survey.clearIncorrectValues(true);

      const data = {...survey.getData()};
      console.log('Form data before processing:', data);

      if (data["confirmPassword"] !== data["password"]) {
        this.notificationService.coreError("Error", "Passwords don't match");
        this.resetButtonState(registerButton);
        return;
      }

      try {
        const eml = await this.authService.getUserByEmailAddress(data.emailAddress);
        if (eml && eml.exists) {
          this.notificationService.coreError("Error", "Email address already exists. Please use a different email address.");
          this.resetButtonState(registerButton);
          return;
        }
      } catch (error) {
        // Handle different types of email validation errors
        console.log('Email check result:', error);
        let errorMessage = "Email validation failed. Please try a different email address.";

        if (error.error?.message) {
          errorMessage = error.error.message;
        } else if (error.message) {
          errorMessage = error.message;
        }

        this.notificationService.coreError("Error", errorMessage);
        this.resetButtonState(registerButton);
        return;
      }

      // Prepare form data for backend
      const formData = new FormData();

      // Validate required fields
      const requiredFields = ['firstName', 'lastName', 'emailAddress', 'phoneNumber', 'postalAddress', 'physicalAddress', 'designation', 'password', 'coreDistrict', 'sysSalutation', 'coreCustomerType'];
      const missingFields = requiredFields.filter(field => !data[field] || data[field].toString().trim() === '');

      if (missingFields.length > 0) {
        this.notificationService.coreError("Validation Error", `Please fill in all required fields: ${missingFields.join(', ')}`);
        this.resetButtonState(registerButton);
        return;
      }

      // Prepare user data object
      const userData = {
        username: data.emailAddress.trim(),
        firstName: data.firstName.trim(),
        lastName: data.lastName.trim(),
        emailAddress: data.emailAddress.trim(),
        phoneNumber: data.phoneNumber.trim(),
        postalAddress: data.postalAddress.trim(),
        physicalAddress: data.physicalAddress.trim(),
        designation: data.designation.trim(),
        password: data.password,
        districtId: data.coreDistrict,
        salutationId: data.sysSalutation,
        customerTypeId: data.coreCustomerType,
        nationalId: data.nationalId ? data.nationalId.trim() : null,
        passportNumber: data.passportNumber ? data.passportNumber.trim() : null,
        passportCountryId: data.passportCountry || null,
        companyRegistrationNumber: data.companyRegistrationNumber ? data.companyRegistrationNumber.trim() : null,
        companyRegisteredName: data.companyRegisteredName ? data.companyRegisteredName.trim() : null,
        companyTradingName: data.companyTradingName ? data.companyTradingName.trim() : null
      };

      // Add user data as JSON string
      formData.append('userData', JSON.stringify(userData));

      // Add profile picture if uploaded
      if (data.profilePicture && data.profilePicture.length > 0) {
        const fileData = data.profilePicture[0];

        // Convert base64 to File object
        if (fileData.content && fileData.name) {
          try {
            // Extract base64 data
            const base64Data = fileData.content.split(',')[1];
            const byteCharacters = atob(base64Data);
            const byteNumbers = new Array(byteCharacters.length);

            for (let i = 0; i < byteCharacters.length; i++) {
              byteNumbers[i] = byteCharacters.charCodeAt(i);
            }

            const byteArray = new Uint8Array(byteNumbers);
            const file = new File([byteArray], fileData.name, { type: fileData.type });

            formData.append('profilePicture', file);
            console.log('Profile picture converted and appended:', file.name, file.size, 'bytes');
          } catch (error) {
            console.error('Failed to convert profile picture:', error);
          }
        }
      }

      console.log('Prepared form data:', userData);

      // Debug FormData contents
      console.log('=== FORMDATA DEBUG ===');
      console.log('FormData has userData:', formData.has('userData'));
      console.log('FormData has profilePicture:', formData.has('profilePicture'));
      console.log('=====================');

      await this.authService.register(formData).then(res => {
        console.log("Registration successful: ", res);
        // Keep spinner showing until success message is displayed
        setTimeout(() => {
          this.notificationService.coreSuccess("Success", "Registration successful! Please check your email to verify your account before signing in.");
          options.allow = true;
          this.router.navigateByUrl("/auth/sign-in").then(() => {});
        }, 1000); // Show spinner for 1 second after registration
      }, (error) => {
        console.error('Registration error:', error);
        let errorMessage = "Registration failed. Please try again.";

        if (error.error?.message) {
          errorMessage = error.error.message;
        } else if (error.message) {
          errorMessage = error.message;
        } else if (typeof error === 'string') {
          errorMessage = error;
        }

        this.notificationService.coreError("Registration Failed", errorMessage);
        options.allow = false;
        this.resetButtonState(registerButton);
        return;
      });
    });
    survey.onComplete.add(async (survey, options) => {
      options.showSaveInProgress();
      options.showSaveSuccess();

    });


    // Add password visibility toggle functionality
    survey.onAfterRenderQuestion.add((sender, options) => {
      const question = options.question;
      if (question['inputType'] === 'password' && question.getPropertyValue('showPasswordToggle')) {
        setTimeout(() => {
          const inputElement = options.htmlElement.querySelector('input[type="password"], input[type="text"]') as HTMLInputElement;
          if (inputElement && !inputElement.parentElement?.querySelector('.password-toggle')) {
            // Create toggle button
            const toggleButton = document.createElement('button');
            toggleButton.type = 'button';
            toggleButton.className = 'password-toggle';
            toggleButton.innerHTML = '👁️';
            toggleButton.style.cssText = 'position: absolute; right: 10px; top: 50%; transform: translateY(-50%); border: none; background: transparent; cursor: pointer; font-size: 1.2em; padding: 0; width: 30px; height: 30px; display: flex; align-items: center; justify-content: center;';

            // Make input container relative
            const inputContainer = inputElement.parentElement;
            if (inputContainer) {
              inputContainer.style.position = 'relative';
              inputContainer.appendChild(toggleButton);

              // Add click handler
              toggleButton.addEventListener('click', () => {
                if (inputElement.type === 'password') {
                  inputElement.type = 'text';
                  toggleButton.innerHTML = '🙈';
                } else {
                  inputElement.type = 'password';
                  toggleButton.innerHTML = '👁️';
                }
              });
            }
          }
        }, 100);
      }
    });

    survey.locale = 'en';
    survey.applyTheme(BorderlessLight);
    this.surveyModel = survey;
  }

  private resetButtonState(registerButton: HTMLButtonElement | null) {
    this.isSubmitting = false;
    if (registerButton) {
      registerButton.disabled = false;
      registerButton.style.opacity = '1';
      registerButton.style.cursor = 'pointer';
      registerButton.innerHTML = 'Register';
    }
  }

  navigateToLogin(): void {
    window.location.href = '/auth/login';
  }

  signup(e) {
    // Legacy method - not used with survey form
  }

}
