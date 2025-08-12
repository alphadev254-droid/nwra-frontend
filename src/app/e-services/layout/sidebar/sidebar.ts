import {Component, EventEmitter, Input, OnInit, Output, ViewChild} from '@angular/core';
import {trigger, state, style, transition, animate} from '@angular/animations';
import {COMMON_MODULES} from '../../../custom-material/custom-material.module';
import {MenuService} from '../../../shared/services/menu.service';
import {MenuItem} from '../../../shared/models/menu-item';
import {Router} from '@angular/router';
import {CommonModule} from '@angular/common';
import {
  PerfectScrollbarComponent,
  PerfectScrollbarConfigInterface,
  PerfectScrollbarDirective
} from 'ngx-perfect-scrollbar';

@Component({
  selector: 'app-sidebar',
  imports: [
    COMMON_MODULES,
  ],
  templateUrl: './sidebar.html',
  styleUrl: './sidebar.scss',
  animations: [
    trigger('slideDown', [
      state('collapsed', style({
        height: '0px',
        overflow: 'hidden',
        opacity: 0
      })),
      state('expanded', style({
        height: '*',
        overflow: 'visible',
        opacity: 1
      })),
      transition('collapsed <=> expanded', [
        animate('300ms ease-in-out')
      ])
    ])
  ]
})
export class Sidebar implements OnInit {
  @Output() closeSidebar = new EventEmitter<void>();
  @Input() isMobile!: boolean;
  @Input() isSidebarOpen!: boolean;
  menuList: MenuItem[] = [];
  expandedMenus: Set<string> = new Set();


  public config: PerfectScrollbarConfigInterface = {};

  @ViewChild(PerfectScrollbarComponent) componentRef?: PerfectScrollbarComponent;
  @ViewChild(PerfectScrollbarDirective) directiveRef?: PerfectScrollbarDirective;

  constructor(private menuService: MenuService, private router: Router) {
  }

  ngOnInit(): void {
    if (this.menuService.menus.length === 0) {
      this.menuService.generate();
    }
    this.menuList = this.menuService.menus;

    // Auto-expand active menus
    this.menuList.forEach(menu => {
      if (menu.children && this.isLinkActive(menu.link)) {
        this.expandedMenus.add(menu.id);
      }
    });
  }

  toggleMenu(menuId: string): void {
    if (this.expandedMenus.has(menuId)) {
      this.expandedMenus.delete(menuId);
    } else {
      this.expandedMenus.add(menuId);
    }
  }

  isMenuExpanded(menuId: string): boolean {
    return this.expandedMenus.has(menuId);
  }

  isLinkActive(menuLink: string) {
    return this.router.url.startsWith(menuLink); // !== s;
  }

  // isActive(instruction: any[]): boolean {
  // Set the second parameter to true if you want to require an exact match.
  // return this.router.isActive(this.router.createUrlTree(instruction), false);
  //   return false;
  // }

  isLinkActive2(link: string) {
    const path = this.router.url.includes('edit') ? '/edit' : this.router.url.includes('create') ? '/create' : '';
    if (path.trim().length > 0) {
      return this.router.url.startsWith(link + path.trim());
    }
    return this.router.url === link;
  }

}
