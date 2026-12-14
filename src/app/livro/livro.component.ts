import { ChangeDetectionStrategy, ChangeDetectorRef, Component, HostListener } from '@angular/core';
import { LivroDesktopComponent } from './desktop/desktop.component';
import { LivroMobileComponent } from './mobile/mobile.component';

/**
 * Palco do portfólio em forma de livro. O livro foi desenhado em 1440×1000
 * (computador) e 390×844 (celular); aqui ele é escalado para caber na tela e
 * o fundo da mesa ocupa a tela inteira, com o livro no centro.
 */
@Component({
  selector: 'app-livro',
  imports: [LivroDesktopComponent, LivroMobileComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="stage" [style.width.px]="w" [style.height.px]="h" [style.transform]="'scale(' + k + ')'">
      @if (mobile) { <app-livro-mobile /> } @else { <app-livro-desktop /> }
    </div>
  `,
  styles: [`
    :host { position: fixed; inset: 0; overflow: hidden; background: #0C0E13; }
    .stage { position: absolute; left: 0; top: 0; transform-origin: 0 0; }
  `],
})
export class LivroComponent {
  mobile = false;
  k = 1;
  w = 1440;
  h = 1000;

  constructor(private cdr: ChangeDetectorRef) {
    this.fit();
  }

  @HostListener('window:resize')
  fit(): void {
    const vw = window.innerWidth, vh = window.innerHeight;
    this.mobile = vw < 820 || vw / vh < 0.8;
    const [bw, bh] = this.mobile ? [390, 844] : [1440, 1000];
    this.k = Math.min(vw / bw, vh / bh);
    this.w = vw / this.k;
    this.h = vh / this.k;
    this.cdr.markForCheck();
  }
}
