import { Component } from '@angular/core';
import { CinemaComponent } from './cinema/cinema.component';

@Component({
  selector: 'app-root',
  imports: [CinemaComponent],
  templateUrl: './app.component.html',
  styleUrl: './app.component.scss'
})
export class AppComponent {
  title = 'portifolio-web';
}
