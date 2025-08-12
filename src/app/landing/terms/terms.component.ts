import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { COMMON_MODULES } from '../../custom-material/custom-material.module';

@Component({
  selector: 'app-terms',
  standalone: true,
  imports: [COMMON_MODULES],
  templateUrl: './terms.component.html',
  styleUrl: './terms.component.scss'
})
export class TermsComponent {
  lastUpdated = new Date().toLocaleDateString();
}