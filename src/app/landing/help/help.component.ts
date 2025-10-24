import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatExpansionModule } from '@angular/material/expansion';
import { Router } from '@angular/router';
import { COMMON_MODULES } from '../../custom-material/custom-material.module';
import { ConfigService } from '../../shared/services/config.service';
import { SysConfig } from '../../shared/schema/sys-config';

@Component({
  selector: 'app-help',
  standalone: true,
  imports: [COMMON_MODULES],
  templateUrl: './help.component.html',
  styleUrl: './help.component.scss'
})
export class HelpComponent implements OnInit {
  config: SysConfig | null = null;
  isLoadingConfig = true;

  constructor(
    private router: Router,
    private configService: ConfigService
  ) {}

  ngOnInit(): void {
    this.loadConfiguration();
  }

  async loadConfiguration(): Promise<void> {
    try {
      this.config = await this.configService.getPublicConfiguration();
      this.isLoadingConfig = false;
    } catch (error) {
      console.error('Error loading configuration:', error);
      this.isLoadingConfig = false;
    }
  }

  // Navigate to documentation sections
  navigateToDocumentation(section: string) {
    this.router.navigate(['/documentation'], { fragment: section });
  }

  faqs = [
    {
      question: 'How do I apply for a water license?',
      answer: 'You can apply for a water license by registering on our e-services portal and following the application process. You will need to provide relevant documents and pay the required fees.'
    },
    {
      question: 'What documents are required for license application?',
      answer: 'Required documents typically include: proof of identity, land ownership documents, technical drawings or plans, environmental impact assessment (if applicable), and payment receipts.'
    },
    {
      question: 'How long does the license approval process take?',
      answer: 'The approval process typically takes 30-60 days depending on the type of license and completeness of your application. Complex applications may take longer.'
    },
    {
      question: 'How can I check the status of my application?',
      answer: 'You can log into your account on the e-services portal to track the status of your application in real-time.'
    },
    {
      question: 'What are the fees for different license types?',
      answer: 'License fees vary depending on the type and scale of water use. Please refer to our fee structure document or contact our offices for detailed pricing information.'
    }
  ];
}