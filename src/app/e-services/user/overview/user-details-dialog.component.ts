import { Component, Inject } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { SysUserAccount } from '../../../shared/schema/sys-user-account';
import { COMMON_MODULES } from '../../../custom-material/custom-material.module';

@Component({
  selector: 'app-user-details-dialog',
  standalone: true,
  imports: [...COMMON_MODULES],
  templateUrl: './user-details-dialog.component.html',
  styleUrl: './user-details-dialog.component.scss'
})
export class UserDetailsDialogComponent {
  constructor(
    public dialogRef: MatDialogRef<UserDetailsDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: { user: SysUserAccount }
  ) {}

  onClose(): void {
    this.dialogRef.close();
  }

  onEdit(): void {
    this.dialogRef.close({ action: 'edit', user: this.data.user });
  }

  getStatusClass(status: string): string {
    if (!status) return 'bg-gray-100 text-gray-800';
    
    const statusLower = status.toLowerCase();
    
    if (statusLower.includes('active') || statusLower.includes('enabled')) {
      return 'bg-green-100 text-green-800';
    }
    if (statusLower.includes('inactive') || statusLower.includes('disabled')) {
      return 'bg-red-100 text-red-800';
    }
    if (statusLower.includes('pending') || statusLower.includes('waiting')) {
      return 'bg-yellow-100 text-yellow-800';
    }
    if (statusLower.includes('suspended') || statusLower.includes('blocked')) {
      return 'bg-orange-100 text-orange-800';
    }
    if (statusLower.includes('expired')) {
      return 'bg-purple-100 text-purple-800';
    }
    
    return 'bg-gray-100 text-gray-800';
  }
}