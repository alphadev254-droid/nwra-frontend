import {Component, OnDestroy, OnInit, ViewEncapsulation} from "@angular/core";
import {COMMON_MODULES} from "../../../custom-material/custom-material.module";
import {CoreLicenseTypeService} from "../../../shared/services/core-license-type.service";
import {CoreLicenseType} from "../../../shared/schema/core-license-type";
import {NotificationService} from "../../../shared/services/notification.service";
import {FormatMoneyPipe} from "../../../shared/pipes/format-money.pipe";
import {Router} from "@angular/router";
import {MatDialog} from "@angular/material/dialog";
import {LicenseSelectionDialogComponent} from "../license-selection-dialog/license-selection-dialog.component";
import {AuthService} from "../../../shared/services/auth.service";
import {InvoiceComponent} from '../../../components/ui/invoice/invoice.component';
import {PermitComponent} from '../../../components/ui/license/license.component';
import {CacheStorageService, CacheEvent} from "../../../shared/services/cache-storage.service";
import {Subscription} from "rxjs";

@Component({
  selector: 'app-home-page',
  standalone: true,
  imports: [
    ...COMMON_MODULES,
  ],
  templateUrl: './home-page.component.html',
  styleUrl: './home-page.component.scss',
  encapsulation: ViewEncapsulation.None
})
export class HomePageComponent implements OnInit, OnDestroy {
  newLicenses: CoreLicenseType[];
  renewLicenses: CoreLicenseType[];
  variationLicense: CoreLicenseType[];
  transferLicense: CoreLicenseType[];
  regularDistribution = 100 / 3 + '%';
  isLoading = true;

  private componentId = 'home-page-component';
  private cacheBaseKey = 'license-types';
  private cacheSubscriptions: Subscription[] = [];

  constructor(
    private licenseTypeService: CoreLicenseTypeService,
    private notificationService: NotificationService,
    private router: Router,
    private dialog: MatDialog,
    private authService: AuthService,
    private cacheService: CacheStorageService
  ) {
  }

  ngOnInit(): void {
    this.setupCacheSubscriptions();
    this.loadData();
  }

  loadData() {
    // Check cache first
    const cachedData = this.cacheService.get<CoreLicenseType[]>(this.cacheBaseKey);

    if (cachedData) {
      this.loadFromCache(cachedData);
      return;
    }

    this.isLoading = true;
    this.licenseTypeService.getAll().then(res => {
      // Cache the data for 30 minutes
      this.cacheService.set(this.cacheBaseKey, res, 30);
      this.loadFromCache(res);
    }).catch(() => {
      this.isLoading = false;
    });
  }

  private loadFromCache(data: CoreLicenseType[]) {
    console.log('=== ALL LICENSE TYPES FROM BACKEND ===');
    console.log('Total licenses:', data.length);
    data.forEach(lic => {
      console.log('License:', lic.name, '| ID:', lic.id);
    });

    this.newLicenses = data.filter(it =>
      it.name.startsWith("New") ||
      it.name === "Borehole Rehabilitation Permit" ||
      it.name === "Easement Permit" ||
      it.name.toLowerCase().includes("easement")
    );

    console.log('=== NEW LICENSES FILTERED ===');
    console.log('Count:', this.newLicenses.length);
    this.newLicenses.forEach(lic => {
      console.log('New License:', lic.name, '| Fees:', lic.applicationFees, lic.licenseFees);
    });

    this.renewLicenses = data.filter(it => it.name.startsWith("Renewal"));
    this.variationLicense = data.filter(it => it.name.endsWith("variation"));
    this.transferLicense = data.filter(it => it.name.startsWith("Transfer"));
    this.isLoading = false;
  }

  onLicenseTypeSelect(typ: CoreLicenseType) {
    console.log('=== LICENSE SELECTED ===');
    console.log('License Name:', typ.name);
    console.log('License ID:', typ.id);
    console.log('Description:', typ.description);
    console.log('Application Fees:', typ.applicationFees);
    console.log('License Fees:', typ.licenseFees);
    console.log('=======================');

    this.notificationService.coreConfirm(typ.name, typ.description + "<br>You are expected to pay application fees of MWK "
      + new FormatMoneyPipe().transform(typ.applicationFees) + " and license fees  if successful", ["Continue", "Cancel"])
      .then(res => {
        if (res) {
          this.router.navigateByUrl(`/e-services/home/${typ.id}/apply`).then(() => {
          });
          console.log("sent " + `/e-services/home/${typ.id}/apply`);
        } else {
          this.notificationService.coreInformationTimeout("info", "Action cancelled");
        }
      });
  }

  onRenewLicenseSelect(typ: CoreLicenseType) {
    // First show the license selection dialog
    const dialogRef = this.dialog.open(LicenseSelectionDialogComponent, {
      width: '700px',
      maxWidth: '90vw',
      data: {licenseType: typ, action: 'renew'},
      disableClose: true
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        if (result.action === 'proceed_with_selection') {
          // User selected a license to auto-fill from
          this.proceedWithRenewalAutofill(typ, result.selectedLicense);
        } else if (result.action === 'proceed_without_selection') {
          // User chose to fill form manually
          this.proceedWithManualRenewal(typ);
        }
      }
      // If result is null, user cancelled - do nothing
    });
  }

  private proceedWithRenewalAutofill(typ: CoreLicenseType, selectedLicense: any) {
    this.notificationService.coreConfirm("Renew " + typ.name,
      `${typ.description}<br><br><strong>Auto-filling from:</strong> License ${selectedLicense.licenseNumber}<br><br>You are expected to pay application fees of MWK ${new FormatMoneyPipe().transform(typ.applicationFees)} and renewal fees of ${new FormatMoneyPipe().transform(typ.licenseFees)} if successful`,
      ["Continue", "Cancel"])
      .then(res => {
        if (res) {
          // Navigate with the selected license data as query params
          this.router.navigate([`/e-services/home/${typ.id}/renew`], {
            queryParams: {
              autofill: 'true',
              sourceApplicationId: selectedLicense.coreLicenseApplication?.id,
              originalLicenseId: selectedLicense.id,
              licenseNumber: selectedLicense.licenseNumber
            }
          });
          console.log("Renewing with autofill from license:", selectedLicense.licenseNumber);
        } else {
          this.notificationService.coreInformationTimeout("info", "Action cancelled");
        }
      });
  }

  private proceedWithManualRenewal(typ: CoreLicenseType) {
    this.notificationService.coreConfirm("Renew " + typ.name,
      typ.description + "<br><br><strong>Manual Form Entry</strong><br>You will need to fill all form fields manually.<br><br>You are expected to pay application fees of MWK " +
      new FormatMoneyPipe().transform(typ.applicationFees) + " and renewal fees of " + new FormatMoneyPipe().transform(typ.licenseFees) + " if successful",
      ["Continue", "Cancel"])
      .then(res => {
        if (res) {
          this.router.navigateByUrl(`/e-services/home/${typ.id}/renew`);
          console.log("Manual renewal for:", typ.name);
        } else {
          this.notificationService.coreInformationTimeout("info", "Action cancelled");
        }
      });
  }

  onTransferLicenseSelect(typ: CoreLicenseType) {
    // First show the license selection dialog
    const dialogRef = this.dialog.open(LicenseSelectionDialogComponent, {
      width: '700px',
      maxWidth: '90vw',
      data: {licenseType: typ, action: 'transfer'},
      disableClose: true
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        if (result.action === 'proceed_with_selection') {
          // User selected a license to transfer, now ask for transfer recipient email
          this.promptForTransferRecipient(typ, result.selectedLicense);
        } else if (result.action === 'proceed_without_selection') {
          // User chose to fill form manually, still need recipient email
          this.promptForTransferRecipient(typ, null);
        }
      }
      // If result is null, user cancelled - do nothing
    });
  }

  onVariationLicenseSelect(typ: CoreLicenseType) {
    // First show the license selection dialog
    const dialogRef = this.dialog.open(LicenseSelectionDialogComponent, {
      width: '700px',
      maxWidth: '90vw',
      data: {licenseType: typ, action: 'vary'},
      disableClose: true
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        if (result.action === 'proceed_with_selection') {
          // User selected a license to auto-fill from
          this.proceedWithVariationAutofill(typ, result.selectedLicense);
        } else if (result.action === 'proceed_without_selection') {
          // User chose to fill form manually
          this.proceedWithManualVariation(typ);
        }
      }
      // If result is null, user cancelled - do nothing
    });
  }

  private proceedWithVariationAutofill(typ: CoreLicenseType, selectedLicense: any) {
    this.notificationService.coreConfirm("Vary " + typ.name,
      `${typ.description}<br><br><strong>Auto-filling from:</strong> License ${selectedLicense.licenseNumber}<br><br>You are expected to pay application fees of MWK ${new FormatMoneyPipe().transform(typ.applicationFees)} and variation fees of ${new FormatMoneyPipe().transform(typ.licenseFees)} if successful`,
      ["Continue", "Cancel"])
      .then(res => {
        if (res) {
          // Navigate with the selected license data as query params
          this.router.navigate([`/e-services/home/${typ.id}/vary`], {
            queryParams: {
              autofill: 'true',
              sourceApplicationId: selectedLicense.coreLicenseApplication?.id,
              originalLicenseId: selectedLicense.id,
              licenseNumber: selectedLicense.licenseNumber
            }
          });
          console.log("Varying with autofill from license:", selectedLicense.licenseNumber);
        } else {
          this.notificationService.coreInformationTimeout("info", "Action cancelled");
        }
      });
  }

  private proceedWithManualVariation(typ: CoreLicenseType) {
    this.notificationService.coreConfirm("Vary " + typ.name,
      typ.description + "<br><br><strong>Manual Form Entry</strong><br>You will need to fill all form fields manually.<br><br>You are expected to pay application fees of MWK " +
      new FormatMoneyPipe().transform(typ.applicationFees) + " and variation fees of " + new FormatMoneyPipe().transform(typ.licenseFees) + " if successful",
      ["Continue", "Cancel"])
      .then(res => {
        if (res) {
          this.router.navigateByUrl(`/e-services/home/${typ.id}/vary`);
          console.log("Manual variation for:", typ.name);
        } else {
          this.notificationService.coreInformationTimeout("info", "Action cancelled");
        }
      });
  }

  private async promptForTransferRecipient(typ: CoreLicenseType, selectedLicense: any) {
    const email = await this.notificationService.coreEmailInputDialog(
      'Transfer Recipient',
      'Please enter the email address of the user you want to transfer this license to:'
    );

    if (email) {
      // Check if recipient is not the current user
      const currentUser = this.authService.getCurrentUser();
      if (currentUser && currentUser.emailAddress === email) {
        this.notificationService.coreError('Invalid Recipient',
          'You cannot transfer a license to yourself. Please enter a different email address.');
        return;
      }

      // Validate that the user exists
      try {
        const userResponse = await this.authService.getUserByEmailAddress(email);
        if (userResponse.exists) {
          // User exists, proceed with transfer
          if (selectedLicense) {
            this.proceedWithTransferAutofill(typ, selectedLicense, email);
          } else {
            this.proceedWithManualTransfer(typ, email);
          }
        } else {
          this.notificationService.coreError('User Not Found',
            `No user found with email address: ${email}<br><br>Please ensure the email address is correct and the user has an account in the system.`);
        }
      } catch (error: any) {
        // Check if the error is because user exists (which is what we want for transfers)
        if (error?.error?.message?.toLowerCase().includes('exists') ||
          error?.error?.message?.toLowerCase().includes('already') ||
          error?.status === 403) {
          // User exists (error thrown because the API is designed for registration), proceed with transfer
          if (selectedLicense) {
            this.proceedWithTransferAutofill(typ, selectedLicense, email);
          } else {
            this.proceedWithManualTransfer(typ, email);
          }
        } else {
          this.notificationService.coreError('Validation Error',
            'Unable to validate the email address. Please try again.');
        }
      }
    }
  }

  private proceedWithTransferAutofill(typ: CoreLicenseType, selectedLicense: any, recipientEmail: string) {
    this.notificationService.coreConfirm("Transfer " + typ.name,
      `${typ.description}<br><br><strong>License to Transfer:</strong> ${selectedLicense.licenseNumber}<br><strong>Transfer to:</strong> ${recipientEmail}<br><br>You are expected to pay application fees of MWK ${new FormatMoneyPipe().transform(typ.applicationFees)} and transfer fees of ${new FormatMoneyPipe().transform(typ.licenseFees)} if successful`,
      ["Continue", "Cancel"])
      .then(res => {
        if (res) {
          // Navigate with the selected license data and recipient email as query params
          this.router.navigate([`/e-services/home/${typ.id}/transfer`], {
            queryParams: {
              autofill: 'true',
              originalLicenseId: selectedLicense.id,
              licenseNumber: selectedLicense.licenseNumber,
              recipientEmail: recipientEmail
            }
          });
          console.log("Transferring license:", selectedLicense.licenseNumber, "to:", recipientEmail);
        } else {
          this.notificationService.coreInformationTimeout("info", "Action cancelled");
        }
      });
  }

  private proceedWithManualTransfer(typ: CoreLicenseType, recipientEmail: string) {
    this.notificationService.coreConfirm("Transfer " + typ.name,
      typ.description + `<br><br><strong>Manual Form Entry</strong><br>You will need to fill all form fields manually.<br><strong>Transfer to:</strong> ${recipientEmail}<br><br>You are expected to pay application fees of MWK ` +
      new FormatMoneyPipe().transform(typ.applicationFees) + " and transfer fees of " + new FormatMoneyPipe().transform(typ.licenseFees) + " if successful",
      ["Continue", "Cancel"])
      .then(res => {
        if (res) {
          this.router.navigate([`/e-services/home/${typ.id}/transfer`], {
            queryParams: {
              recipientEmail: recipientEmail
            }
          });
          console.log("Manual transfer for:", typ.name, "to:", recipientEmail);
        } else {
          this.notificationService.coreInformationTimeout("info", "Action cancelled");
        }
      });
  }

  getImage(name: string) {
    name = name.toLowerCase();
    if (name) {
      if (name.includes("easement"))
        return "water01.jpg"
      if (name.includes("effluent"))
        return "water02.jpg"
      if (name.includes("surface"))
        return "water01.jpg"
      if (name.includes("ground"))
        return "water03s.jpg"
      if (name.includes("drilling"))
        return "water05.png"
    }
    return "water04.jpg"
  }

  cleanLicenseName(name: string): string {
    return name.replace(/^Renewal\s*(of)?\s*/i, '').trim();
  }

  formatLicenseName(name: string): string {
    // Remove prefixes like "New", "Renewal of", "Transfer", "variation"
    let cleanName = name
      .replace(/^New\s*/i, '')
      .replace(/^Renewal\s*(of)?\s*/i, '')
      .replace(/^Transfer\s*/i, '')
      .replace(/\s*variation$/i, '')
      .trim();

    const lowerName = cleanName.toLowerCase();

    // Apply specific formatting rules - CHECK MOST SPECIFIC FIRST

    // Check for rehabilitation FIRST (most specific)
    if (lowerName.includes('rehabilitation')) {
      return cleanName; // Return as-is: "Borehole Rehabilitation Permit"
    }

    // Check for easement
    if (lowerName.includes('easement')) {
      return 'Easement Permit';
    }

    if (lowerName.includes('surface water')) {
      return 'Abstract Surface Water Permit';
    }

    if (lowerName.includes('ground water') || lowerName.includes('groundwater')) {
      return 'Abstract Ground Water Permit';
    }

    // Check for borehole drilling/construction (specific)
    if (lowerName.includes('borehole') && (lowerName.includes('drilling') || lowerName.includes('construction'))) {
      return 'Borehole Drilling Permit';
    }

    // Check for drilling permit (matches "Drilling Permit", "Drilling and Construction", etc.)
    if (lowerName.includes('drilling')) {
      return 'Drilling, Borehole and Constructors Permit';
    }

    // Return the cleaned name if no specific rule applies
    return cleanName;
  }

  private setupCacheSubscriptions(): void {
    const subscription = this.cacheService.subscribeToAll<CoreLicenseType[]>(this.componentId)
      .subscribe((event: CacheEvent<CoreLicenseType[]>) => {
        if (event.key === this.cacheBaseKey) {
          this.handleCacheEvent(event);
        }
      });

    this.cacheSubscriptions.push(subscription);
  }

  private handleCacheEvent(event: CacheEvent<CoreLicenseType[]>): void {
    switch (event.action) {
      case 'UPDATE':
        if (event.data) {
          this.loadFromCache(event.data);
        }
        break;
      case 'DELETE':
      case 'CLEAR':
        this.loadData();
        break;
    }
  }

  refreshCache(): void {
    this.cacheService.unsubscribeComponent(this.cacheBaseKey);
    this.loadData();
  }

  ngOnDestroy(): void {
    this.cacheSubscriptions.forEach(sub => sub.unsubscribe());
    this.cacheService.unsubscribeComponent(this.componentId);
  }
}
