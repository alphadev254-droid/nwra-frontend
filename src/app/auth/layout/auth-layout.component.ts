import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterOutlet } from '@angular/router';

@Component({
  selector: 'app-auth-layout',
  standalone: true,
  imports: [CommonModule, RouterOutlet],
  template: `
    <!-- Modern Side-by-Side Auth Layout -->
    <div class="min-h-screen flex">
      <!-- Left Side - Image Section (Hidden on mobile) -->
      <div class="hidden max-h-screen lg:flex lg:w-1/2 p-2">
        <div class="size-full relative flex overflow-hidden rounded-lg bg-cover bg-center"
             style="background-image: url('/orkhon-waterfall-1365x2048.jpg')">
          <!-- Overlay -->
          <div class="absolute inset-0 bg-gradient-to-br from-blue-900/60 via-blue-800/50 to-cyan-900/60"></div>

          <!-- Content -->
          <div class="relative z-10 flex flex-col justify-center items-center text-center px-12 text-white">
            <div class="max-w-md">
              <!-- Logo -->
              <img src="/images/logo_pomz.png" alt="Republic of Malawi Coat of Arms" class="h-16 w-16 mx-auto mb-6 drop-shadow-lg" />

              <!-- Title -->
              <h1 class="text-4xl font-bold mb-4 drop-shadow-lg">
                Welcome to NWRA
              </h1>

              <!-- Description -->
              <p class="text-xl text-cyan-100 mb-6 leading-relaxed">
                National Water Resources Authority - Official e-services portal for water permit applications and licensing.
              </p>

              <!-- Feature Points -->
              <div class="space-y-3 text-left">
                <div class="flex items-center">
                  <div class="w-2 h-2 bg-cyan-300 rounded-full mr-3"></div>
                  <span class="text-cyan-100">Apply for water permits online</span>
                </div>
                <div class="flex items-center">
                  <div class="w-2 h-2 bg-cyan-300 rounded-full mr-3"></div>
                  <span class="text-cyan-100">Track application status in real-time</span>
                </div>
                <div class="flex items-center">
                  <div class="w-2 h-2 bg-cyan-300 rounded-full mr-3"></div>
                  <span class="text-cyan-100">Access licensing documentation</span>
                </div>
                <div class="flex items-center">
                  <div class="w-2 h-2 bg-cyan-300 rounded-full mr-3"></div>
                  <span class="text-cyan-100">Secure government-grade platform</span>
                </div>
              </div>

              <!-- Gradient accent -->
              <div class="mt-8">
                <div class="h-1 w-24 mx-auto rounded-full overflow-hidden">
                  <img class="size-full" src="/images/background/header-footer-gradient-bg.png" alt="">
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Right Side - Form Content -->
      <div class="flex-1 lg:w-1/2 flex flex-col justify-center">
        <!-- Mobile Header (Cardless) -->
        <div class="lg:hidden text-center mb-8 px-4">
          <img src="/images/logo_docs.png" alt="Republic of Malawi" class="h-20 w-20 mx-auto mb-4" />
          <h1 class="text-2xl font-bold text-gray-800 mb-2">E-Water Portal</h1>
          <p class="text-gray-600">National Water Resources Authority</p>
        </div>

        <!-- Form Container -->
        <div class="w-full max-w-md mx-auto px-4 lg:px-8">
          <router-outlet></router-outlet>
        </div>

        <!-- Footer -->
        <div class="text-center mt-8 px-4 text-sm text-gray-500">
          <p>© 2025 National Water Resources Authority, Republic of Malawi</p>
          <p class="mt-1">Authorized personnel only • Water Resources Act (2013)</p>
        </div>
      </div>
    </div>
  `
})
export class AuthLayoutComponent {}