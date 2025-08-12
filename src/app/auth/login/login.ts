import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { SysConfig } from '../../shared/schema/sys-config';
import { NotificationService } from '../../shared/services/notification.service';
import { AuthService } from '../../shared/services/auth.service';
import { DataService } from '../../shared/services/data.service';
import { MenuService } from '../../shared/services/menu.service';
import { AuthenticationResponse } from '../../shared/schema/response-schema/authentication-response';
import { COMMON_MODULES } from '../../custom-material/custom-material.module';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [COMMON_MODULES, FormsModule, RouterLink],
  templateUrl: './login.html',
  styleUrl: './login.scss'
})
export class Login implements OnInit {
  credentials = { username: '', password: '' };
  isLoading = false;
  showPassword = false;
  config!: SysConfig;

  constructor(
    private router: Router,
    private notificationService: NotificationService,
    private authService: AuthService,
    private dataService: DataService,
    private menuService: MenuService
  ) {}

  ngOnInit(): void {
    if (this.authService.isLogged()) {
      this.router.navigateByUrl('/e-services').then(() => {});
    }
    this.config = this.dataService.config;
    const savedUsername = localStorage.getItem('savedUsername');
    if (savedUsername) {
      this.credentials.username = savedUsername;
    }
  }

  togglePassword(): void {
    this.showPassword = !this.showPassword;
  }

  navigateToForgotPassword(): void {
    window.location.href = '/auth/forgot-password';
  }

  navigateToSignup(): void {
    window.location.href = '/auth/signup';
  }

  onSubmit(): void {
    this.isLoading = true;
    this.authService
      .login(this.credentials.username, this.credentials.password, true)
      .then(
        (res: AuthenticationResponse) => {
          this.dataService.set('token', res.token);
          this.dataService.set('userAccount', res.userAccount);
          this.dataService.set('permissions', res.permissions);
          this.dataService.set('savedUsername', res.userAccount.username);

          this.menuService.generate();
          let link = "/e-services"
          // let link = this.menuService.menus[0].children
          //   ? this.menuService.menus[0].children[0].link
          //   : this.menuService.menus[0].link;


          this.router.navigateByUrl(link).then(() => {
            location.reload();
          }).catch(() => {
            this.router.navigateByUrl('/').then(() => {
              location.reload();
            });
          });
        },
        (error) => {
          this.notificationService.coreError('Oops!', error.error.message);
          this.isLoading = false;
        }
      );
  }
}
