import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatExpansionModule } from '@angular/material/expansion';
import { MatTabsModule } from '@angular/material/tabs';
import { MatSidenavModule } from '@angular/material/sidenav';
import { MatListModule } from '@angular/material/list';
import { MatToolbarModule } from '@angular/material/toolbar';
import { RouterModule, ActivatedRoute } from '@angular/router';
import { Location } from '@angular/common';

@Component({
  selector: 'app-documentation',
  standalone: true,
  imports: [
    CommonModule,
    MatIconModule,
    MatCardModule,
    MatButtonModule,
    MatExpansionModule,
    MatTabsModule,
    MatSidenavModule,
    MatListModule,
    MatToolbarModule,
    RouterModule
  ],
  templateUrl: './documentation.component.html',
  styleUrls: ['./documentation.component.scss']
})
export class DocumentationComponent implements OnInit {
  activeSection = 'overview';

  constructor(private location: Location, private route: ActivatedRoute) {}

  ngOnInit() {
    // Set active section based on URL fragment if present
    this.route.fragment.subscribe(fragment => {
      if (fragment) {
        this.activeSection = fragment;
        // Wait for DOM to render, then scroll to section
        setTimeout(() => {
          this.scrollToSection(fragment);
        }, 100);
      }
    });
  }

  goBack() {
    this.location.back();
  }

  scrollToSection(sectionId: string) {
    this.activeSection = sectionId;
    const element = document.getElementById(sectionId);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  }

  faqs = [
    {
      question: 'How do I create an account on the e-services portal?',
      answer: 'Click on "Register" on the login page, fill in your personal details, verify your email address, and wait for account approval from NRWA administrators.'
    },
    {
      question: 'I forgot my password. How do I reset it?',
      answer: 'Click on "Forgot Password" on the login page, enter your email address, and follow the instructions sent to your email to reset your password.'
    },
    {
      question: 'How do I apply for a water license?',
      answer: 'Login to the e-services portal, navigate to "Applications", select the type of license you need, fill out the application form, upload required documents, and submit for processing.'
    },
    {
      question: 'What documents are required for different license types?',
      answer: 'Requirements vary by license type. Generally include: valid ID, land ownership proof, technical drawings, environmental impact assessment (for large projects), and payment receipts.'
    },
    {
      question: 'How can I track my application status?',
      answer: 'Login to your account and go to "My Applications" to view real-time status updates, comments from reviewers, and any additional requirements.'
    },
    {
      question: 'How long does the approval process take?',
      answer: 'Processing times vary: Simple applications (10-21 days), Standard applications (30-45 days), Complex applications (45-90 days). Times may extend if additional information is required.'
    },
    {
      question: 'Can I edit my application after submission?',
      answer: 'Once submitted, applications cannot be edited. However, you can respond to reviewer comments and submit additional documents when requested.'
    },
    {
      question: 'How do I pay application fees?',
      answer: 'Fees can be paid online through the portal using mobile money, bank transfer, or at NRWA offices. Payment receipts must be uploaded to your application.'
    },
    {
      question: 'What happens if my application is rejected?',
      answer: 'You will receive detailed feedback on why the application was rejected. You can address the issues and submit a new application.'
    },
    {
      question: 'How do I renew my existing license?',
      answer: 'Login to the portal, go to "My Licenses", find your expiring license, and click "Renew". Follow the renewal process with updated documents if required.'
    }
  ];

  permitTypes = [
    {
      name: 'Surface Water Abstraction',
      description: 'For extracting water from rivers, lakes, or streams',
      requirements: ['Land ownership proof', 'Technical drawings', 'Water usage calculations', 'Environmental assessment'],
      processing: '30-45 days',
      fee: 'As per 23rd Schedule'
    },
    {
      name: 'Groundwater Abstraction',
      description: 'For extracting water from boreholes or wells',
      requirements: ['Borehole drilling permit', 'Hydrogeological report', 'Water quality test', 'Usage projections'],
      processing: '21-30 days',
      fee: 'Based on volume'
    },
    {
      name: 'Effluent Discharge',
      description: 'For discharging treated water into water bodies',
      requirements: ['Treatment system design', 'Water quality parameters', 'Discharge point coordinates', 'Monitoring plan'],
      processing: '45-60 days',
      fee: 'Based on volume and quality'
    },
    {
      name: 'Borehole Drilling',
      description: 'For drilling new boreholes',
      requirements: ['Site coordinates', 'Geological survey', 'Drilling contractor license', 'Technical specifications'],
      processing: '14-21 days',
      fee: 'Fixed fee per meter'
    }
  ];

  applicationSteps = [
    {
      step: 1,
      title: 'Account Registration',
      description: 'Create your account on the e-services portal and wait for approval',
      details: [
        'Visit the e-services portal',
        'Click "Register" and fill in personal details',
        'Verify your email address',
        'Wait for administrator approval (1-2 business days)',
        'Login with your credentials once approved'
      ]
    },
    {
      step: 2,
      title: 'Document Preparation',
      description: 'Gather all required documents for your license type',
      details: [
        'Review document requirements for your permit type',
        'Obtain certified copies of required documents',
        'Prepare technical drawings and reports',
        'Scan documents in PDF format (max 5MB each)',
        'Ensure all documents are clear and legible'
      ]
    },
    {
      step: 3,
      title: 'Application Submission',
      description: 'Complete and submit your application online',
      details: [
        'Login and navigate to "New Application"',
        'Select your permit type',
        'Fill out the application form completely',
        'Upload all required documents',
        'Review all information before submission',
        'Submit application and note your reference number'
      ]
    },
    {
      step: 4,
      title: 'Fee Payment',
      description: 'Pay the required application and license fees',
      details: [
        'Note the fee amount displayed after submission',
        'Pay via mobile money, bank transfer, or at NRWA offices',
        'Upload payment receipt to your application',
        'Ensure payment reference matches your application',
        'Keep proof of payment for your records'
      ]
    },
    {
      step: 5,
      title: 'Review Process',
      description: 'NRWA reviews your application and conducts assessments',
      details: [
        'Technical team reviews your application',
        'Site inspection may be conducted if required',
        'Stakeholder consultation for major projects',
        'Additional information may be requested',
        'Monitor your application status online'
      ]
    },
    {
      step: 6,
      title: 'Decision and Collection',
      description: 'Receive decision and collect your license if approved',
      details: [
        'Receive email notification of decision',
        'If approved, pay annual license fee',
        'Download digital license from portal',
        'Collect physical certificate from NRWA offices',
        'Begin operations within license conditions'
      ]
    }
  ];

  troubleshooting = [
    {
      issue: 'Cannot login to my account',
      solutions: [
        'Ensure your account has been approved by administrators',
        'Check if your email address is correct',
        'Try resetting your password',
        'Clear your browser cache and cookies',
        'Contact support if problem persists'
      ]
    },
    {
      issue: 'Document upload fails',
      solutions: [
        'Check file size (maximum 5MB per document)',
        'Ensure file format is PDF, JPG, or PNG',
        'Check your internet connection',
        'Try uploading one document at a time',
        'Refresh the page and try again'
      ]
    },
    {
      issue: 'Payment not reflecting in system',
      solutions: [
        'Wait 24-48 hours for payment processing',
        'Ensure payment reference matches application number',
        'Upload clear payment receipt',
        'Contact your bank to confirm payment was successful',
        'Submit support ticket with payment details'
      ]
    },
    {
      issue: 'Application status not updating',
      solutions: [
        'Refresh your browser page',
        'Check if additional documents are required',
        'Contact NRWA for status update',
        'Ensure you\'ve completed all required steps',
        'Wait for processing timeframes to complete'
      ]
    }
  ];

  contactInfo = {
    physical: 'Area 47, P.O. Box 30103, Lilongwe, Malawi',
    phones: ['+265 884 561 026', '+265 997 434 806'],
    email: 'info@nrwa.mw',
    website: 'www.nrwa.mw',
    hours: {
      weekdays: '7:30 AM - 5:00 PM',
      saturday: 'Closed',
      sunday: 'Closed',
      holidays: 'Closed'
    }
  };
}