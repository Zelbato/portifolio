import { Component } from '@angular/core';
import { LivroComponent } from './livro/livro.component';

@Component({
  selector: 'app-root',
  imports: [LivroComponent],
  templateUrl: './app.component.html',
  styleUrl: './app.component.scss'
})
export class AppComponent {
  title = 'portifolio-web';
}
