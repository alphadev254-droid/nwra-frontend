// Do not edit
import { Component, Input, OnInit } from '@angular/core';
import {CommonModule, NgOptimizedImage} from '@angular/common';
import { QRCodeComponent } from 'angularx-qrcode';
import html2canvas from 'html2canvas';
import { jsPDF } from 'jspdf';
import { ConfigService } from '../../../shared/services/config.service';
import { SysConfig } from '../../../shared/schema/sys-config';

@Component({
  selector: 'app-license',
  standalone: true,
  imports: [CommonModule, QRCodeComponent],
  templateUrl: './license.component.html',
  styleUrls: ['./license.component.css']
})
export class PermitComponent implements OnInit {
  @Input() permitDataInput: any = null;
  @Input() showBtn: boolean = true;

  // Permit data - no defaults
  permitData: any = {};

  // System configuration
  systemConfig: SysConfig | null = null;

  // QR Code data
  qrData = '';

  conditions: string[] = [];

  // Assessment data
  assessmentData: any = null;

  // Error handling
  hasError = false;
  errorMessage = '';
  missingFields: string[] = [];

  constructor(private configService: ConfigService) {}

  async ngOnInit() {
    console.log("ppp0",this.permitDataInput)

    // Fetch system configuration
    try {
      this.systemConfig = await this.configService.getAllConfigurations();
      console.log('System config loaded:', this.systemConfig);
    } catch (error) {
      console.error('Failed to load system configuration:', error);
    }

    this.initializePermitData();
    console.log('=== AFTER INIT ===');
    console.log('Final conditions array:', this.conditions);
    console.log('Conditions length:', this.conditions?.length);
    console.log('Has error?', this.hasError);
  }

  getLicenseTypeName(): string {
    if (this.permitDataInput?.coreLicenseType?.name) {
      return this.permitDataInput.coreLicenseType.name;
    } else if (this.permitDataInput?.coreLicenseApplication?.coreLicenseType?.name) {
      return this.permitDataInput.coreLicenseApplication.coreLicenseType.name;
    } else if (this.permitDataInput?.license?.coreLicenseApplication?.coreLicenseType?.name) {
      return this.permitDataInput.license.coreLicenseApplication.coreLicenseType.name;
    }
    return '';
  }

  getFormTitle(): string {
    if (this.hasError) {
      return 'LICENSE FORM - DATA ERROR';
    }

    const licenseTypeName = this.getLicenseTypeName();

    if (!licenseTypeName) {
      throw new Error('License type information is missing');
    }

    const licenseType = licenseTypeName.toLowerCase();

    // Extract core type (ignoring new/renewal/transfer/variation)
    if (licenseType.includes('easement')) {
      return 'FORM C6 - CERTIFICATE OF AN EASEMENT';
    }

    if (licenseType.includes('ground water')) {
      return 'FORM C2 - GROUND WATER ABSTRACTION PERMIT';
    }

    if (licenseType.includes('surface water')) {
      return 'FORM C1 - SURFACE WATER ABSTRACTION PERMIT';
    }

    if (licenseType.includes('effluent discharge')) {
      return 'FORM C5 - EFFLUENT DISCHARGE PERMIT';
    }

    if (licenseType.includes('drilling')) {
      return 'FORM C3 - BOREHOLE DRILLING PERMIT';
    }

    if (licenseType.includes('rehabilitation')) {
      return 'FORM C4 - BOREHOLE REHABILITATION PERMIT';
    }

    if (licenseType.includes('borehole')) {
      return 'FORM C4 - BOREHOLE CONSTRUCTION PERMIT';
    }

    // No default fallback - throw error
    throw new Error('Unrecognized license type');
  }

  getAuthorizationText(): string {
    const licenseTypeName = this.getLicenseTypeName();
    const licenseType = licenseTypeName.toLowerCase();

    // Ground Water Abstraction Permit
    if (licenseType.includes('ground water')) {
      return 'You are granted a licence in respect of abstraction of groundwater using submersible pump';
    }

    // Surface Water Abstraction Permit
    if (licenseType.includes('surface water')) {
      return 'You are granted a licence in respect of extraction of surface water using centrifugal pump';
    }

    // Effluent Discharge Permit
    if (licenseType.includes('effluent discharge')) {
      return ''; // Statutory notice is now displayed at the top, before permit number
    }

    // Borehole Drilling Permit
    if (licenseType.includes('drilling')) {
      return 'You are authorized to operate the business of drilling boreholes in Malawi.';
    }

    // Borehole Rehabilitation Permit
    if (licenseType.includes('rehabilitation')) {
      return 'You are authorized to carry out borehole rehabilitation works.';
    }

    // Borehole Construction Permit
    if (licenseType.includes('borehole')) {
      return 'You are authorized to carry out the following works:';
    }

    // Default fallback
    return 'You are authorized to undertake the activities specified in this permit.';
  }

  getConstructionWorks(): string[] {
    return [
      'Pump installation',
      'Washing slab',
      'Apron',
      'Bucket stand',
      'Soak way and soak pit'
    ];
  }

  getPurposeText(): string {
    try {
      // Check formSpecificData first (contains waterUses array)
      const formData = this.permitDataInput?.coreLicenseApplication?.formSpecificData ||
                      this.permitDataInput?.license?.coreLicenseApplication?.formSpecificData;

      if (formData) {
        const formDataObj = typeof formData === 'string' ? JSON.parse(formData) : formData;

        if (formDataObj.waterUses && Array.isArray(formDataObj.waterUses)) {
          const purposes = formDataObj.waterUses.flatMap((item: any) => {
            if (Array.isArray(item.use)) {
              return item.use;
            } else if (item.use) {
              return [item.use];
            } else if (item.useType) {
              return [item.useType];
            }
            return [];
          }).filter(Boolean);

          if (purposes.length > 0) {
            return purposes.join(', ');
          }
        }
      }

      // Fallback to applicationMetadata
      const metadata = this.permitDataInput?.coreLicenseApplication?.applicationMetadata ||
                      this.permitDataInput?.license?.coreLicenseApplication?.applicationMetadata;

      if (metadata) {
        const metadataObj = typeof metadata === 'string' ? JSON.parse(metadata) : metadata;

        if (metadataObj.waterUses && Array.isArray(metadataObj.waterUses)) {
          const purposes = metadataObj.waterUses.map((use: any) =>
            use.useType || use.use || use.coreWaterUse || use.purpose || use
          ).filter(Boolean);

          if (purposes.length > 0) {
            return purposes.join(', ');
          }
        }
      }
    } catch (e) {
      console.error('Error parsing purpose:', e);
    }
    return 'Purpose not specified';
  }

  getLocationText(): string {
    try {
      // Check formSpecificData first
      const formData = this.permitDataInput?.coreLicenseApplication?.formSpecificData ||
                      this.permitDataInput?.license?.coreLicenseApplication?.formSpecificData;

      if (formData) {
        const formDataObj = typeof formData === 'string' ? JSON.parse(formData) : formData;

        const village = formDataObj.village || formDataObj.sourceVillage || formDataObj.destVillage;
        const ta = formDataObj.traditionalAuthority || formDataObj.ta || formDataObj.sourceTa;
        const district = formDataObj.district || formDataObj.sourceDistrict || formDataObj.destDistrict;

        if (village || ta || district) {
          return `Village: ${village || 'N/A'}, T/A: ${ta || 'N/A'}, District: ${district || 'N/A'}`;
        }
      }

      // Fallback to locationInfo
      const locationInfo = this.permitDataInput?.coreLicenseApplication?.locationInfo ||
                          this.permitDataInput?.license?.coreLicenseApplication?.locationInfo;

      if (locationInfo) {
        const locationObj = typeof locationInfo === 'string' ? JSON.parse(locationInfo) : locationInfo;

        const village = locationObj.village || locationObj.sourceVillage || locationObj.destVillage || 'N/A';
        const ta = locationObj.traditionalAuthority || locationObj.ta || locationObj.sourceTa || 'N/A';
        const district = locationObj.district || locationObj.sourceDistrict || locationObj.destDistrict || 'N/A';

        return `Village: ${village}, T/A: ${ta}, District: ${district}`;
      }
    } catch (e) {
      console.error('Error parsing location:', e);
    }
    return 'Location not specified';
  }

  getCoordinatesText(): string {
    try {
      // Check formSpecificData first
      const formData = this.permitDataInput?.coreLicenseApplication?.formSpecificData ||
                      this.permitDataInput?.license?.coreLicenseApplication?.formSpecificData;

      if (formData) {
        const formDataObj = typeof formData === 'string' ? JSON.parse(formData) : formData;

        const coords = formDataObj.gpsCoordinates ||
                      formDataObj.coordinates ||
                      formDataObj.waterSourceCoordinates ||
                      formDataObj.dischargePointCoordinates ||
                      formDataObj.locationCoordinates;

        if (coords) {
          return coords;
        }
      }

      // Fallback to locationInfo
      const locationInfo = this.permitDataInput?.coreLicenseApplication?.locationInfo ||
                          this.permitDataInput?.license?.coreLicenseApplication?.locationInfo;

      if (locationInfo) {
        const locationObj = typeof locationInfo === 'string' ? JSON.parse(locationInfo) : locationInfo;

        const coords = locationObj.gpsCoordinates ||
                      locationObj.waterSourceCoordinates ||
                      locationObj.dischargePointCoordinates ||
                      locationObj.locationCoordinates ||
                      locationObj.coordinates;

        if (coords) {
          return coords;
        }
      }
    } catch (e) {
      console.error('Error parsing coordinates:', e);
    }
    return 'Coordinates not specified';
  }

  getAbstractionDetails(): string {
    // TODO: Get from application data - for surface water
    return 'from Nthondo Kaunemo Dam';
  }

  getConditionIntroText(): string {
    const licenseTypeName = this.getLicenseTypeName();
    const licenseType = licenseTypeName.toLowerCase();

    if (licenseType.includes('ground water') || licenseType.includes('surface water')) {
      return 'In addition to the conditions specified in the Act and any other law in force, this licence is subject to the following conditions—';
    }

    if (licenseType.includes('drilling')) {
      return 'In addition to the conditions specified in Regulation 70 of the Water Resources Regulations, this permit is subject to the following conditions:';
    }

    if (licenseType.includes('borehole')) {
      return 'In addition to the extra conditions specified in the Water Resources Regulations and other laws in force, this permit is subject to the following conditions:';
    }

    return 'This permit is subject to the following conditions:';
  }

  getValidityDuration(): string {
    if (this.hasError) {
      return 'DURATION UNAVAILABLE';
    }

    const licenseTypeName = this.getLicenseTypeName();
    const licenseType = licenseTypeName.toLowerCase();

    // Return specific duration text based on license type as per official samples
    if (licenseType.includes('ground water')) {
      return 'five years';
    }

    if (licenseType.includes('surface water')) {
      return 'five years';
    }

    if (licenseType.includes('effluent discharge')) {
      return 'two years';
    }

    if (licenseType.includes('drilling')) {
      return 'one year';
    }

    if (licenseType.includes('borehole')) {
      return 'one year';
    }

    // Fallback: calculate if needed
    let issueDate = null;
    let expiryDate = null;

    if (this.permitDataInput?.issueDate && this.permitDataInput?.expiryDate) {
      issueDate = this.permitDataInput.issueDate;
      expiryDate = this.permitDataInput.expiryDate;
    } else if (this.permitDataInput?.license?.dateIssued && this.permitDataInput?.license?.expirationDate) {
      issueDate = this.permitDataInput.license.dateIssued;
      expiryDate = this.permitDataInput.license.expirationDate;
    } else if (this.permitDataInput?.dateIssued && this.permitDataInput?.expirationDate) {
      issueDate = this.permitDataInput.dateIssued;
      expiryDate = this.permitDataInput.expirationDate;
    }

    if (!issueDate || !expiryDate) {
      return 'period specified';
    }

    try {
      const issueDateObj = new Date(issueDate);
      const expiryDateObj = new Date(expiryDate);

      if (isNaN(issueDateObj.getTime()) || isNaN(expiryDateObj.getTime())) {
        return 'period specified';
      }

      const timeDifference = expiryDateObj.getTime() - issueDateObj.getTime();
      const totalDays = Math.ceil(timeDifference / (1000 * 3600 * 24));

      if (totalDays <= 0) {
        return 'period specified';
      }

      return this.formatDurationText(totalDays);
    } catch (error) {
      return 'period specified';
    }
  }

  private formatDurationText(totalDays: number): string {
    let years = Math.floor(totalDays / 365);
    let remainingAfterYears = totalDays % 365;
    let months = Math.floor(remainingAfterYears / 30);

    // Convert 12+ months to years
    if (months >= 12) {
      years += Math.floor(months / 12);
      months = months % 12;
    }

    const parts: string[] = [];

    if (years > 0) {
      parts.push(`${years} ${years === 1 ? 'year' : 'years'}`);
    }

    if (months > 0) {
      parts.push(`${months} ${months === 1 ? 'month' : 'months'}`);
    }

    // Handle edge cases
    if (parts.length === 0) {
      if (totalDays <= 7) {
        return `${totalDays} ${totalDays === 1 ? 'day' : 'days'}`;
      } else if (totalDays < 60) {
        const weeks = Math.floor(totalDays / 7);
        return `${weeks} ${weeks === 1 ? 'week' : 'weeks'}`;
      } else {
        return 'two months'; // Approximate for edge cases
      }
    }

    // Join parts naturally
    if (parts.length === 1) {
      return parts[0];
    } else {
      return parts.join(' ');
    }
  }

  initializePermitData() {
    try {
      this.hasError = false;
      this.errorMessage = '';
      this.missingFields = [];

      if (!this.permitDataInput) {
        throw new Error('No permit data provided');
      }

      // Handle different data structure possibilities
      let clientInfo = null;
      let permitNumber = '';
      let issueDate = '';
      let expiryDate = '';
      let companyName = '';
      let companyAddress = '';


      // Try to parse clientInfo from different possible locations
      if (this.permitDataInput.license?.coreLicenseApplication?.clientInfo) {
        try {
          clientInfo = JSON.parse(this.permitDataInput.license.coreLicenseApplication.clientInfo);
        } catch (e) {
          throw new Error('Failed to parse client information from license data');
        }
      } else if (this.permitDataInput.clientInfo) {
        try {
          clientInfo = typeof this.permitDataInput.clientInfo === 'string'
            ? JSON.parse(this.permitDataInput.clientInfo)
            : this.permitDataInput.clientInfo;
        } catch (e) {
          throw new Error('Failed to parse client information');
        }
      }

      // Get permit number - required field
      if (this.permitDataInput.license?.licenseNumber) {
        permitNumber = this.permitDataInput.license.licenseNumber;
      } else if (this.permitDataInput.permitNumber) {
        permitNumber = this.permitDataInput.permitNumber;
      } else {
        this.missingFields.push('License Number');
      }

      // Get dates - required fields
      if (this.permitDataInput.license?.dateIssued && this.permitDataInput.license?.expirationDate) {
        issueDate = this.permitDataInput.license.dateIssued;
        expiryDate = this.permitDataInput.license.expirationDate;
      } else if (this.permitDataInput.issueDate && this.permitDataInput.expiryDate) {
        issueDate = this.permitDataInput.issueDate;
        expiryDate = this.permitDataInput.expiryDate;
      } else {
        if (!issueDate) this.missingFields.push('Issue Date');
        if (!expiryDate) this.missingFields.push('Expiration Date');
      }

      // Get company information - required fields
      companyName = clientInfo?.companyName || clientInfo?.clientName || this.permitDataInput.applicantName || this.permitDataInput.sourceOwnerFullname;
      companyAddress = clientInfo?.companyAddress || clientInfo?.address || this.permitDataInput.companyAddress;

      // if (!companyName) this.missingFields.push('Company Name');
      // if (!companyAddress) this.missingFields.push('Company Address');

      // Check if we have required fields
      if (this.missingFields.length > 0) {
        throw new Error(`Missing required fields: ${this.missingFields.join(', ')}`);
      }
      console.log(this.permitDataInput)
      // Use provided permit data
      this.permitData = {
        permitNumber: permitNumber,
        companyName: this.permitDataInput.license.firstName+ " " + this.permitDataInput.license.lastName,
        firstName:this.permitDataInput.license.firstName,
        latName:this.permitDataInput.license.lastName,

        companyAddress: companyAddress,
        issueDate: this.formatDate(issueDate),
        expiryDate: this.formatDate(expiryDate),
        directorName: this.permitDataInput.directorName || 'Dwight Kambuku PhD',
        contactPhone: this.permitDataInput.contactPhone || '+265 (0) 995 511 963',
        contactEmail: this.permitDataInput.contactEmail || 'ceo@nwra.mw'
      };

      // Generate QR code data
      this.qrData = this.permitDataInput.qrCodeData || this.generateDefaultQRData();

      // Extract assessment data
      if (this.permitDataInput?.coreLicenseApplication?.coreLicenseAssessment) {
        this.assessmentData = this.permitDataInput.coreLicenseApplication.coreLicenseAssessment;
      } else if (this.permitDataInput?.license?.coreLicenseApplication?.coreLicenseAssessment) {
        this.assessmentData = this.permitDataInput.license.coreLicenseApplication.coreLicenseAssessment;
      }
      console.log('=== ASSESSMENT DATA ===');
      console.log('Assessment Data:', this.assessmentData);

      console.log('=== SETTING CONDITIONS ===');
      console.log('permitDataInput.conditionsText:', this.permitDataInput.conditionsText);

      // Set conditions based on license type
      // Ignore generic placeholder text from backend
      const hasRealConditions = this.permitDataInput.conditionsText &&
                                !this.permitDataInput.conditionsText.startsWith('License conditions and terms for permit');

      if (hasRealConditions) {
        console.log('Using conditionsText from permitDataInput');
        this.conditions = this.permitDataInput.conditionsText.split('\n').filter((c: string) => c.trim());
      } else {
        console.log('Generating default conditions...');
        // Get license type to determine appropriate conditions
        let licenseTypeName = '';
        console.log('Checking for license type in permitDataInput...');
        console.log('permitDataInput structure:', {
          hasCoreLicenseType: !!this.permitDataInput?.coreLicenseType,
          hasCoreLicenseApplication: !!this.permitDataInput?.coreLicenseApplication,
          hasLicense: !!this.permitDataInput?.license
        });

        if (this.permitDataInput?.coreLicenseType?.name) {
          licenseTypeName = this.permitDataInput.coreLicenseType.name;
          console.log('Found license type in coreLicenseType');
        } else if (this.permitDataInput?.coreLicenseApplication?.coreLicenseType?.name) {
          licenseTypeName = this.permitDataInput.coreLicenseApplication.coreLicenseType.name;
          console.log('Found license type in coreLicenseApplication.coreLicenseType');
        } else if (this.permitDataInput?.license?.coreLicenseApplication?.coreLicenseType?.name) {
          licenseTypeName = this.permitDataInput.license.coreLicenseApplication.coreLicenseType.name;
          console.log('Found license type in license.coreLicenseApplication.coreLicenseType');
        }
        console.log('=== LICENSE TYPE ===');
        console.log('License Type Name:', licenseTypeName);
        console.log('About to call getDefaultConditions...');
        this.conditions = this.getDefaultConditions(licenseTypeName);
        console.log('=== CONDITIONS AFTER getDefaultConditions ===');
        console.log('Generated Conditions:', this.conditions);
        console.log('Conditions length:', this.conditions?.length);
      }

    } catch (error: any) {
      this.hasError = true;
      this.errorMessage = error.message || 'Failed to initialize license data';
      console.error('License data initialization error:', error);
    }
  }

  private formatDate(dateString: string): string {
    if (!dateString) return '';
    try {
      const date = new Date(dateString);
      const day = date.getDate();
      const month = date.toLocaleDateString('en-GB', { month: 'long' });
      const year = date.getFullYear();

      // Add ordinal suffix (1st, 2nd, 3rd, 4th, etc.)
      const ordinal = this.getOrdinalSuffix(day);

      return `${day}${ordinal} ${month} ${year}`;
    } catch {
      return dateString;
    }
  }

  private getOrdinalSuffix(day: number): string {
    if (day > 3 && day < 21) return 'th';
    switch (day % 10) {
      case 1: return 'st';
      case 2: return 'nd';
      case 3: return 'rd';
      default: return 'th';
    }
  }

  private formatCurrency(amount: number): string {
    if (!amount || amount === 0) return 'Zero Kwacha (MK0.00)';

    // Convert number to words (basic implementation)
    const amountStr = amount.toFixed(2);
    const formattedAmount = `MK ${amount.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

    // For display, we'll show both text and numeric format
    return `${this.numberToWords(amount)} (${formattedAmount})`;
  }

  private numberToWords(num: number): string {
    if (num === 0) return 'Zero Kwacha';

    const ones = ['', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine'];
    const tens = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety'];
    const teens = ['Ten', 'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen', 'Seventeen', 'Eighteen', 'Nineteen'];

    const convertLessThanThousand = (n: number): string => {
      if (n === 0) return '';
      if (n < 10) return ones[n];
      if (n < 20) return teens[n - 10];
      if (n < 100) return tens[Math.floor(n / 10)] + (n % 10 !== 0 ? ' ' + ones[n % 10] : '');
      return ones[Math.floor(n / 100)] + ' Hundred' + (n % 100 !== 0 ? ' and ' + convertLessThanThousand(n % 100) : '');
    };

    let wholePart = Math.floor(num);
    const decimalPart = Math.round((num - wholePart) * 100);

    let result = '';

    if (wholePart >= 1000000) {
      const millions = Math.floor(wholePart / 1000000);
      result += convertLessThanThousand(millions) + ' Million ';
      wholePart %= 1000000;
    }

    if (wholePart >= 1000) {
      const thousands = Math.floor(wholePart / 1000);
      result += convertLessThanThousand(thousands) + ' Thousand ';
      wholePart %= 1000;
    }

    if (wholePart > 0) {
      result += convertLessThanThousand(wholePart) + ' ';
    }

    result = result.trim() + ' Kwacha';

    if (decimalPart > 0) {
      result += ' and ' + convertLessThanThousand(decimalPart) + ' Tambala';
    }

    return result;
  }

  private generateDefaultQRData(): string {
    return `NWRA BOREHOLE PERMIT
Number: ${this.permitData.permitNumber}
Holder: ${this.permitData.companyName}
Valid: ${this.permitData.issueDate} to ${this.permitData.expiryDate}`;
  }

  private getDefaultConditions(licenseTypeName: string = ''): string[] {
    console.log('=== GET DEFAULT CONDITIONS ===');
    console.log('License Type Name Input:', licenseTypeName);
    const licenseType = licenseTypeName.toLowerCase();
    console.log('License Type Lowercase:', licenseType);
    console.log('Assessment Data in getDefaultConditions:', this.assessmentData);

    // Ground Water Abstraction Permit
    if (licenseType.includes('ground water')) {
      console.log('MATCHED: Ground Water License');
      const waterVolume = this.assessmentData?.rentalQuantity
        ? `${this.assessmentData.rentalQuantity} m³ per day`
        : '30 m³/day';

      const annualCharges = this.assessmentData?.calculatedAnnualRental
        ? this.formatCurrency(this.assessmentData.calculatedAnnualRental)
        : 'Ten Thousand Kwacha (MK10,000.00)';

      console.log('Water Volume:', waterVolume);
      console.log('Annual Charges:', annualCharges);

      const conditions = [
        'the licence is granted for a period not exceeding 5 years',
        `the maximum amount of water which may be taken is ${waterVolume}`,
        `annual water charges to be paid is: ${annualCharges}`,
        'the installation and use of water level measuring device'
      ];
      console.log('Generated Conditions:', conditions);
      return conditions;
    }

    // Surface Water Abstraction Permit
    if (licenseType.includes('surface water')) {
      console.log('MATCHED: Surface Water License');
      const waterVolume = this.assessmentData?.rentalQuantity
        ? `${this.assessmentData.rentalQuantity} m³ per day`
        : '5 m³/day';

      const annualCharges = this.assessmentData?.calculatedAnnualRental
        ? this.formatCurrency(this.assessmentData.calculatedAnnualRental)
        : 'Ten thousand kwacha (MK10,000.00)';

      console.log('Water Volume:', waterVolume);
      console.log('Annual Charges:', annualCharges);

      const conditions = [
        'the licence is granted for a period not exceeding 5 years.',
        `the maximum amount of water which may be taken is ${waterVolume}`,
        `annual water charges to be paid: ${annualCharges}`,
        'the installation and use of water flow measuring devices',
        'contributing to management and conservation of catchment area(s) through afforestation programme'
      ];
      console.log('Generated Conditions:', conditions);
      return conditions;
    }

    // Effluent Discharge Permit
    if (licenseType.includes('effluent discharge')) {
      console.log('MATCHED: Effluent Discharge Permit');
      const dischargeRate = this.assessmentData?.rentalQuantity
        ? `${this.assessmentData.rentalQuantity} m³ per day`
        : '100 m³ per day';

      const annualCharges = this.assessmentData?.calculatedAnnualRental
        ? this.formatCurrency(this.assessmentData.calculatedAnnualRental)
        : 'One hundred forty-three thousand seven hundred eighteen kwacha and seventy-five tambala (MK 143,718.75)';

      console.log('Discharge Rate:', dischargeRate);
      console.log('Annual Charges:', annualCharges);

      const conditions = [
        'The discharger shall provide and maintain facilities which will enable the Authority\'s representatives to take flow measurements of the final waste effluent, which is discharged to the outlet',
        'The permit holder shall identify the waste stream(s) that shall be treated and/or discharged from any other and provide a visible notch, mark, or device indicating the level equivalent to the maximum instantaneous permitted flow',
        'The permit holder shall provide and maintain facilities which shall enable the Authority\'s representatives to take discrete or composite samples of final waste effluent which is discharged at the outlet',
        'The permit holder shall provide to the Authority\'s satisfaction a drawing showing the precise location of the facilities provided to meet discharge monitoring conditions (2) and (3) and the conditions above',
        'Facilities shall be provided for the safe and convenient access to enable the Authority\'s representatives at any time to take samples, carry out flow measurements and ensure compliance with the conditions this permit are complied with',
        `The effluent discharge rate shall not exceed ${dischargeRate}`,
        'Effluent wastewater, raw or treated shall not be allowed to spill at any point in the course of conveyance and shall only be disposed of in the manner prescribed in this permit',
        'Prior to discharge into the environment, the discharge composition (effluent concentration) shall be within Malawi Standard limits - within tolerance limits for Industrial effluent (see attached separate sheet)',
        'The client shall facilitate and fund quarterly monitoring exercise for this and all other discharge licences that have been granted in their favour.',
        `Annual effluent discharge charges to be paid: ${annualCharges}`
      ];
      console.log('Generated Conditions:', conditions);
      return conditions;
    }

    // Borehole Drilling Permit
    if (licenseType.includes('drilling')) {
      return [
        'Backfill dry boreholes when encountered',
        'Compile and submit all drilling data to the National Water Resources Authority',
        'Adhere to all standard borehole specifications',
        'Share all strange hydrogeological encounters with the National Water Resources Authority',
        'Do not drill boreholes for clients who do not have a groundwater abstraction permit duly granted by the National Water Resources Authority'
      ];
    }

    // Borehole Rehabilitation Permit
    if (licenseType.includes('rehabilitation')) {
      return [
        'Follow the standard specifications unless the respective project has its own recommended specifications',
        'Compile and submit all rehabilitation data to the National Water Resources Authority',
        'Adhere to all standard borehole rehabilitation specifications',
        'Report any changes in water quality or yield to the National Water Resources Authority',
        'Ensure proper sealing and casing during rehabilitation works'
      ];
    }

    // Borehole Construction Permit
    if (licenseType.includes('borehole')) {
      return [
        'Follow the standard specifications unless the respective project has its own recommended specifications',
        'Compile and submit all construction and installation data to the National Water Resources Authority',
        'Share information on all new pump types installed under this permit other than the standardized pumps',
        'Ensure that the clients fit all motorised pumps with flow meters as required by law'
      ];
    }

    // Default fallback
    return [
      'Comply with all conditions specified in the Water Resources Act',
      'Submit required reports to NWRA as stipulated',
      'Allow NWRA officers access for inspection',
      'Notify NWRA of any changes to operations'
    ];
  }

  async generatePDF() {
    const element = document.getElementById('permit-content');
    const button = document.querySelector('button');

    if (button) button.style.display = 'none';

    // Create watermark canvas
    const watermark = await this.createWatermark();

    html2canvas(element!, {
      scale: 2,
      logging: false,
      useCORS: true,
      backgroundColor: '#ffffff'
    }).then(canvas => {
      const pdf = new jsPDF('p', 'mm', 'a4'); // Portrait mode
      const imgProps = pdf.getImageProperties(canvas);
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = (imgProps.height * pdfWidth) / imgProps.width;

      // Add watermark first
      pdf.addImage(watermark, 'PNG', 0, 0, pdfWidth, pdfHeight, undefined, 'FAST');

      // Add main content
      pdf.addImage(canvas, 'PNG', 0, 0, pdfWidth, pdfHeight, undefined, 'FAST');

      pdf.save(`Borehole_Permit_${this.permitData.permitNumber}.pdf`);

      if (button) button.style.display = 'block';
    });
  }

  private createWatermark(): Promise<string> {
    return new Promise((resolve) => {
      const canvas = document.createElement('canvas');
      canvas.width = 600;
      canvas.height = 800;
      const ctx = canvas.getContext('2d')!;

      // Create watermark image
      const img = new Image();
      img.src = '/logo_docs.png'; // NWRA logo
      img.onload = () => {
        ctx.globalAlpha = 0.25; // Increased opacity for better visibility

        // Draw single centered watermark
        const logoSize = 400;
        const x = (canvas.width - logoSize) / 2;
        const y = (canvas.height - logoSize) / 2;

        ctx.drawImage(img, x, y, logoSize, logoSize);

        resolve(canvas.toDataURL('image/png'));
      };

      // Fallback if image fails to load
      img.onerror = () => {
        ctx.globalAlpha = 0.25;
        ctx.font = '72px Arial';
        ctx.fillStyle = '#000000';
        ctx.textAlign = 'center';

        // Create single centered text watermark
        const centerX = canvas.width / 2;
        const centerY = canvas.height / 2;

        ctx.fillText('NWRA', centerX, centerY);
        ctx.fillText('OFFICIAL', centerX, centerY + 80);

        resolve(canvas.toDataURL('image/png'));
      };
    });
  }
}
