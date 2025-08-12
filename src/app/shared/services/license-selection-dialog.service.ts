import { Injectable } from '@angular/core';
import { MatDialog, MatDialogRef } from '@angular/material/dialog';
import { Observable } from 'rxjs';
import { LicenseSelectionDialogComponent, LicenseSelectionData } from '../dialogs/license-selection-dialog.component';
import { CoreLicenseTypeService } from './core-license-type.service';
import { NotificationService } from './notification.service';

export interface LicenseSelectionConfig {
  title?: string;
  subtitle?: string;
  filterType?: 'new' | 'renewal' | 'variation' | 'transfer' | 'all';
  showImage?: boolean;
  cardMinWidth?: number;
  descriptionLimit?: number;
  width?: string;
  maxWidth?: string;
  maxHeight?: string;
}

@Injectable({
  providedIn: 'root'
})
export class LicenseSelectionDialogService {

  constructor(
    private dialog: MatDialog,
    private licenseTypeService: CoreLicenseTypeService,
    private notificationService: NotificationService
  ) {}

  /**
   * Opens a license selection dialog with the specified configuration
   * @param config Configuration options for the dialog
   * @returns Observable that emits the dialog result
   */
  async openLicenseSelectionDialog(config: LicenseSelectionConfig = {}): Promise<Observable<any>> {
    try {
      // Fetch licenses from the service
      const allLicenses = await this.licenseTypeService.getAll();
      
      // Filter licenses based on type
      let filteredLicenses = allLicenses;
      switch (config.filterType) {
        case 'new':
          filteredLicenses = allLicenses.filter(it => it.name.startsWith("New"));
          break;
        case 'renewal':
          filteredLicenses = allLicenses.filter(it => it.name.startsWith("Renewal"));
          break;
        case 'variation':
          filteredLicenses = allLicenses.filter(it => it.name.endsWith("variation"));
          break;
        case 'transfer':
          filteredLicenses = allLicenses.filter(it => it.name.startsWith("Transfer"));
          break;
        case 'all':
        default:
          filteredLicenses = allLicenses;
          break;
      }

      if (filteredLicenses.length === 0) {
        this.notificationService.warn('No License Types', 
          `No ${config.filterType || 'license'} types are currently available.`);
        throw new Error('No licenses available');
      }

      // Prepare dialog data
      const dialogData: LicenseSelectionData = {
        licenses: filteredLicenses,
        notificationService: this.notificationService,
        title: config.title,
        subtitle: config.subtitle,
        filterType: config.filterType,
        showImage: config.showImage,
        cardMinWidth: config.cardMinWidth,
        descriptionLimit: config.descriptionLimit
      };

      // Open dialog
      const dialogRef: MatDialogRef<LicenseSelectionDialogComponent> = this.dialog.open(
        LicenseSelectionDialogComponent, 
        {
          width: config.width || '900px',
          maxWidth: config.maxWidth || '95vw',
          maxHeight: config.maxHeight || '95vh',
          data: dialogData
        }
      );

      return dialogRef.afterClosed();

    } catch (error) {
      console.error('Error loading license types:', error);
      this.notificationService.error('Error', 'Failed to load license types. Please try again.');
      throw error;
    }
  }

  /**
   * Quick method to open new license selection dialog
   */
  async openNewLicenseDialog(): Promise<Observable<any>> {
    return this.openLicenseSelectionDialog({
      title: 'New License Application',
      subtitle: 'Choose the type of water permit license you want to apply for',
      filterType: 'new'
    });
  }

  /**
   * Quick method to open renewal license selection dialog
   */
  async openRenewalLicenseDialog(): Promise<Observable<any>> {
    return this.openLicenseSelectionDialog({
      title: 'License Renewal',
      subtitle: 'Choose the type of license you want to renew',
      filterType: 'renewal'
    });
  }

  /**
   * Quick method to open variation license selection dialog
   */
  async openVariationLicenseDialog(): Promise<Observable<any>> {
    return this.openLicenseSelectionDialog({
      title: 'License Variation',
      subtitle: 'Choose the type of license variation you want to apply for',
      filterType: 'variation'
    });
  }

  /**
   * Quick method to open transfer license selection dialog
   */
  async openTransferLicenseDialog(): Promise<Observable<any>> {
    return this.openLicenseSelectionDialog({
      title: 'License Transfer',
      subtitle: 'Choose the type of license you want to transfer',
      filterType: 'transfer'
    });
  }
}