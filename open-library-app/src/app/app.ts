import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { CommonModule } from '@angular/common';
import { HeadBarComponent } from './components/head-bar/head-bar';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, RouterOutlet, HeadBarComponent],
  templateUrl: './app.html',
  styleUrls: ['./app.css'],
})
export class App {
  constructor() {}

  title(): string {
    return 'Open Library';
  }
}
