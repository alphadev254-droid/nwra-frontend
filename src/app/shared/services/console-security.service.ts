import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class ConsoleSecurityService {
  private pasteAttempts = 0;
  private maxPasteAttempts = 3;

  constructor() {
    this.initializeConsoleSecurity();
  }

  private initializeConsoleSecurity(): void {
    // Additional paste blocking for console
    this.blockConsolePaste();
    
    // Monitor for suspicious global variable access
    this.monitorSuspiciousAccess();
    
    // Periodically show warnings
    this.periodicWarnings();
  }

  private blockConsolePaste(): void {
    // Override clipboard API
    const originalWriteText = navigator.clipboard?.writeText;
    const originalReadText = navigator.clipboard?.readText;

    if (navigator.clipboard) {
      navigator.clipboard.writeText = function(text: string) {
        console.warn('%cClipboard access detected!', 'color: red; font-weight: bold;');
        return originalWriteText?.call(this, text) || Promise.resolve();
      };

      navigator.clipboard.readText = function() {
        console.warn('%cClipboard read attempt detected!', 'color: red; font-weight: bold;');
        return originalReadText?.call(this) || Promise.resolve('');
      };
    }

    // Block common paste shortcuts
    document.addEventListener('keydown', (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'v') {
        this.pasteAttempts++;
        if (this.pasteAttempts >= this.maxPasteAttempts) {
          console.clear();
          console.log('%cMultiple paste attempts detected!', 'color: red; font-size: 20px; font-weight: bold;');
          console.log('%cIf you are pasting code from someone else, STOP IMMEDIATELY!', 'color: red; font-size: 16px;');
        }
      }
    });
  }

  private monitorSuspiciousAccess(): void {
    // Monitor access to sensitive properties
    const sensitiveProps = ['cookie', 'localStorage', 'sessionStorage'];
    
    sensitiveProps.forEach(prop => {
      let originalDescriptor = Object.getOwnPropertyDescriptor(document, prop) || 
                              Object.getOwnPropertyDescriptor(window, prop);
      
      if (originalDescriptor) {
        Object.defineProperty(prop === 'cookie' ? document : window, prop, {
          get: function() {
            console.warn(`%cAccess to ${prop} detected!`, 'color: orange; font-weight: bold;');
            console.trace(`${prop} access stack trace`);
            return originalDescriptor?.get?.call(this);
          },
          set: function(value) {
            console.warn(`%cAttempt to modify ${prop} detected!`, 'color: red; font-weight: bold;');
            console.trace(`${prop} modification stack trace`);
            return originalDescriptor?.set?.call(this, value);
          }
        });
      }
    });
  }

  private periodicWarnings(): void {
    // Show periodic warnings if dev tools are open
    setInterval(() => {
      if (this.isDevToolsOpen()) {
        if (Math.random() < 0.1) { // 10% chance every interval
          console.log('%cReminder: Be careful what you paste in the console!', 'color: yellow; font-size: 14px;');
        }
      }
    }, 30000); // Every 30 seconds
  }

  private isDevToolsOpen(): boolean {
    return window.outerHeight - window.innerHeight > 100 || 
           window.outerWidth - window.innerWidth > 100;
  }

  // Method to manually trigger security warning
  public showSecurityWarning(): void {
    console.clear();
    console.log('%c⚠️ SECURITY WARNING ⚠️', 'color: red; font-size: 30px; font-weight: bold;');
    console.log('%cNever paste code from untrusted sources!', 'color: red; font-size: 16px;');
    console.log('%cThis could compromise your account security.', 'color: red; font-size: 16px;');
  }
}