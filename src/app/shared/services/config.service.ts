import {Injectable, Injector} from '@angular/core';
import {Router} from '@angular/router';
import {DataService} from "./data.service";
import {ApiService} from "./api.service";
import {SysConfig} from "../schema/sys-config";
import {NotificationService} from "./notification.service";
import {environment} from "../../../environments/environment";

@Injectable({
  providedIn: 'root'
})
export class ConfigService {

  dataService: DataService;
  apiService: ApiService;
  constructor(private injector: Injector) { }

  async getAllConfigurations(): Promise<SysConfig> {
    // Only load configurations on auth or portal pages (not on public landing page)
    const router = this.injector.get(Router);
    const currentUrl = router.url;
    
    const isPublicPage = currentUrl === '/';
    const isAuthPage = currentUrl.includes('/auth') || currentUrl.includes('/login') || currentUrl.includes('/register');
    const isPortalPage = currentUrl.includes('/e-services') || (!isPublicPage && !isAuthPage);
    
    if (isPublicPage) {
      // Return empty config for public pages to avoid unnecessary API calls
      return {} as SysConfig;
    }
    
    if (isAuthPage || isPortalPage) {
      this.apiService = this.injector.get(ApiService);
      return await this.apiService.api<SysConfig>('GET', `/configs/${environment.systemId}`);
    }
    
    // Default: return empty config
    return {} as SysConfig;
  }

  async getConfigurationById(id: string): Promise<SysConfig> {
    this.apiService = this.injector.get(ApiService);
    return await this.apiService.api<SysConfig>('GET', `/configs/${id}`);
  }

  async getPublicConfiguration(): Promise<SysConfig> {
    this.apiService = this.injector.get(ApiService);
    const configs = await this.apiService.api<SysConfig[]>('GET', `/configs?page=0&limit=1`);
    // Return the first configuration (there should only be one row)
    return configs && configs.length > 0 ? configs[0] : {} as SysConfig;
  }

  async updateConfiguration(config: SysConfig): Promise<SysConfig> {
    this.apiService = this.injector.get(ApiService);
    return await this.apiService.api<SysConfig>('PUT', `/configs/${config.id}`, config);
  }

  async load() {
    this.dataService = this.injector.get(DataService);
    const notificationService: NotificationService = this.injector.get(NotificationService);
    await this.getAllConfigurations().then(
      (result: SysConfig) => {
        // Only set config and favicon if we have actual configuration data
        if (result && Object.keys(result).length > 0) {
          this.dataService.setConfig(result);
          if (result.favicon) {
            this.addFavicon(result.favicon);
          }
        }
      },
      (error) => {
        notificationService.coreError('Error', 'Could not load system settings. Check internet connection.');
        console.log(error);
      }
    );
  }

  addFavicon(icon: string): void {
    // add favicon based on shop name
    const link: any = document.querySelector('link[rel*=\'icon\']') || document.createElement('link');
    const title: any = document.getElementsByTagName('title')[0] || document.createElement('title');
    title.text = this.dataService.config.systemName;
    const iconExt = icon.split('.')[1];
    if (iconExt === 'ico') {
      link.type = 'image/x-icon';
      link.rel = 'shortcut icon';
    } else {
      link.type = 'image/' + iconExt;
      link.rel = 'icon';
      // link.sizes = '32x32';
      link.sizes = '16x16';
    }
    link.href = this.dataService.getThumb(icon, false);
    document.getElementsByTagName('head')[0].appendChild(link);
    document.getElementsByTagName('head')[0].appendChild(title);
  }
}
export function ConfigLoader(configService: ConfigService) {
  return () => configService.load();
}
