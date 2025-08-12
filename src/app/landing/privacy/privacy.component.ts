import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { COMMON_MODULES } from '../../custom-material/custom-material.module';

@Component({
  selector: 'app-privacy',
  standalone: true,
  imports: [COMMON_MODULES],
  templateUrl: './privacy.component.html',
  styleUrl: './privacy.component.scss'
})
export class PrivacyComponent {
  lastUpdated = new Date().toLocaleDateString();
}