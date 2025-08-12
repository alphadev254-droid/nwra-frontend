import {Component, signal} from '@angular/core';
import {RouterOutlet} from '@angular/router';
import {Options, SimpleNotificationsModule} from 'angular2-notifications';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, SimpleNotificationsModule],
  templateUrl: './app.html',
  styleUrl: './app.scss'
})
export class App {
  options: Options = {
    timeOut: 3000,
    showProgressBar: true,
    pauseOnHover: true,
    clickToClose: true,
    position: ['bottom', 'right'],
    // animate: 'scale'
  };
  protected readonly title = signal('nwra-fe');
}
