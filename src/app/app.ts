import {Component, signal, OnInit} from '@angular/core';
import {RouterOutlet} from '@angular/router';
import {Options, SimpleNotificationsModule} from 'angular2-notifications';
import {ConsoleSecurityService} from './shared/services/console-security.service';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, SimpleNotificationsModule],
  templateUrl: './app.html',
  styleUrl: './app.scss'
})
export class App implements OnInit {
  options: Options = {
    timeOut: 3000,
    showProgressBar: true,
    pauseOnHover: true,
    clickToClose: true,
    position: ['bottom', 'right'],
    // animate: 'scale'
  };
  protected readonly title = signal('nwra-fe');

  constructor(private consoleSecurityService: ConsoleSecurityService) {}

  ngOnInit(): void {
    // Console security service is automatically initialized via constructor
  }
}
