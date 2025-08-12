import { Component, inject } from '@angular/core';
import { MatDialogRef, MatDialogTitle, MatDialogContent, MatDialogActions } from '@angular/material/dialog';
import { COMMON_MODULES } from '../../../custom-material/custom-material.module';

@Component({
  selector: 'app-search-dialog',
  standalone: true,
  imports: [COMMON_MODULES, MatDialogTitle, MatDialogContent, MatDialogActions],
  templateUrl: './search-dialog.html',
  styleUrl: './search-dialog.scss'
})
export class SearchDialog {
  searchQuery = '';
  dialogRef = inject(MatDialogRef<SearchDialog>);

  onSearch(): void {
    if (this.searchQuery.trim()) {
      this.dialogRef.close(this.searchQuery);
    }
  }

  onClose(): void {
    this.dialogRef.close();
  }
}